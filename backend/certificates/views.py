from django.db.models import Q, Count
from django.http import FileResponse, Http404
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.authtoken.models import Token

from .models import Certificate
from .serializers import (
    CertificateSerializer,
    PublicCertificateSerializer,
    LoginSerializer,
    UserSerializer,
)


class AdminLoginView(APIView):
    """
    POST: Authenticate admin user and return auth token
    """
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data['user']
            token, _ = Token.objects.get_or_create(user=user)
            return Response({
                'token': token.key,
                'user': UserSerializer(user).data,
                'message': 'Login successful.'
            }, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AdminLogoutView(APIView):
    """
    POST: Destroy current user's auth token
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            request.user.auth_token.delete()
        except Exception:
            pass
        return Response({'message': 'Logged out successfully.'}, status=status.HTTP_200_OK)


class CurrentUserView(APIView):
    """
    GET: Get current authenticated admin user info
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)


class CertificateListCreateView(APIView):
    """
    GET: List certificates with search and filter
    POST: Create a new certificate with auto-generated ID and QR Code
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        queryset = Certificate.objects.all()

        # Search filter
        search_query = request.query_params.get('search', '').strip()
        if search_query:
            queryset = queryset.filter(
                Q(certificate_id__icontains=search_query) |
                Q(student_name__icontains=search_query) |
                Q(student_id__icontains=search_query) |
                Q(course_name__icontains=search_query) |
                Q(institution_name__icontains=search_query)
            )

        # Status filter
        status_param = request.query_params.get('status', '').strip().upper()
        if status_param in ('ACTIVE', 'REVOKED'):
            queryset = queryset.filter(status=status_param)

        serializer = CertificateSerializer(queryset, many=True, context={'request': request})
        return Response(serializer.data)

    def post(self, request):
        serializer = CertificateSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            certificate = serializer.save()
            return Response(
                CertificateSerializer(certificate, context={'request': request}).data,
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CertificateDetailView(APIView):
    """
    GET, PUT, PATCH, DELETE for a specific certificate
    Supports lookup by numeric PK or certificate_id string
    """
    permission_classes = [IsAuthenticated]

    def get_object(self, pk_or_id):
        if str(pk_or_id).isdigit():
            return get_object_or_404(Certificate, pk=pk_or_id)
        return get_object_or_404(Certificate, certificate_id__iexact=str(pk_or_id).strip())

    def get(self, request, pk_or_id):
        certificate = self.get_object(pk_or_id)
        serializer = CertificateSerializer(certificate, context={'request': request})
        return Response(serializer.data)

    def put(self, request, pk_or_id):
        certificate = self.get_object(pk_or_id)
        serializer = CertificateSerializer(
            certificate,
            data=request.data,
            partial=False,
            context={'request': request}
        )
        if serializer.is_valid():
            updated_cert = serializer.save()
            return Response(CertificateSerializer(updated_cert, context={'request': request}).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def patch(self, request, pk_or_id):
        certificate = self.get_object(pk_or_id)
        serializer = CertificateSerializer(
            certificate,
            data=request.data,
            partial=True,
            context={'request': request}
        )
        if serializer.is_valid():
            updated_cert = serializer.save()
            return Response(CertificateSerializer(updated_cert, context={'request': request}).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk_or_id):
        certificate = self.get_object(pk_or_id)
        cert_id = certificate.certificate_id
        # Delete image file from media storage
        if certificate.qr_code:
            certificate.qr_code.delete(save=False)
        certificate.delete()
        return Response(
            {'message': f'Certificate {cert_id} deleted successfully.'},
            status=status.HTTP_200_OK
        )


class RegenerateQRCodeView(APIView):
    """
    POST: Regenerate QR code with custom base_url (e.g., when switching from localhost to Wi-Fi IP)
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, pk_or_id):
        if str(pk_or_id).isdigit():
            certificate = get_object_or_404(Certificate, pk=pk_or_id)
        else:
            certificate = get_object_or_404(Certificate, certificate_id__iexact=str(pk_or_id).strip())

        base_url = request.data.get('base_url')
        certificate.generate_qr_code(base_url=base_url)
        certificate.save(update_fields=['qr_code', 'verification_url'])

        return Response(CertificateSerializer(certificate, context={'request': request}).data)


class DownloadQRCodeView(APIView):
    """
    GET: Download the QR code PNG image directly as an attachment
    """
    permission_classes = [AllowAny]

    def get(self, request, pk_or_id):
        if str(pk_or_id).isdigit():
            certificate = get_object_or_404(Certificate, pk=pk_or_id)
        else:
            certificate = get_object_or_404(Certificate, certificate_id__iexact=str(pk_or_id).strip())

        qr_missing = (
            not certificate.qr_code
            or not certificate.qr_code.name
            or not certificate.qr_code.storage.exists(certificate.qr_code.name)
        )
        if qr_missing:
            certificate.generate_qr_code()
            certificate.save(update_fields=['qr_code', 'verification_url'])

        try:
            return FileResponse(
                certificate.qr_code.open('rb'),
                content_type='image/png',
                as_attachment=True,
                filename=f"QR_{certificate.certificate_id}.png"
            )
        except Exception:
            raise Http404("QR Code image file not found on server.")


class PublicVerifyCertificateView(APIView):
    """
    PUBLIC VERIFICATION ENDPOINT
    No authentication required.
    GET /api/verify/<certificate_id>/
    Returns:
    - Status: VERIFIED (200) for valid active certificates
    - Status: INVALID (404) for non-existent certificates
    - Status: REVOKED (200) for revoked certificates
    """
    permission_classes = [AllowAny]

    def get(self, request, certificate_id):
        cleaned_id = str(certificate_id).strip()

        try:
            cert = Certificate.objects.get(certificate_id__iexact=cleaned_id)
        except Certificate.DoesNotExist:
            return Response({
                'status': 'INVALID',
                'verified': False,
                'message': f'Certificate ID "{cleaned_id}" does not exist in our system. Please check for typos or ensure the document is genuine.',
                'certificate': None
            }, status=status.HTTP_404_NOT_FOUND)

        serializer = PublicCertificateSerializer(cert, context={'request': request})

        if cert.status == 'REVOKED':
            return Response({
                'status': 'REVOKED',
                'verified': False,
                'message': f'This certificate ({cert.certificate_id}) was issued previously but has been REVOKED by {cert.institution_name}.',
                'certificate': serializer.data
            }, status=status.HTTP_200_OK)

        return Response({
            'status': 'VERIFIED',
            'verified': True,
            'message': 'Certificate is authentic, valid, and verified in official records.',
            'certificate': serializer.data
        }, status=status.HTTP_200_OK)


class DashboardStatsView(APIView):
    """
    GET: Summary metrics and statistics for the admin dashboard
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        total_count = Certificate.objects.count()
        active_count = Certificate.objects.filter(status='ACTIVE').count()
        revoked_count = Certificate.objects.filter(status='REVOKED').count()
        courses_count = Certificate.objects.values('course_name').distinct().count()

        recent_certs = Certificate.objects.all()[:5]
        recent_serializer = CertificateSerializer(recent_certs, many=True, context={'request': request})

        return Response({
            'total_certificates': total_count,
            'active_certificates': active_count,
            'revoked_certificates': revoked_count,
            'total_courses': courses_count,
            'recent_certificates': recent_serializer.data,
        })


class HealthCheckView(APIView):
    """
    GET: Lightweight public health check endpoint for hosting providers
    """
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({'status': 'ok', 'service': 'smart-certificate-verification-api'})
