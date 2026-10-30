# 🎓 Smart Certificate Verification System
### Final-Year College Capstone Engineering Project

An end-to-end, tamper-proof academic credential issuance and instant public verification platform built with **React.js (Vite)**, **Python Django & Django REST Framework**, **SQLite**, and **Cryptographic QR Code Scanning**.

---

## 🌟 Key Features

1. **Public Verification Portal (No Login Required)**
   - Search by unique alphanumeric **Certificate ID**.
   - Live camera QR code scanner supporting smartphone cameras and laptop webcams.
   - Alternate QR code image upload option for systems without cameras.
   - Prominent **VERIFIED AUTHENTIC** badge with celebratory confetti for genuine credentials.
   - Prominent **INVALID CERTIFICATE** alert with security advisory for forged or non-existent IDs.
   - Distinction handling for **REVOKED** certificates.

2. **Official Academic Certificate Presentation**
   - High-resolution, authentic diploma layout with ornate borders, institutional heading, and official gold seal.
   - Displays Student Name, Roll/Student ID, Course/Degree, Institution Name, Issue Date, Grade/CGPA, and Citation.
   - **Print & PDF Export**: Integrated print stylesheet (`@media print`) that cleanly prints or saves the certificate as an A4 landscape PDF without screen UI elements.
   - **Direct QR Download**: 1-click download of the cryptographic QR code as a high-res PNG image.

3. **Secure Administrative Portal & Dashboard**
   - Protected by token-based authentication (`Authorization: Token <token>`).
   - Summary metric cards: Total Certificates, Active/Genuine, Revoked/Invalid, and Academic Programs count.
   - Real-time search across student name, roll number, certificate ID, and department.
   - Status filters: All, Active, Revoked.
   - **Issue Certificate Modal**: Automatic generation of unique collision-free Certificate IDs (`CERT-YYYY-XXXXXX`).
   - **Dynamic QR Code Base URL**: Allows setting custom verification domains or local Wi-Fi IP addresses so smartphones can scan and verify immediately.
   - Full CRUD: View, Edit, Download QR, and Delete (with confirmation dialog).

---

## 🏛️ Project Architecture

```
Smart certificate System 1/
├── backend/                             # Python Django REST API
│   ├── certificate_system/              # Django Project Configuration
│   │   ├── __init__.py
│   │   ├── asgi.py
│   │   ├── settings.py                  # CORS, Auth, Media & Security settings
│   │   ├── urls.py                      # Main URL routing + media serving
│   │   └── wsgi.py
│   ├── certificates/                    # Core Certificates Application
│   │   ├── migrations/                  # Database migration files
│   │   ├── management/commands/
│   │   │   └── seed_data.py             # Database seeder (Admin + Sample Certs)
│   │   ├── models.py                    # Certificate model & auto ID/QR logic
│   │   ├── serializers.py               # REST API serializers
│   │   ├── views.py                     # Auth, CRUD, QR Download, Verification
│   │   ├── urls.py                      # Certificate API endpoints
│   │   ├── admin.py                     # Django Admin panel integration
│   │   └── tests.py                     # Automated unit and integration tests
│   ├── media/qr_codes/                  # Storage directory for generated QR PNGs
│   ├── .env.example                     # Environment variables template
│   ├── manage.py
│   └── requirements.txt                 # Backend dependencies
│
├── frontend/                            # React.js + Vite Web Application
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx               # Responsive navbar with scanner toggle
│   │   │   ├── Footer.jsx               # Institutional footer
│   │   │   ├── QrScannerModal.jsx       # Camera QR reader (html5-qrcode) + File upload
│   │   │   ├── CertificateViewModal.jsx # Official certificate view & print modal
│   │   │   └── CertificateFormModal.jsx # Issue / Edit certificate modal
│   │   ├── context/
│   │   │   └── AuthContext.jsx          # Session & token state management
│   │   ├── pages/
│   │   │   ├── VerifyPage.jsx           # Public verification page with VERIFIED/INVALID states
│   │   │   ├── LoginPage.jsx            # Admin login with quick demo credentials
│   │   │   └── DashboardPage.jsx        # Admin dashboard with tables, stats, and CRUD
│   │   ├── services/
│   │   │   └── api.js                   # Centralized API service with auth headers
│   │   ├── App.jsx                      # Main routing and deep-linking controller
│   │   ├── index.css                    # Professional blue-and-white design system
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js                   # Vite dev server with proxy & host configuration
│
└── README.md                            # Comprehensive project documentation
```

---

## 🚀 How to Run on Your Laptop

### Prerequisites
- **Python 3.10+** (Python 3.11 recommended)
- **Node.js 18+** with npm

---

### Step 1: Set Up & Run the Django Backend

Open a terminal (PowerShell or Bash) and navigate to the `backend` folder:

```powershell
# 1. Navigate into backend directory
cd backend

# 2. Create a Python virtual environment (if not already created)
python -m venv venv

# 3. Activate the virtual environment
# On Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# On Windows (Command Prompt):
.\venv\Scripts\activate.bat
# On macOS / Linux:
source venv/bin/activate

# 4. Install required backend packages
pip install -r requirements.txt

# 5. Apply database migrations
python manage.py migrate

# 6. Seed initial admin user and sample certificates
python manage.py seed_data

# 7. (Optional) Run automated tests to verify backend health
python manage.py test

# 8. Start the Django development server
python manage.py runserver 127.0.0.1:8000
```

> **Backend is now active at:** `http://127.0.0.1:8000/`  
> **API Root:** `http://127.0.0.1:8000/api/`  
> **Django Admin:** `http://127.0.0.1:8000/admin/`

---

### Step 2: Set Up & Run the React Frontend

Open a **second terminal window** and navigate to the `frontend` folder:

```powershell
# 1. Navigate into frontend directory
cd frontend

# 2. Install frontend dependencies
npm install

# 3. Start the Vite development server
npm run dev
```

> **Frontend is now active at:** `http://localhost:5173/`

Open your web browser and navigate to **`http://localhost:5173/`**.

---

## 🔑 Default Credentials for Evaluation & Testing

| Role | Username | Password | Notes |
|---|---|---|---|
| **System Admin** | `admin` | `Admin@12345` | Can issue, edit, revoke, and delete certificates. A **One-Click Quick Fill** button is provided on the Login page for convenience during evaluation. |

### Sample Certificates Seeded in Database:
- **`CERT-2026-XLZDFQ`**: Aarav Sharma — *B.Tech Computer Science* (**GENUINE / VERIFIED**)
- **`CERT-2026-C464AP`**: Priya Sundaram — *B.Tech AI & Data Science* (**GENUINE / VERIFIED**)
- **`CERT-2026-YBERQY`**: Marcus Vance — *M.Tech Cybersecurity* (**GENUINE / VERIFIED**)
- **`CERT-FAKE-999999`**: Test ID (**INVALID CERTIFICATE**)

---

## 📱 How to Access and Scan from a Mobile Phone on Wi-Fi

You can verify certificates using your actual smartphone camera over your local home or college Wi-Fi:

### 1. Connect Both Devices to the Same Wi-Fi
Ensure both your laptop and mobile phone are connected to the same Wi-Fi network.

### 2. Find Your Laptop's Local IP Address
On your laptop terminal, run:
```powershell
# On Windows:
ipconfig
# Look for IPv4 Address under 'Wireless LAN adapter Wi-Fi', e.g., 192.168.1.112
```

### 3. Start the Servers for Network Access
- **Backend**:
  ```powershell
  python manage.py runserver 0.0.0.0:8000
  ```
- **Frontend**:
  ```powershell
  npm run dev -- --host
  ```
  Vite will display:
  ```
  ➜ Network: http://192.168.1.112:5173/
  ```

### 4. Open on Mobile Browser
On your mobile phone browser (Chrome / Safari), navigate to:
```
http://192.168.1.112:5173/
```
- Open the public verification page.
- Tap **"Scan QR"** to access your phone's back camera and scan any certificate QR code!
- Or simply open your phone's native camera app and point it at the QR code on your laptop screen. It will open the verification URL directly!

---

## 🌐 Online Deployment Guide

### Option 1: Frontend on Vercel / Netlify & Backend on Render (Recommended)
1. **Frontend (Vercel / Netlify)**:
   - Root directory: `frontend`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Set Environment Variable: `VITE_API_BASE_URL=https://your-django-backend.onrender.com`
2. **Backend (Render / Railway / PythonAnywhere)**:
   - Root directory: `backend`
   - Build command: `pip install -r requirements.txt && python manage.py migrate && python manage.py seed_data`
   - Start command: `gunicorn certificate_system.wsgi:application`
   - Environment Variables:
     - `DJANGO_SECRET_KEY`: Random 50-character string
     - `DJANGO_DEBUG`: `False`
     - `ALLOWED_HOSTS`: `.onrender.com,your-domain.com`
     - `FRONTEND_URL`: `https://your-frontend.vercel.app`

---

## 🧪 Testing Summary

| Test Case | Method | Expected Result | Status |
|---|---|---|---|
| Auto Certificate ID Generation | Backend Unit Test | Generates collision-free `CERT-YYYY-XXXXXX` | **PASSED** |
| Dynamic QR Code Generation | Backend Unit Test | Embeds full verification URL into QR image | **PASSED** |
| Public Genuine Verification | REST API `GET /api/verify/{id}/` | HTTP 200, status `VERIFIED`, student details | **PASSED** |
| Non-existent ID Verification | REST API `GET /api/verify/fake-id/` | HTTP 404, status `INVALID`, warning notice | **PASSED** |
| Admin Authentication | REST API `POST /api/auth/login/` | HTTP 200, generates auth Token | **PASSED** |
| Certificate CRUD Operations | REST API Suite | Create, Read, Update, Delete with token auth | **PASSED** |
| QR Code Direct Download | HTTP `GET /api/certificates/{id}/download-qr/` | HTTP 200, Content-Type `image/png` attachment | **PASSED** |
| Frontend Production Build | `vite build` | 0 errors, optimized production bundle | **PASSED** |

---

## 👨‍🏫 College Viva & Project Defense Guide

1. **Why QR Code instead of simple barcode?**
   - QR codes support 2D matrix data encoding, error correction level H (up to 30% damage recovery), and can directly encode verification URLs readable by standard smartphones without proprietary barcode scanners.

2. **How does the system prevent certificate forgery?**
   - The certificate ID is cryptographically mapped to an immutable record in the institution database. Even if a bad actor copies the visual template and alters the name, scanning the QR code retrieves the original unaltered record directly from the verified database.

3. **How is security maintained?**
   - Admin management routes require DRF Token Authentication.
   - The public verification endpoint is read-only and strips internal database identifiers and student emails to safeguard privacy.
