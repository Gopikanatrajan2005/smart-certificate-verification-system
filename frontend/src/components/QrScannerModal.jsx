import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { X, Camera, Upload, AlertCircle, RefreshCw, CheckCircle2 } from 'lucide-react';

export default function QrScannerModal({ isOpen, onClose, onScanSuccess }) {
  const [activeTab, setActiveTab] = useState('camera'); // 'camera' or 'file'
  const [scannerError, setScannerError] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [cameras, setCameras] = useState([]);
  const [selectedCameraId, setSelectedCameraId] = useState('');
  const [decodedResult, setDecodedResult] = useState('');
  const scannerRef = useRef(null);
  const hasHandledScanRef = useRef(false);
  const qrReaderContainerId = 'smartcert-qr-reader-target';

  // Helper to extract Certificate ID from scanned text or URL
  const extractCertificateId = (decodedText) => {
    if (!decodedText) return '';
    const text = decodedText.trim();
    // If it's a URL like http://.../verify/CERT-XXXX-XXXX
    if (text.includes('/verify/')) {
      const parts = text.split('/verify/');
      const candidate = parts[1].split(/[/?#]/)[0];
      return candidate.toUpperCase();
    }
    // If it contains "CERT-" anywhere
    const match = text.match(/CERT-[A-Z0-9-]+/i);
    if (match) {
      return match[0].toUpperCase();
    }
    return text.toUpperCase();
  };

  const handleScanText = (text) => {
    if (hasHandledScanRef.current) return;
    hasHandledScanRef.current = true;

    const certId = extractCertificateId(text);
    setDecodedResult(certId);
    stopScanner().then(() => {
      onScanSuccess(certId);
      onClose();
    }).catch(() => {
      onScanSuccess(certId);
      onClose();
    });
  };

  // Start Camera
  const startCamera = async (cameraIdToUse) => {
    setScannerError(null);
    setScanning(true);

    try {
      if (!scannerRef.current) {
        scannerRef.current = new Html5Qrcode(qrReaderContainerId, {
          formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
          verbose: false,
        });
      }

      // If already scanning, stop first
      if (scannerRef.current.isScanning) {
        await scannerRef.current.stop();
      }

      const config = {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0,
      };

      const cameraParam = cameraIdToUse || { facingMode: 'environment' };

      await scannerRef.current.start(
        cameraParam,
        config,
        (decodedText) => {
          handleScanText(decodedText);
        },
        (errorMessage) => {
          // ignore transient frame decode errors
        }
      );
    } catch (err) {
      console.error('Camera start error:', err);
      setScannerError(
        'Unable to access camera. Please allow camera permissions in your browser or try the "Upload QR Image" tab.'
      );
      setScanning(false);
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      try {
        await scannerRef.current.stop();
      } catch (e) {
        console.warn('Error stopping scanner:', e);
      }
    }
    setScanning(false);
  };

  useEffect(() => {
    if (!isOpen) {
      hasHandledScanRef.current = false;
      stopScanner();
      return;
    }

    // Modal just opened
    hasHandledScanRef.current = false;
    setScannerError(null);
    setDecodedResult('');

    if (activeTab === 'camera') {
      Html5Qrcode.getCameras()
        .then((devices) => {
          if (devices && devices.length > 0) {
            setCameras(devices);
            // Default to back camera or first device
            const backCam = devices.find(
              (d) => d.label.toLowerCase().includes('back') || d.label.toLowerCase().includes('rear')
            );
            const chosenId = backCam ? backCam.id : devices[0].id;
            setSelectedCameraId(chosenId);
            startCamera(chosenId);
          } else {
            // Try standard environment mode
            startCamera(null);
          }
        })
        .catch(() => {
          startCamera(null);
        });
    }

    return () => {
      stopScanner();
    };
  }, [isOpen, activeTab]);

  const handleCameraChange = (e) => {
    const newId = e.target.value;
    setSelectedCameraId(newId);
    startCamera(newId);
  };

  // Handle Image File Upload for QR decode
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (hasHandledScanRef.current) return;

    setScannerError(null);
    let html5QrCode = null;
    try {
      html5QrCode = new Html5Qrcode('smartcert-qr-reader-file-helper');
      const decodedText = await html5QrCode.scanFile(file, true);
      handleScanText(decodedText);
    } catch (err) {
      setScannerError('Could not detect a valid QR code in this image. Please ensure the QR code is clearly visible and well-lit.');
    } finally {
      if (e.target) {
        e.target.value = '';
      }
      if (html5QrCode) {
        try {
          html5QrCode.clear();
        } catch {
          // Ignore cleanup errors
        }
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        style={{ maxWidth: '480px' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1.25rem 1.5rem',
          borderBottom: '1px solid var(--slate-100)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              backgroundColor: 'var(--primary-100)',
              color: 'var(--primary-700)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Camera size={18} />
            </div>
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Scan Certificate QR Code</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--slate-500)' }}>Point camera at certificate QR code</p>
            </div>
          </div>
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

        {/* Tab Switcher */}
        <div style={{
          display: 'flex',
          borderBottom: '1px solid var(--slate-200)',
          backgroundColor: 'var(--slate-50)',
          padding: '0.35rem 1rem 0'
        }}>
          <button
            onClick={() => setActiveTab('camera')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.5rem 1rem',
              border: 'none',
              background: 'none',
              fontSize: '0.8125rem',
              fontWeight: 600,
              cursor: 'pointer',
              color: activeTab === 'camera' ? 'var(--primary-600)' : 'var(--slate-600)',
              borderBottom: activeTab === 'camera' ? '2px solid var(--primary-600)' : '2px solid transparent',
            }}
          >
            <Camera size={15} />
            Live Camera
          </button>
          <button
            onClick={() => {
              stopScanner();
              setActiveTab('file');
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.5rem 1rem',
              border: 'none',
              background: 'none',
              fontSize: '0.8125rem',
              fontWeight: 600,
              cursor: 'pointer',
              color: activeTab === 'file' ? 'var(--primary-600)' : 'var(--slate-600)',
              borderBottom: activeTab === 'file' ? '2px solid var(--primary-600)' : '2px solid transparent',
            }}
          >
            <Upload size={15} />
            Upload QR Image
          </button>
        </div>

        {/* Scanner Content */}
        <div style={{ padding: '1.5rem' }}>
          {activeTab === 'camera' ? (
            <div>
              {/* Camera Switcher if multiple devices */}
              {cameras.length > 1 && (
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--slate-600)' }}>
                    Select Camera:
                  </label>
                  <select
                    className="form-control"
                    value={selectedCameraId}
                    onChange={handleCameraChange}
                    style={{ marginTop: '0.25rem', fontSize: '0.8125rem' }}
                  >
                    {cameras.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label || `Camera ${c.id}`}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Viewport Box */}
              <div style={{
                position: 'relative',
                borderRadius: 'var(--radius-lg)',
                overflow: 'hidden',
                backgroundColor: '#000000',
                minHeight: '280px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <div id={qrReaderContainerId} style={{ width: '100%', height: '100%' }}></div>
              </div>

              <div style={{
                marginTop: '0.875rem',
                textAlign: 'center',
                fontSize: '0.75rem',
                color: 'var(--slate-500)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem'
              }}>
                <RefreshCw size={12} className={scanning ? 'spin' : ''} />
                Position the QR code within the scanning viewfinder
              </div>
            </div>
          ) : (
            <div>
              {/* File Upload Mode */}
              <label
                style={{
                  border: '2px dashed var(--primary-300)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '2.5rem 1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.75rem',
                  backgroundColor: 'var(--primary-50)',
                  cursor: 'pointer',
                  textAlign: 'center',
                  transition: 'background-color 0.2s'
                }}
              >
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  backgroundColor: '#ffffff',
                  color: 'var(--primary-600)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: 'var(--shadow-sm)'
                }}>
                  <Upload size={22} />
                </div>
                <div>
                  <span style={{ fontWeight: 600, color: 'var(--primary-700)', fontSize: '0.875rem' }}>
                    Click to select QR code image
                  </span>
                  <p style={{ fontSize: '0.75rem', color: 'var(--slate-500)', marginTop: '0.25rem' }}>
                    Supports PNG, JPG, JPEG, WEBP
                  </p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  style={{ display: 'none' }}
                />
              </label>

              <div id="smartcert-qr-reader-file-helper" style={{ display: 'none' }}></div>
            </div>
          )}

          {/* Scanner Error Display */}
          {scannerError && (
            <div style={{
              marginTop: '1rem',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--rose-50)',
              border: '1px solid var(--rose-200)',
              color: 'var(--rose-700)',
              fontSize: '0.8125rem',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.5rem'
            }}>
              <AlertCircle size={16} style={{ marginTop: '2px', flexShrink: 0 }} />
              <div>{scannerError}</div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '1rem 1.5rem',
          backgroundColor: 'var(--slate-50)',
          borderTop: '1px solid var(--slate-100)',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '0.5rem'
        }}>
          <button onClick={onClose} className="btn btn-secondary btn-sm">
            Cancel
          </button>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .spin {
          animation: spin 2s linear infinite;
        }
        #${qrReaderContainerId} video {
          border-radius: var(--radius-lg);
          object-fit: cover !important;
          width: 100% !important;
          height: 100% !important;
        }
      `}</style>
    </div>
  );
}
