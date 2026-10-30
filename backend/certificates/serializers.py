from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from .models import Certificate


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'is_staff', 'is_superuser')


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField(required=True)
    password = serializers.CharField(required=True, write_only=True)

    def validate(self, data):
        username = data.get('username')
        password = data.get('password')

        if not username or not password:
            raise serializers.ValidationError("Both username and password are required.")

        user = authenticate(username=username, password=password)
        if not user:
            raise serializers.ValidationError("Invalid username or password.")

        if not user.is_active:
            raise serializers.ValidationError("User account is disabled.")

        data['user'] = user
        return data


class CertificateSerializer(serializers.ModelSerializer):
    qr_code_url = serializers.SerializerMethodField()
    base_url = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = Certificate
        fields = [
            'id',
            'certificate_id',
            'student_name',
            'student_email',
            'student_id',
            'course_name',
            'institution_name',
            'issue_date',
            'expiry_date',
            'grade',
            'description',
            'qr_code',
            'qr_code_url',
            'verification_url',
            'status',
            'created_at',
            'updated_at',
            'base_url',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'qr_code', 'verification_url']

    def get_qr_code_url(self, obj):
        if not obj.qr_code:
            return None
        request = self.context.get('request')
        if request:
            return request.build_absolute_uri(obj.qr_code.url)
        return obj.qr_code.url

    def create(self, validated_data):
        base_url = validated_data.pop('base_url', None)
        # If client did not provide base_url, we can check Origin / Referer from request
        request = self.context.get('request')
        if not base_url and request:
            origin = request.headers.get('Origin') or request.headers.get('Referer')
            if origin:
                from urllib.parse import urlparse
                parsed = urlparse(origin)
                base_url = f"{parsed.scheme}://{parsed.netloc}"

        certificate = Certificate(**validated_data)
        certificate.save(base_url=base_url)
        return certificate

    def update(self, instance, validated_data):
        base_url = validated_data.pop('base_url', None)
        request = self.context.get('request')
        if not base_url and request:
            origin = request.headers.get('Origin') or request.headers.get('Referer')
            if origin:
                from urllib.parse import urlparse
                parsed = urlparse(origin)
                base_url = f"{parsed.scheme}://{parsed.netloc}"

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        instance.save(base_url=base_url)
        return instance


class PublicCertificateSerializer(serializers.ModelSerializer):
    """Serializer for public verification page without sensitive internal fields"""
    qr_code_url = serializers.SerializerMethodField()

    class Meta:
        model = Certificate
        fields = [
            'certificate_id',
            'student_name',
            'student_id',
            'course_name',
            'institution_name',
            'issue_date',
            'expiry_date',
            'grade',
            'description',
            'qr_code_url',
            'verification_url',
            'status',
        ]

    def get_qr_code_url(self, obj):
        if not obj.qr_code:
            return None
        request = self.context.get('request')
        if request:
            return request.build_absolute_uri(obj.qr_code.url)
        return obj.qr_code.url
