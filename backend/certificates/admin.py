from django.contrib import admin
from django.utils.html import format_html
from .models import Certificate


@admin.register(Certificate)
class CertificateAdmin(admin.ModelAdmin):
    list_display = (
        'certificate_id',
        'student_name',
        'course_name',
        'institution_name',
        'issue_date',
        'status',
        'qr_code_preview',
    )
    list_filter = ('status', 'institution_name', 'issue_date')
    search_fields = ('certificate_id', 'student_name', 'student_id', 'course_name', 'student_email')
    readonly_fields = ('certificate_id', 'created_at', 'updated_at', 'qr_code_preview_large', 'verification_url')

    def qr_code_preview(self, obj):
        if obj.qr_code:
            return format_html('<img src="{}" width="40" height="40" style="object-fit:contain;" />', obj.qr_code.url)
        return "-"
    qr_code_preview.short_description = "QR Code"

    def qr_code_preview_large(self, obj):
        if obj.qr_code:
            return format_html('<img src="{}" width="160" height="160" style="object-fit:contain;" />', obj.qr_code.url)
        return "No QR Code generated"
    qr_code_preview_large.short_description = "QR Code Preview"
