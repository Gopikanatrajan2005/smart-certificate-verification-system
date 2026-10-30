import React from 'react';
import { X, Printer, Download, ShieldCheck, CheckCircle2, Calendar, BookOpen, Building, Award } from 'lucide-react';
import api from '../services/api';

export default function CertificateViewModal({ certificate, isOpen, onClose }) {
  if (!isOpen || !certificate) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadQr = () => {
    // If qr_code_url exists, download it
    const downloadUrl = api.getQrDownloadUrl(certificate.certificate_id || certificate.id);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `QR_${certificate.certificate_id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        style={{
          maxWidth: '900px',
          padding: '0',
          overflow: 'hidden',
          backgroundColor: '#f8fafc',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Action Bar (hidden when printing) */}
        <div className="no-print" style={{
          padding: '1rem 1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid var(--slate-200)',
          backgroundColor: '#ffffff'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <span className="badge badge-verified" style={{ fontSize: '0.8125rem', padding: '0.35rem 0.75rem' }}>
              <ShieldCheck size={16} />
              VERIFIED OFFICIAL CERTIFICATE
            </span>
            <span style={{ fontSize: '0.8125rem', color: 'var(--slate-500)', fontFamily: 'monospace' }}>
              ID: {certificate.certificate_id}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button
              onClick={handleDownloadQr}
              className="btn btn-secondary btn-sm"
              title="Download Certificate QR Code as PNG"
            >
              <Download size={15} />
              Download QR
            </button>
            <button
              onClick={handlePrint}
              className="btn btn-primary btn-sm"
              title="Print or Save as PDF"
            >
              <Printer size={15} />
              Print Certificate
            </button>
            <button
              onClick={onClose}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--slate-400)',
                cursor: 'pointer',
                padding: '0.25rem'
              }}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Scrollable Printable Document Container */}
        <div style={{ padding: '1.5rem', overflowY: 'auto', maxHeight: 'calc(88vh - 70px)' }}>
          <div className="printable-certificate certificate-frame" style={{ maxWidth: '820px', margin: '0 auto' }}>
            <div className="certificate-inner-border">
              {/* Corner Ornaments */}
              <div style={{ position: 'absolute', top: '10px', left: '10px', width: '24px', height: '24px', borderTop: '3px solid #1e3a8a', borderLeft: '3px solid #1e3a8a' }}></div>
              <div style={{ position: 'absolute', top: '10px', right: '10px', width: '24px', height: '24px', borderTop: '3px solid #1e3a8a', borderRight: '3px solid #1e3a8a' }}></div>
              <div style={{ position: 'absolute', bottom: '10px', left: '10px', width: '24px', height: '24px', borderBottom: '3px solid #1e3a8a', borderLeft: '3px solid #1e3a8a' }}></div>
              <div style={{ position: 'absolute', bottom: '10px', right: '10px', width: '24px', height: '24px', borderBottom: '3px solid #1e3a8a', borderRight: '3px solid #1e3a8a' }}></div>

              {/* Institution Header */}
              <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  color: '#1e3a8a',
                  marginBottom: '0.35rem'
                }}>
                  <Award size={28} color="#b8860b" />
                  <span style={{
                    fontFamily: 'var(--font-cert-display)',
                    fontSize: '1.35rem',
                    fontWeight: 800,
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: '#1e3a8a'
                  }}>
                    {certificate.institution_name || 'Smart Institute of Technology'}
                  </span>
                </div>
                <div style={{
                  fontSize: '0.75rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.2em',
                  color: '#64748b',
                  fontWeight: 600
                }}>
                  Office of Academic Affairs & Registry
                </div>
              </div>

              {/* Title */}
              <div style={{ textAlign: 'center', margin: '1.5rem 0' }}>
                <div style={{
                  fontFamily: 'var(--font-cert-display)',
                  fontSize: '1.85rem',
                  fontWeight: 700,
                  letterSpacing: '0.05em',
                  color: '#0f172a',
                  textTransform: 'uppercase'
                }}>
                  Certificate of Achievement
                </div>
                <div style={{
                  width: '120px',
                  height: '2px',
                  backgroundColor: '#b8860b',
                  margin: '0.5rem auto'
                }}></div>
                <p style={{
                  fontStyle: 'italic',
                  fontFamily: 'var(--font-cert)',
                  fontSize: '1rem',
                  color: '#475569',
                  marginTop: '0.5rem'
                }}>
                  This is proudly conferred upon
                </p>
              </div>

              {/* Recipient Name */}
              <div style={{ textAlign: 'center', margin: '1.25rem 0' }}>
                <h1 style={{
                  fontFamily: 'var(--font-cert)',
                  fontSize: '2.4rem',
                  fontWeight: 700,
                  color: '#1e3a8a',
                  letterSpacing: '0.02em',
                  borderBottom: '2px dashed #cbd5e1',
                  display: 'inline-block',
                  padding: '0 2rem 0.5rem'
                }}>
                  {certificate.student_name}
                </h1>
                {certificate.student_id && (
                  <div style={{
                    fontSize: '0.8125rem',
                    color: '#64748b',
                    fontFamily: 'monospace',
                    marginTop: '0.5rem'
                  }}>
                    Student Enrollment ID: <strong>{certificate.student_id}</strong>
                  </div>
                )}
              </div>

              {/* Degree / Course Details */}
              <div style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto 1.5rem' }}>
                <p style={{
                  fontSize: '0.95rem',
                  color: '#334155',
                  lineHeight: 1.6,
                  fontFamily: 'var(--font-cert)'
                }}>
                  for having successfully satisfied all academic requirements and curriculum prescribed for the program of
                </p>
                <div style={{
                  fontFamily: 'var(--font-cert-display)',
                  fontSize: '1.35rem',
                  fontWeight: 700,
                  color: '#0f172a',
                  margin: '0.75rem 0',
                  letterSpacing: '0.03em'
                }}>
                  {certificate.course_name}
                </div>
                {certificate.grade && (
                  <div style={{
                    display: 'inline-block',
                    backgroundColor: '#eff6ff',
                    color: '#1d4ed8',
                    padding: '0.25rem 0.875rem',
                    borderRadius: '20px',
                    fontWeight: 600,
                    fontSize: '0.8125rem',
                    border: '1px solid #bfdbfe',
                    marginBottom: '0.5rem'
                  }}>
                    Classification: {certificate.grade}
                  </div>
                )}
                {certificate.description && (
                  <p style={{
                    fontSize: '0.8125rem',
                    color: '#64748b',
                    fontStyle: 'italic',
                    marginTop: '0.5rem'
                  }}>
                    "{certificate.description}"
                  </p>
                )}
              </div>

              {/* Bottom Row: QR Code, Seal, Signatures */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                alignItems: 'center',
                gap: '1rem',
                marginTop: '2rem',
                paddingTop: '1.5rem',
                borderTop: '1px solid #e2e8f0'
              }}>
                {/* Left: Issue Date & Verification QR Code */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  {certificate.qr_code_url ? (
                    <img
                      src={certificate.qr_code_url}
                      alt="Certificate Verification QR Code"
                      style={{
                        width: '84px',
                        height: '84px',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        padding: '3px',
                        backgroundColor: '#ffffff'
                      }}
                    />
                  ) : (
                    <div style={{
                      width: '84px',
                      height: '84px',
                      backgroundColor: '#f1f5f9',
                      border: '1px dashed #94a3b8',
                      borderRadius: '6px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.625rem',
                      textAlign: 'center',
                      color: '#64748b'
                    }}>
                      QR Code
                    </div>
                  )}
                  <div>
                    <div style={{ fontSize: '0.6875rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 600 }}>
                      Issue Date
                    </div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0f172a' }}>
                      {certificate.issue_date}
                    </div>
                    <div style={{ fontSize: '0.6875rem', color: '#10b981', fontWeight: 600, marginTop: '2px' }}>
                      ✓ Verified Online
                    </div>
                  </div>
                </div>

                {/* Middle: Official Golden Seal */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div className="certificate-seal">
                    <span>
                      OFFICIAL<br />SEAL<br />VERIFIED
                    </span>
                  </div>
                  <span style={{ fontSize: '0.625rem', color: '#64748b', marginTop: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Authentic Registry
                  </span>
                </div>

                {/* Right: Signature */}
                <div style={{ textAlign: 'right' }}>
                  <div style={{
                    fontFamily: 'cursive',
                    fontSize: '1.25rem',
                    color: '#1e3a8a',
                    marginBottom: '0.25rem'
                  }}>
                    Dr. H. Sterling
                  </div>
                  <div style={{
                    borderTop: '1px solid #94a3b8',
                    paddingTop: '0.25rem',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    color: '#1e293b'
                  }}>
                    Controller of Examinations
                  </div>
                  <div style={{ fontSize: '0.6875rem', color: '#64748b' }}>
                    Smart Institute of Technology
                  </div>
                </div>
              </div>

              {/* Bottom Unique ID Bar */}
              <div style={{
                marginTop: '1.5rem',
                textAlign: 'center',
                fontSize: '0.6875rem',
                color: '#64748b',
                fontFamily: 'monospace'
              }}>
                Security ID: {certificate.certificate_id} • Digital Verification: {certificate.verification_url || 'Available via QR Code'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
