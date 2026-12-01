from django.test import TestCase
from django.contrib.auth.models import User
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from .models import Certificate


class CertificateSystemTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin_user = User.objects.create_superuser(
            username='admin',
            email='admin@example.com',
            password='AdminPassword123!'
        )

        # Create a sample certificate
        self.cert = Certificate.objects.create(
            student_name='Alex Johnson',
            student_email='alex@example.com',
            student_id='CS-2026-001',
            course_name='Bachelor of Science in Computer Science',
            institution_name='Smart Institute of Technology',
            grade='First Class with Distinction',
            description='Awarded for outstanding academic performance.'
        )

    def test_certificate_auto_id_and_qr_generation(self):
        """Test that certificate_id and QR code are automatically generated"""
        self.assertTrue(self.cert.certificate_id.startswith('CERT-'))
        self.assertTrue(bool(self.cert.qr_code))
        self.assertIn(self.cert.certificate_id, self.cert.verification_url)

    def test_public_verification_valid_certificate(self):
        """Public verification endpoint returns VERIFIED for genuine active certificate"""
        url = reverse('public-verify', kwargs={'certificate_id': self.cert.certificate_id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['status'], 'VERIFIED')
        self.assertTrue(response.data['verified'])
        self.assertEqual(response.data['certificate']['student_name'], 'Alex Johnson')

    def test_public_verification_invalid_certificate(self):
        """Public verification endpoint returns INVALID and 404 for non-existent certificate"""
        url = reverse('public-verify', kwargs={'certificate_id': 'NON_EXISTENT_ID_9999'})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(response.data['status'], 'INVALID')
        self.assertFalse(response.data['verified'])

    def test_admin_login(self):
        """Test admin authentication endpoint"""
        url = reverse('admin-login')
        response = self.client.post(url, {
            'username': 'admin',
            'password': 'AdminPassword123!'
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('token', response.data)

    def test_admin_certificate_crud(self):
        """Test admin can list, create, search, and delete certificates"""
        # Login
        login_url = reverse('admin-login')
        login_res = self.client.post(login_url, {
            'username': 'admin',
            'password': 'AdminPassword123!'
        })
        token = login_res.data['token']
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + token)

        # Create certificate
        list_create_url = reverse('certificate-list-create')
        new_data = {
            'student_name': 'Sarah Connor',
            'course_name': 'Master of Cybersecurity',
            'institution_name': 'Smart Institute of Technology',
            'grade': 'Distinction',
            'description': 'Excellence in Network Security & Cryptography'
        }
        create_res = self.client.post(list_create_url, new_data)
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        new_cert_id = create_res.data['certificate_id']
        self.assertTrue(new_cert_id.startswith('CERT-'))

        # Search certificate
        search_res = self.client.get(f"{list_create_url}?search=Sarah")
        self.assertEqual(search_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(search_res.data), 1)

        # Update certificate
        detail_url = reverse('certificate-detail', kwargs={'pk_or_id': new_cert_id})
        update_res = self.client.patch(detail_url, {'grade': 'High Distinction'})
        self.assertEqual(update_res.status_code, status.HTTP_200_OK)
        self.assertEqual(update_res.data['grade'], 'High Distinction')

        # Delete certificate
        delete_res = self.client.delete(detail_url)
        self.assertEqual(delete_res.status_code, status.HTTP_200_OK)
        self.assertFalse(Certificate.objects.filter(certificate_id=new_cert_id).exists())

    def test_download_qr_code(self):
        """Test direct download endpoint for certificate QR code"""
        url = reverse('download-qr', kwargs={'pk_or_id': self.cert.certificate_id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response['Content-Type'], 'image/png')

    def test_qr_code_regeneration_on_certificate_id_change(self):
        """Test that updating certificate_id regenerates the QR code and updates verification_url"""
        old_id = self.cert.certificate_id
        old_qr_name = self.cert.qr_code.name
        old_verify_url = self.cert.verification_url

        # Change certificate ID
        new_id = "CERT-2026-REGEN01"
        self.cert.certificate_id = new_id
        self.cert.save()

        self.cert.refresh_from_db()
        self.assertEqual(self.cert.certificate_id, new_id)
        self.assertIn(new_id, self.cert.verification_url)
        self.assertNotEqual(self.cert.verification_url, old_verify_url)
        self.assertIn(new_id, self.cert.qr_code.name)
        self.assertNotEqual(self.cert.qr_code.name, old_qr_name)

    def test_qr_code_preserved_on_unrelated_edit(self):
        """Test that updating student_name preserves the existing QR code without recreating"""
        old_qr_name = self.cert.qr_code.name
        old_verify_url = self.cert.verification_url

        self.cert.student_name = "Alex Johnson Jr."
        self.cert.save()

        self.cert.refresh_from_db()
        self.assertEqual(self.cert.student_name, "Alex Johnson Jr.")
        self.assertEqual(self.cert.qr_code.name, old_qr_name)
        self.assertEqual(self.cert.verification_url, old_verify_url)

    def test_health_check_endpoint(self):
        """Test public health check endpoint returns HTTP 200 ok"""
        url = reverse('health-check')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['status'], 'ok')

    def test_media_and_download_qr_regenerate_when_file_missing(self):
        """Test QR PNG is regenerated on demand if deleted from disk"""
        self.cert.qr_code.storage.delete(self.cert.qr_code.name)
        self.assertFalse(self.cert.qr_code.storage.exists(self.cert.qr_code.name))

        # Media endpoint should regenerate and serve PNG
        media_res = self.client.get(self.cert.qr_code.url)
        try:
            self.assertEqual(media_res.status_code, status.HTTP_200_OK)
            self.assertTrue(self.cert.qr_code.storage.exists(self.cert.qr_code.name))
        finally:
            media_res.close()

        # Delete again and verify download endpoint also regenerates
        self.cert.qr_code.storage.delete(self.cert.qr_code.name)
        download_url = reverse('download-qr', kwargs={'pk_or_id': self.cert.certificate_id})
        download_res = self.client.get(download_url)
        try:
            self.assertEqual(download_res.status_code, status.HTTP_200_OK)
            self.assertEqual(download_res['Content-Type'], 'image/png')
            self.assertTrue(self.cert.qr_code.storage.exists(self.cert.qr_code.name))
        finally:
            download_res.close()
