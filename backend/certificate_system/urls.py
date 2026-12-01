"""
URL configuration for certificate_system project.
"""
import os
import re
from django.contrib import admin
from django.urls import path, include, re_path
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse
from django.views.static import serve as static_serve


def root_health_view(request):
    return JsonResponse({
        'status': 'ok',
        'service': 'Smart Certificate Verification System API',
    })


def serve_media_with_qr_fallback(request, path):
    """
    Serve uploaded/generated media files in both dev and production.
    If a generated QR PNG is missing (e.g., on ephemeral cloud filesystems),
    regenerate it from the matching Certificate record on demand.
    """
    full_path = os.path.join(settings.MEDIA_ROOT, path)
    if not os.path.isfile(full_path):
        match = re.match(r'^qr_codes/qr_([A-Za-z0-9-]+)\.png$', path)
        if match:
            from certificates.models import Certificate
            cert_id = match.group(1)
            cert = Certificate.objects.filter(certificate_id__iexact=cert_id).first()
            if cert:
                cert.generate_qr_code()
                cert.save(update_fields=['qr_code', 'verification_url'])
                path = cert.qr_code.name

    return static_serve(request, path, document_root=settings.MEDIA_ROOT)


urlpatterns = [
    path('', root_health_view, name='root-health'),
    path('admin/', admin.site.urls),
    path('api/', include('certificates.urls')),
    re_path(r'^media/(?P<path>.*)$', serve_media_with_qr_fallback, name='media'),
]

# Serve static files in development (WhiteNoise handles static files in production)
if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
