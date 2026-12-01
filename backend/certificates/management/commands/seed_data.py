import os
from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from certificates.models import Certificate
from datetime import date, timedelta


class Command(BaseCommand):
    help = 'Seeds initial admin user and realistic sample certificates for demonstration'

    def handle(self, *args, **options):
        # Admin User creation
        admin_username = os.environ.get('ADMIN_USERNAME', 'admin')
        admin_password = os.environ.get('ADMIN_PASSWORD', 'Admin@12345')
        admin_email = os.environ.get('ADMIN_EMAIL', 'admin@smartcert.edu')

        admin_user, created = User.objects.get_or_create(username=admin_username, defaults={'email': admin_email})
        if created:
            admin_user.set_password(admin_password)
            admin_user.is_staff = True
            admin_user.is_superuser = True
            admin_user.save()
            self.stdout.write(self.style.SUCCESS(f"Created admin user: {admin_username}"))
        else:
            admin_user.set_password(admin_password)
            admin_user.is_staff = True
            admin_user.is_superuser = True
            admin_user.save()
            self.stdout.write(self.style.WARNING(f"Updated existing admin user: {admin_username}"))

        # Sample Certificates
        samples = [
            {
                'certificate_id': 'CERT-2026-XLZDFQ',
                'student_name': 'Aarav Sharma',
                'student_email': 'aarav.sharma@example.edu',
                'student_id': 'CS2022014',
                'course_name': 'B.Tech in Computer Science and Engineering',
                'institution_name': 'Smart Institute of Technology',
                'issue_date': date(2026, 5, 20),
                'grade': 'First Class with Distinction (CGPA: 9.42)',
                'description': 'Awarded for exceptional academic performance and completion of capstone research in Distributed Systems.',
                'status': 'ACTIVE',
            },
            {
                'certificate_id': 'CERT-2026-C464AP',
                'student_name': 'Priya Sundaram',
                'student_email': 'priya.s@example.edu',
                'student_id': 'AI2022089',
                'course_name': 'B.Tech in Artificial Intelligence & Data Science',
                'institution_name': 'Smart Institute of Technology',
                'issue_date': date(2026, 6, 15),
                'grade': 'First Class with Honours (CGPA: 9.68)',
                'description': 'Honored for pioneering research in Deep Learning and Natural Language Processing.',
                'status': 'ACTIVE',
            },
            {
                'certificate_id': 'CERT-2026-YBERQY',
                'student_name': 'Marcus Vance',
                'student_email': 'marcus.v@example.edu',
                'student_id': 'CY2022033',
                'course_name': 'M.Tech in Cybersecurity and Forensics',
                'institution_name': 'Smart Institute of Technology',
                'issue_date': date(2026, 4, 10),
                'grade': 'Distinction (CGPA: 8.95)',
                'description': 'Recognized for demonstrated mastery in Cryptographic Protocols and Threat Mitigation.',
                'status': 'ACTIVE',
            },
            {
                'certificate_id': 'CERT-2026-A4GC92',
                'student_name': 'Neha Patel',
                'student_email': 'neha.patel@example.edu',
                'student_id': 'EC2022055',
                'course_name': 'B.Tech in Electronics & Communication',
                'institution_name': 'Smart Institute of Technology',
                'issue_date': date(2026, 1, 12),
                'grade': 'First Class (CGPA: 8.40)',
                'description': 'Completed comprehensive undergraduate curriculum in Embedded Systems & IoT.',
                'status': 'ACTIVE',
            },
        ]

        for s in samples:
            cert, was_created = Certificate.objects.get_or_create(
                student_name=s['student_name'],
                student_id=s['student_id'],
                defaults=s
            )
            if was_created:
                self.stdout.write(self.style.SUCCESS(f"Created sample certificate: {cert.certificate_id} - {cert.student_name}"))
            else:
                cert.save()
                self.stdout.write(f"Sample certificate already exists: {cert.certificate_id}")

        self.stdout.write(self.style.SUCCESS("Database seeding completed successfully!"))
