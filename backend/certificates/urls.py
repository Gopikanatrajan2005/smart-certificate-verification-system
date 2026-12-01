from django.urls import path
from .views import (
    AdminLoginView,
    AdminLogoutView,
    CurrentUserView,
    CertificateListCreateView,
    CertificateDetailView,
    RegenerateQRCodeView,
    DownloadQRCodeView,
    PublicVerifyCertificateView,
    DashboardStatsView,
    HealthCheckView,
)

urlpatterns = [
    # Health check
    path('health/', HealthCheckView.as_view(), name='health-check'),

    # Public verification
    path('verify/<str:certificate_id>/', PublicVerifyCertificateView.as_view(), name='public-verify'),

    # QR Code direct download
    path('certificates/<str:pk_or_id>/download-qr/', DownloadQRCodeView.as_view(), name='download-qr'),

    # Authentication
    path('auth/login/', AdminLoginView.as_view(), name='admin-login'),
    path('auth/logout/', AdminLogoutView.as_view(), name='admin-logout'),
    path('auth/user/', CurrentUserView.as_view(), name='admin-user'),

    # Admin Certificate Management
    path('certificates/', CertificateListCreateView.as_view(), name='certificate-list-create'),
    path('certificates/<str:pk_or_id>/', CertificateDetailView.as_view(), name='certificate-detail'),
    path('certificates/<str:pk_or_id>/regenerate-qr/', RegenerateQRCodeView.as_view(), name='regenerate-qr'),

    # Admin Dashboard Statistics
    path('stats/', DashboardStatsView.as_view(), name='dashboard-stats'),
]
