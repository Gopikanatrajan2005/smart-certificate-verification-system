import io
import random
import string
from django.db import models
from django.utils import timezone
from django.conf import settings
from django.core.files.base import ContentFile
import qrcode
from PIL import Image, ImageDraw


def generate_unique_certificate_id():
    """Generate a unique human-friendly certificate ID: CERT-YYYY-XXXXXX"""
    year = timezone.now().year
    chars = string.ascii_uppercase + string.digits
    # Exclude easily confused characters
    clean_chars = ''.join(c for c in chars if c not in '0O1I')
    
    while True:
        suffix = ''.join(random.choices(clean_chars, k=6))
        candidate = f"CERT-{year}-{suffix}"
        if not Certificate.objects.filter(certificate_id=candidate).exists():
            return candidate


class Certificate(models.Model):
    STATUS_CHOICES = (
        ('ACTIVE', 'Active / Valid'),
        ('REVOKED', 'Revoked / Invalid'),
    )

    certificate_id = models.CharField(
        max_length=64,
        unique=True,
        db_index=True,
        blank=True,
        help_text="Unique Certificate Identification Code"
    )
    student_name = models.CharField(max_length=200, help_text="Full Name of Student")
    student_email = models.EmailField(blank=True, null=True, help_text="Student's Email Address")
    student_id = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        help_text="Roll number, Enrollment ID, or Student ID"
    )
    course_name = models.CharField(max_length=200, help_text="Program or Course Name")
    institution_name = models.CharField(
        max_length=250,
        default="Smart Institute of Technology",
        help_text="Issuing College or University Name"
    )
    issue_date = models.DateField(default=timezone.localdate, help_text="Date Certificate was issued")
    expiry_date = models.DateField(
        blank=True,
        null=True,
        help_text="Expiration date if certificate has a validity period"
    )
    grade = models.CharField(
        max_length=100,
        blank=True,
        default="First Class with Distinction",
        help_text="Grade, CGPA, Division, or Percentage"
    )
    description = models.TextField(
        blank=True,
        default="For successfully completing the prescribed course curriculum and fulfilling all institutional academic requirements.",
        help_text="Award description or remarks"
    )
    qr_code = models.ImageField(upload_to='qr_codes/', blank=True, null=True)
    verification_url = models.URLField(
        max_length=500,
        blank=True,
        help_text="Public URL embedded in the QR Code"
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='ACTIVE',
        help_text="Current status of the certificate"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Certificate'
        verbose_name_plural = 'Certificates'

    def __str__(self):
        return f"{self.certificate_id} - {self.student_name} ({self.course_name})"

    def delete(self, *args, **kwargs):
        if self.qr_code:
            self.qr_code.delete(save=False)
        super().delete(*args, **kwargs)

    def save(self, *args, **kwargs):
        # Auto-generate unique certificate ID if not provided
        if not self.certificate_id:
            self.certificate_id = generate_unique_certificate_id()
        else:
            self.certificate_id = self.certificate_id.strip().upper()

        force_qr = kwargs.pop('force_qr', False)
        base_url = kwargs.pop('base_url', None)

        # Determine target verification URL
        effective_base_url = base_url
        if not effective_base_url:
            effective_base_url = getattr(settings, 'FRONTEND_URL', 'http://localhost:5173')
        effective_base_url = effective_base_url.rstrip('/')
        target_url = f"{effective_base_url}/verify/{self.certificate_id}"

        # Verify whether QR code image file already exists in storage
        has_file = False
        if self.qr_code and self.qr_code.name:
            try:
                has_file = self.qr_code.storage.exists(self.qr_code.name)
            except Exception:
                has_file = False

        # Regenerate only if forced, missing, or verification URL is out of sync
        qr_needed = (
            force_qr or
            not has_file or
            self.verification_url != target_url
        )

        super().save(*args, **kwargs)

        if qr_needed:
            self.generate_qr_code(base_url=effective_base_url)
            # Update only qr_code and verification_url to avoid recursion
            super().save(update_fields=['qr_code', 'verification_url'])

    def generate_qr_code(self, base_url=None):
        """
        Generates a high-quality QR code encoding the public verification URL.
        Uses dynamic base_url or settings.FRONTEND_URL so it is never hardcoded.
        Cleans up previous obsolete QR code image file if certificate_id changed.
        """
        if not base_url:
            base_url = getattr(settings, 'FRONTEND_URL', 'http://localhost:5173')
        
        base_url = base_url.rstrip('/')
        self.verification_url = f"{base_url}/verify/{self.certificate_id}"

        # Setup QR code generator with high error correction
        qr = qrcode.QRCode(
            version=1,
            error_correction=qrcode.constants.ERROR_CORRECT_H,
            box_size=10,
            border=2,
        )
        qr.add_data(self.verification_url)
        qr.make(fit=True)

        # Generate QR code image with brand deep-blue / dark-slate color
        img = qr.make_image(fill_color="#1E3A8A", back_color="white").convert('RGBA')

        # Save to in-memory buffer
        buffer = io.BytesIO()
        img.save(buffer, format="PNG", dpi=(300, 300))
        file_name = f"qr_{self.certificate_id}.png"

        # If previous qr_code exists with a different file name, clean up obsolete file
        if self.qr_code and self.qr_code.name and self.qr_code.name != f"qr_codes/{file_name}":
            try:
                self.qr_code.delete(save=False)
            except Exception:
                pass

        # Save to model ImageField without immediately re-triggering full save()
        self.qr_code.save(file_name, ContentFile(buffer.getvalue()), save=False)
