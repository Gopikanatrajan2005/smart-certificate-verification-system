import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  QrCode,
  Search,
  XCircle,
  Download,
  Printer,
  Award,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import api from '../services/api';

export default function VerifyPage({ onOpenScanner, initialCertId, scanTrigger }) {
  const [certIdInput, setCertIdInput] = useState(initialCertId || '');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [errorStatus, setErrorStatus] = useState(null); // 'INVALID' | 'REVOKED' | 'NETWORK'

  const inFlightRef = useRef(false);
  const lastVerifiedRef = useRef('');
  const lastScanTriggerRef = useRef(scanTrigger);

  const fireConfetti = useCallback(() => {
    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#2563EB', '#10B981', '#38BDF8', '#F59E0B'],
      });
    } catch {
      // Confetti fallback
    }
  }, []);

  const performVerification = useCallback(async (idToVerify) => {
    const targetId = (idToVerify || '').trim();
    if (!targetId || inFlightRef.current) return;

    inFlightRef.current = true;
    setLoading(true);
    setResult(null);
    setErrorStatus(null);

    try {
      const response = await api.verifyCertificate(targetId);
      setResult(response);
      lastVerifiedRef.current = targetId;

      if (response.status === 'VERIFIED') {
        setErrorStatus(null);
        fireConfetti();
      } else if (response.status === 'REVOKED') {
        setErrorStatus('REVOKED');
      }
    } catch (err) {
      console.error('Verification error:', err);
      lastVerifiedRef.current = targetId;
      if (err.status === 404 || err.data?.status === 'INVALID') {
        setErrorStatus('INVALID');
        setResult(err.data || { status: 'INVALID', message: `No certificate found matching ID: ${targetId}` });
      } else {
        setErrorStatus('NETWORK');
        setResult({
          status: 'NETWORK_ERROR',
          message: err.message || 'Unable to connect to verification server. Please check your network.',
        });
      }
    } finally {
      inFlightRef.current = false;
      setLoading(false);
    }
  }, [fireConfetti]);

  // Synchronize verification when initialCertId or scanTrigger changes
  useEffect(() => {
    if (!initialCertId) return;

    const isNewScanTrigger = scanTrigger !== undefined && scanTrigger !== lastScanTriggerRef.current;
    lastScanTriggerRef.current = scanTrigger;

    // Trigger only if the target certificate ID is different from what was last verified,
    // or if an explicit new scan/route trigger event arrived.
    if (initialCertId !== lastVerifiedRef.current || isNewScanTrigger) {
      setCertIdInput(initialCertId);
      performVerification(initialCertId);
    }
  }, [initialCertId, scanTrigger, performVerification]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    performVerification(certIdInput);
  };

  const handleQuickTest = (sampleId) => {
    setCertIdInput(sampleId);
    performVerification(sampleId);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadQr = () => {
    if (!result?.certificate?.certificate_id) return;
    const downloadUrl = api.getQrDownloadUrl(result.certificate.certificate_id);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `QR_${result.certificate.certificate_id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div style={{ flex: 1, paddingBottom: '3rem' }}>
      {/* Hero Header */}
      <section className="no-print" style={{
        paddingTop: '3.5rem',
        paddingBottom: '3rem',
        textAlign: 'center',
        background: 'linear-gradient(180deg, #eff6ff 0%, #f8fafc 100%)',
        borderBottom: '1px solid var(--slate-200)',
      }}>
        <div className="container" style={{ maxWidth: '820px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.35rem 0.875rem',
            borderRadius: 'var(--radius-full)',
            backgroundColor: '#ffffff',
            border: '1px solid var(--primary-200)',
            color: 'var(--primary-700)',
            fontSize: '0.8125rem',
            fontWeight: 600,
            marginBottom: '1.25rem',
            boxShadow: 'var(--shadow-sm)'
          }}>
            <ShieldCheck size={16} color="var(--primary-600)" />
            Official Academic Credential Verification Portal
          </div>

          <h1 style={{
            fontSize: 'clamp(2rem, 4vw, 2.75rem)',
            fontWeight: 800,
            color: 'var(--slate-900)',
            letterSpacing: '-0.025em',
            marginBottom: '1rem',
            lineHeight: 1.15
          }}>
            Instant & Database-Verified<br />
            <span style={{
              background: 'linear-gradient(135deg, #1d4ed8 0%, #0ea5e9 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              Certificate Verification
            </span>
          </h1>

          <p style={{
            fontSize: '1rem',
            color: 'var(--slate-600)',
            maxWidth: '640px',
            margin: '0 auto 2rem',
            lineHeight: 1.6
          }}>
            Verify the authenticity of graduation certificates, diplomas, and academic credentials issued by Smart Institute of Technology. Scan QR code or enter Certificate ID.
          </p>

          {/* Search Box / Scanner Bar */}
          <div style={{
            background: '#ffffff',
            padding: '0.5rem',
            borderRadius: 'var(--radius-xl)',
            boxShadow: 'var(--shadow-xl)',
            border: '1px solid var(--primary-200)',
            maxWidth: '640px',
            margin: '0 auto',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.5rem',
            alignItems: 'center'
          }}>
            <form onSubmit={handleSearchSubmit} style={{ display: 'flex', flex: 1, minWidth: '220px', alignItems: 'center' }}>
              <div style={{ padding: '0 0.75rem', color: 'var(--slate-400)' }}>
                <Search size={20} />
              </div>
              <input
                type="text"
                placeholder="Enter Certificate ID (e.g. CERT-2026-XLZDFQ)"
                value={certIdInput}
                onChange={(e) => setCertIdInput(e.target.value)}
                style={{
                  border: 'none',
                  outline: 'none',
                  width: '100%',
                  fontSize: '0.95rem',
                  fontFamily: 'monospace',
                  fontWeight: 600,
                  color: 'var(--slate-800)'
                }}
              />
            </form>

            <button
              onClick={() => performVerification(certIdInput)}
              className="btn btn-primary"
              disabled={loading || !certIdInput.trim()}
              style={{ borderRadius: 'var(--radius-lg)' }}
            >
              {loading ? 'Verifying...' : 'Verify Now'}
            </button>

            <button
              onClick={onOpenScanner}
              type="button"
              className="btn btn-secondary"
              title="Scan QR Code using camera or image file"
              style={{ borderRadius: 'var(--radius-lg)' }}
            >
              <QrCode size={18} color="var(--primary-600)" />
              <span style={{ display: 'inline' }}>Scan QR</span>
            </button>
          </div>

          {/* Quick Demo Samples */}
          <div style={{
            marginTop: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: '0.5rem',
            fontSize: '0.75rem',
            color: 'var(--slate-500)'
          }}>
            <span style={{ fontWeight: 600 }}>Try Demo IDs:</span>
            <button
              onClick={() => handleQuickTest('CERT-2026-XLZDFQ')}
              className="badge badge-primary"
              style={{ cursor: 'pointer', border: 'none' }}
            >
              CERT-2026-XLZDFQ (Genuine)
            </button>
            <button
              onClick={() => handleQuickTest('CERT-2026-C464AP')}
              className="badge badge-primary"
              style={{ cursor: 'pointer', border: 'none' }}
            >
              CERT-2026-C464AP (Genuine)
            </button>
            <button
              onClick={() => handleQuickTest('CERT-FAKE-999999')}
              className="badge badge-invalid"
              style={{ cursor: 'pointer', border: 'none' }}
            >
              CERT-FAKE-999999 (Invalid Test)
            </button>
          </div>
        </div>
      </section>

      {/* Verification Output Section */}
      <main className="container" style={{ marginTop: '2.5rem', maxWidth: '920px' }}>
        {/* Loading Spinner */}
        {loading && (
          <div style={{ textAlign: 'center', padding: '3rem 0' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              border: '4px solid var(--primary-200)',
              borderTopColor: 'var(--primary-600)',
              margin: '0 auto 1rem',
              animation: 'spin 1s linear infinite'
            }} />
            <h3 style={{ fontSize: '1.125rem', color: 'var(--slate-700)' }}>
              Verifying Certificate with Academic Registry...
            </h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--slate-500)' }}>
              Checking database records and certificate validity
            </p>
          </div>
        )}

        {/* State 1: Genuine VERIFIED Certificate */}
        {!loading && result && result.status === 'VERIFIED' && result.certificate && (
          <div className="card" style={{
            border: '2px solid var(--emerald-500)',
            boxShadow: 'var(--shadow-verified)',
            overflow: 'hidden',
            backgroundColor: '#ffffff'
          }}>
            {/* Top Status Header */}
            <div className="no-print" style={{
              backgroundColor: 'var(--emerald-50)',
              borderBottom: '1px solid var(--emerald-100)',
              padding: '1.5rem',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{
                  width: '52px',
                  height: '52px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--emerald-500)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(16, 185, 129, 0.4)'
                }}>
                  <ShieldCheck size={32} />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{
                      backgroundColor: 'var(--emerald-600)',
                      color: '#ffffff',
                      fontWeight: 800,
                      fontSize: '0.8125rem',
                      letterSpacing: '0.06em',
                      padding: '0.2rem 0.65rem',
                      borderRadius: 'var(--radius-full)'
                    }}>
                      VERIFIED AUTHENTIC
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--emerald-700)', fontWeight: 600 }}>
                      Registry Match Confirmed
                    </span>
                  </div>
                  <h2 style={{ fontSize: '1.25rem', color: 'var(--emerald-700)', marginTop: '0.25rem' }}>
                    This Academic Credential is Valid & Genuine
                  </h2>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <button
                  onClick={handleDownloadQr}
                  className="btn btn-secondary btn-sm"
                  title="Download the QR Code image"
                >
                  <Download size={15} />
                  Download QR Code
                </button>
                <button
                  onClick={handlePrint}
                  className="btn btn-primary btn-sm"
                  title="Print or export as PDF"
                >
                  <Printer size={15} />
                  Print Certificate
                </button>
              </div>
            </div>

            {/* Key Information Summary Grid */}
            <div className="no-print" style={{
              padding: '1.5rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1.25rem',
              backgroundColor: '#f8fafc',
              borderBottom: '1px solid var(--slate-200)'
            }}>
              <div>
                <span style={{ fontSize: '0.6875rem', textTransform: 'uppercase', color: 'var(--slate-500)', fontWeight: 600 }}>
                  Student Name
                </span>
                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--slate-900)' }}>
                  {result.certificate.student_name}
                </div>
                {result.certificate.student_id && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--slate-500)', fontFamily: 'monospace' }}>
                    ID: {result.certificate.student_id}
                  </span>
                )}
              </div>

              <div>
                <span style={{ fontSize: '0.6875rem', textTransform: 'uppercase', color: 'var(--slate-500)', fontWeight: 600 }}>
                  Degree / Program
                </span>
                <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--primary-700)' }}>
                  {result.certificate.course_name}
                </div>
              </div>

              <div>
                <span style={{ fontSize: '0.6875rem', textTransform: 'uppercase', color: 'var(--slate-500)', fontWeight: 600 }}>
                  Issuing Authority
                </span>
                <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--slate-800)' }}>
                  {result.certificate.institution_name}
                </div>
              </div>

              <div>
                <span style={{ fontSize: '0.6875rem', textTransform: 'uppercase', color: 'var(--slate-500)', fontWeight: 600 }}>
                  Issue Date & Status
                </span>
                <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--slate-800)' }}>
                  {result.certificate.issue_date}
                </div>
                <span className="badge badge-verified" style={{ marginTop: '0.25rem' }}>
                  ✓ Genuine & Active
                </span>
              </div>
            </div>

            {/* Academic Certificate Viewport */}
            <div style={{ padding: '2rem 1.5rem' }}>
              <div className="printable-certificate certificate-frame" style={{ maxWidth: '800px' }}>
                <div className="certificate-inner-border">
                  {/* Ornaments */}
                  <div style={{ position: 'absolute', top: '8px', left: '8px', width: '20px', height: '20px', borderTop: '3px solid #1e3a8a', borderLeft: '3px solid #1e3a8a' }}></div>
                  <div style={{ position: 'absolute', top: '8px', right: '8px', width: '20px', height: '20px', borderTop: '3px solid #1e3a8a', borderRight: '3px solid #1e3a8a' }}></div>
                  <div style={{ position: 'absolute', bottom: '8px', left: '8px', width: '20px', height: '20px', borderBottom: '3px solid #1e3a8a', borderLeft: '3px solid #1e3a8a' }}></div>
                  <div style={{ position: 'absolute', bottom: '8px', right: '8px', width: '20px', height: '20px', borderBottom: '3px solid #1e3a8a', borderRight: '3px solid #1e3a8a' }}></div>

                  {/* Header */}
                  <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: '#1e3a8a' }}>
                      <Award size={26} color="#b8860b" />
                      <span style={{
                        fontFamily: 'var(--font-cert-display)',
                        fontSize: '1.3rem',
                        fontWeight: 800,
                        letterSpacing: '0.12em',
                        color: '#1e3a8a'
                      }}>
                        {result.certificate.institution_name}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.2em', color: '#64748b', fontWeight: 600 }}>
                      Official Academic Credential Registry
                    </div>
                  </div>

                  <div style={{ textAlign: 'center', margin: '1rem 0' }}>
                    <div style={{
                      fontFamily: 'var(--font-cert-display)',
                      fontSize: '1.6rem',
                      fontWeight: 700,
                      color: '#0f172a',
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em'
                    }}>
                      Certificate of Achievement
                    </div>
                    <div style={{ width: '80px', height: '2px', backgroundColor: '#b8860b', margin: '0.4rem auto' }}></div>
                    <p style={{ fontStyle: 'italic', fontFamily: 'var(--font-cert)', fontSize: '0.9rem', color: '#475569', marginTop: '0.35rem' }}>
                      This is officially certified and conferred upon
                    </p>
                  </div>

                  {/* Student Name */}
                  <div style={{ textAlign: 'center', margin: '1.25rem 0' }}>
                    <h1 style={{
                      fontFamily: 'var(--font-cert)',
                      fontSize: '2.2rem',
                      fontWeight: 700,
                      color: '#1e3a8a',
                      borderBottom: '2px dashed #cbd5e1',
                      display: 'inline-block',
                      padding: '0 2rem 0.4rem'
                    }}>
                      {result.certificate.student_name}
                    </h1>
                    {result.certificate.student_id && (
                      <div style={{ fontSize: '0.75rem', color: '#64748b', fontFamily: 'monospace', marginTop: '0.4rem' }}>
                        Roll No / Registration: <strong>{result.certificate.student_id}</strong>
                      </div>
                    )}
                  </div>

                  {/* Degree */}
                  <div style={{ textAlign: 'center', maxWidth: '580px', margin: '0 auto 1.5rem' }}>
                    <p style={{ fontSize: '0.9rem', color: '#334155', fontFamily: 'var(--font-cert)' }}>
                      for successfully fulfilling all curriculum guidelines and degree requirements in
                    </p>
                    <div style={{
                      fontFamily: 'var(--font-cert-display)',
                      fontSize: '1.25rem',
                      fontWeight: 700,
                      color: '#0f172a',
                      margin: '0.5rem 0',
                      letterSpacing: '0.02em'
                    }}>
                      {result.certificate.course_name}
                    </div>
                    {result.certificate.grade && (
                      <div style={{
                        display: 'inline-block',
                        backgroundColor: '#eff6ff',
                        color: '#1d4ed8',
                        padding: '0.2rem 0.75rem',
                        borderRadius: '20px',
                        fontWeight: 600,
                        fontSize: '0.75rem',
                        border: '1px solid #bfdbfe'
                      }}>
                        Graduation Standing: {result.certificate.grade}
                      </div>
                    )}
                    {result.certificate.description && (
                      <p style={{ fontSize: '0.75rem', color: '#64748b', fontStyle: 'italic', marginTop: '0.5rem' }}>
                        "{result.certificate.description}"
                      </p>
                    )}
                  </div>

                  {/* Footer Row */}
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1.2fr 1fr 1.2fr',
                    alignItems: 'center',
                    gap: '1rem',
                    paddingTop: '1.25rem',
                    borderTop: '1px solid #e2e8f0'
                  }}>
                    {/* Left: QR Code */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                      {result.certificate.qr_code_url ? (
                        <img
                          src={result.certificate.qr_code_url}
                          alt="Verification QR"
                          style={{
                            width: '76px',
                            height: '76px',
                            borderRadius: '6px',
                            border: '1px solid #cbd5e1',
                            padding: '2px',
                            backgroundColor: '#ffffff'
                          }}
                        />
                      ) : (
                        <div style={{ width: '76px', height: '76px', border: '1px dashed #94a3b8', borderRadius: '6px' }} />
                      )}
                      <div>
                        <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 600 }}>
                          Issue Date
                        </div>
                        <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#0f172a' }}>
                          {result.certificate.issue_date}
                        </div>
                        <div style={{ fontSize: '0.65rem', color: '#10b981', fontWeight: 700, marginTop: '2px' }}>
                          ✓ VERIFIED
                        </div>
                      </div>
                    </div>

                    {/* Middle: Gold Seal */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <div className="certificate-seal" style={{ width: '76px', height: '76px' }}>
                        <span>
                          OFFICIAL<br />SEAL<br />VERIFIED
                        </span>
                      </div>
                    </div>

                    {/* Right: Signature */}
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontFamily: 'cursive', fontSize: '1.2rem', color: '#1e3a8a' }}>
                        Dr. H. Sterling
                      </div>
                      <div style={{ borderTop: '1px solid #94a3b8', paddingTop: '0.2rem', fontSize: '0.6875rem', fontWeight: 700 }}>
                        Controller of Examinations
                      </div>
                      <div style={{ fontSize: '0.625rem', color: '#64748b' }}>
                        Smart Institute of Technology
                      </div>
                    </div>
                  </div>

                  {/* ID */}
                  <div style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.65rem', color: '#64748b', fontFamily: 'monospace' }}>
                    Certificate ID: {result.certificate.certificate_id} • Status: VERIFIED GENUINE
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* State 2: INVALID Certificate Alert */}
        {!loading && errorStatus === 'INVALID' && (
          <div className="card" style={{
            border: '2px solid var(--rose-500)',
            boxShadow: 'var(--shadow-invalid)',
            overflow: 'hidden',
            backgroundColor: '#ffffff',
            padding: '2.5rem 2rem',
            textAlign: 'center'
          }}>
            <div style={{
              width: '72px',
              height: '72px',
              borderRadius: '50%',
              backgroundColor: 'var(--rose-100)',
              color: 'var(--rose-600)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.25rem',
              boxShadow: '0 4px 14px rgba(225, 29, 72, 0.25)'
            }}>
              <XCircle size={44} />
            </div>

            <div style={{
              display: 'inline-block',
              backgroundColor: 'var(--rose-600)',
              color: '#ffffff',
              fontWeight: 800,
              fontSize: '0.875rem',
              letterSpacing: '0.08em',
              padding: '0.25rem 0.875rem',
              borderRadius: 'var(--radius-full)',
              marginBottom: '0.75rem'
            }}>
              INVALID CERTIFICATE
            </div>

            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--slate-900)', marginBottom: '0.5rem' }}>
              No Genuine Record Found
            </h2>

            <p style={{ fontSize: '0.95rem', color: 'var(--slate-600)', maxWidth: '540px', margin: '0 auto 1.5rem', lineHeight: 1.6 }}>
              The Certificate ID <strong style={{ color: 'var(--rose-600)', fontFamily: 'monospace' }}>{certIdInput}</strong> does not exist in the official Smart Institute of Technology registry.
            </p>

            <div style={{
              backgroundColor: 'var(--rose-50)',
              border: '1px solid var(--rose-200)',
              borderRadius: 'var(--radius-md)',
              padding: '1.25rem',
              maxWidth: '560px',
              margin: '0 auto 2rem',
              textAlign: 'left',
              fontSize: '0.8125rem',
              color: 'var(--slate-700)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: 'var(--rose-800)', marginBottom: '0.5rem' }}>
                <AlertTriangle size={16} /> Important Security Advisory:
              </div>
              <ul style={{ paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.35rem', lineHeight: 1.5 }}>
                <li>Double check that the Certificate ID is typed accurately without spaces or transposed letters.</li>
                <li>If you have physical certificate paperwork, use the camera to scan the printed QR code directly.</li>
                <li>Unrecognized certificate IDs may indicate a counterfeit or fraudulent document.</li>
              </ul>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem' }}>
              <button
                onClick={onOpenScanner}
                className="btn btn-primary"
              >
                <QrCode size={18} />
                Scan Physical QR Code
              </button>
              <button
                onClick={() => setCertIdInput('')}
                className="btn btn-secondary"
              >
                Clear & Search Again
              </button>
            </div>
          </div>
        )}

        {/* State 3: REVOKED Certificate Alert */}
        {!loading && errorStatus === 'REVOKED' && result && (
          <div className="card" style={{
            border: '2px solid var(--amber-500)',
            backgroundColor: '#ffffff',
            padding: '2.5rem 2rem',
            textAlign: 'center'
          }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: 'var(--amber-50)',
              color: 'var(--amber-600)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.25rem'
            }}>
              <AlertTriangle size={36} />
            </div>

            <div style={{
              display: 'inline-block',
              backgroundColor: 'var(--amber-600)',
              color: '#ffffff',
              fontWeight: 800,
              fontSize: '0.8125rem',
              padding: '0.25rem 0.75rem',
              borderRadius: 'var(--radius-full)',
              marginBottom: '0.75rem'
            }}>
              STATUS: REVOKED
            </div>

            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--slate-900)', marginBottom: '0.5rem' }}>
              This Certificate Has Been Revoked
            </h2>

            <p style={{ fontSize: '0.95rem', color: 'var(--slate-600)', maxWidth: '520px', margin: '0 auto 1.5rem' }}>
              Certificate ID <strong style={{ fontFamily: 'monospace' }}>{result.certificate?.certificate_id}</strong> issued to <strong>{result.certificate?.student_name}</strong> was officially invalidated or cancelled by the issuing institution.
            </p>

            <button
              onClick={() => setCertIdInput('')}
              className="btn btn-secondary"
            >
              Verify Another Certificate
            </button>
          </div>
        )}

        {/* Initial Empty State / Instructions */}
        {!loading && !result && !errorStatus && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '1.5rem',
            marginTop: '1rem'
          }}>
            <div className="card" style={{ padding: '1.75rem', textAlign: 'center' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                backgroundColor: 'var(--primary-100)',
                color: 'var(--primary-600)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1rem'
              }}>
                <Search size={22} />
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                1. Search by Certificate ID
              </h3>
              <p style={{ fontSize: '0.8125rem', color: 'var(--slate-500)', lineHeight: 1.5 }}>
                Locate the unique alphanumeric code (e.g. CERT-2026-XLZDFQ) printed at the bottom of the document and search above.
              </p>
            </div>

            <div className="card" style={{ padding: '1.75rem', textAlign: 'center' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                backgroundColor: 'var(--accent-cyan-light)',
                color: 'var(--accent-cyan)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1rem'
              }}>
                <QrCode size={22} />
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                2. Scan QR Code
              </h3>
              <p style={{ fontSize: '0.8125rem', color: 'var(--slate-500)', lineHeight: 1.5 }}>
                Click "Scan QR" to open your phone or laptop camera, or simply point your smartphone camera at the printed certificate QR.
              </p>
            </div>

            <div className="card" style={{ padding: '1.75rem', textAlign: 'center' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                backgroundColor: 'var(--emerald-100)',
                color: 'var(--emerald-600)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1rem'
              }}>
                <ShieldCheck size={22} />
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                3. Instant Verification
              </h3>
              <p style={{ fontSize: '0.8125rem', color: 'var(--slate-500)', lineHeight: 1.5 }}>
                Verify student credentials, issue date, awarding honors, and ensure the document has not been tampered with or revoked.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
