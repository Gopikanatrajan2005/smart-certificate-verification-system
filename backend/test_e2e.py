import urllib.request
import urllib.error
import json

BASE = 'http://127.0.0.1:8000/api'

def post_json(url, data, headers=None):
    if headers is None:
        headers = {}
    req = urllib.request.Request(
        url,
        data=json.dumps(data).encode('utf-8'),
        headers={'Content-Type': 'application/json', **headers}
    )
    with urllib.request.urlopen(req) as res:
        return json.loads(res.read().decode('utf-8'))

def get_json(url, headers=None):
    if headers is None:
        headers = {}
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req) as res:
        return json.loads(res.read().decode('utf-8'))

def main():
    print("========================================")
    print("RUNNING END-TO-END SYSTEM VALIDATION")
    print("========================================")

    # 1. Admin Login
    auth = post_json(f'{BASE}/auth/login/', {'username': 'admin', 'password': 'Admin@12345'})
    token = auth['token']
    assert len(token) > 20
    print("[PASS] 1. Admin login successful. Auth token acquired.")
    auth_headers = {'Authorization': f'Token {token}'}

    # 2. Current User Profile
    user = get_json(f'{BASE}/auth/user/', headers=auth_headers)
    assert user['username'] == 'admin'
    print(f"[PASS] 2. Current user profile: {user['username']} (Staff: {user['is_staff']})")

    # 3. Dashboard Statistics
    stats = get_json(f'{BASE}/stats/', headers=auth_headers)
    assert stats['total_certificates'] >= 4
    print(f"[PASS] 3. Dashboard stats: {stats['total_certificates']} certificates, {stats['total_courses']} courses")

    # 4. Create Certificate with Auto ID & QR
    new_cert = post_json(f'{BASE}/certificates/', {
        'student_name': 'E2E Validation Candidate',
        'student_id': 'VAL2026-001',
        'course_name': 'B.Tech in Artificial Intelligence',
        'institution_name': 'Smart Institute of Technology',
        'grade': 'Distinction with Honors',
        'description': 'Verified by automated end-to-end integration tests.'
    }, headers=auth_headers)
    cert_id = new_cert['certificate_id']
    assert cert_id.startswith('CERT-')
    assert new_cert['qr_code_url'] is not None
    print(f"[PASS] 4. Certificate created: {cert_id} for {new_cert['student_name']}")
    print(f"       QR Code URL: {new_cert['qr_code_url']}")

    # 5. Search Certificates
    search_results = get_json(f'{BASE}/certificates/?search=Validation', headers=auth_headers)
    assert any(c['certificate_id'] == cert_id for c in search_results)
    print(f"[PASS] 5. Search query filter verified. Found matching certificate.")

    # 6. Public Verification (Genuine Certificate)
    verify_res = get_json(f'{BASE}/verify/{cert_id}/')
    assert verify_res['status'] == 'VERIFIED'
    assert verify_res['verified'] is True
    assert verify_res['certificate']['student_name'] == 'E2E Validation Candidate'
    print(f"[PASS] 6. Public verification (GENUINE): status={verify_res['status']}, student={verify_res['certificate']['student_name']}")

    # 7. Public Verification (Non-existent / Invalid ID)
    try:
        urllib.request.urlopen(f'{BASE}/verify/CERT-INVALID-999999/')
        assert False, "Expected HTTP 404 for invalid certificate"
    except urllib.error.HTTPError as e:
        assert e.code == 404
        data = json.loads(e.read().decode('utf-8'))
        assert data['status'] == 'INVALID'
        assert data['verified'] is False
        print(f"[PASS] 7. Public verification (INVALID): HTTP 404, status={data['status']}")

    # 8. Download Certificate QR Code PNG
    qr_req = urllib.request.Request(f'{BASE}/certificates/{cert_id}/download-qr/')
    with urllib.request.urlopen(qr_req) as qr_res:
        assert qr_res.status == 200
        assert 'image/png' in qr_res.headers['Content-Type']
        png_bytes = qr_res.read()
        assert len(png_bytes) > 1000
        # Check PNG header signature: \x89PNG\r\n\x1a\n
        assert png_bytes[:8] == b'\x89PNG\r\n\x1a\n'
        print(f"[PASS] 8. QR Code download verified: HTTP 200, valid PNG image ({len(png_bytes)} bytes)")

    # 9. Clean up test certificate
    del_req = urllib.request.Request(f'{BASE}/certificates/{cert_id}/', headers=auth_headers, method='DELETE')
    with urllib.request.urlopen(del_req) as del_res:
        assert del_res.status == 200
        print(f"[PASS] 9. Certificate cleanup deletion verified: HTTP 200")

    print("========================================")
    print("ALL 9 INTEGRATION CHECKS PASSED 100%!")
    print("========================================")

if __name__ == '__main__':
    main()
