import React from 'react';
import { ShieldCheck, Award, Lock, Smartphone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="no-print" style={{
      marginTop: 'auto',
      backgroundColor: '#ffffff',
      borderTop: '1px solid var(--slate-200)',
      paddingTop: '2.5rem',
      paddingBottom: '2.5rem',
    }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '2rem',
          marginBottom: '2rem'
        }}>
          {/* Col 1 */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                backgroundColor: 'var(--primary-600)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff'
              }}>
                <ShieldCheck size={18} />
              </div>
              <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '1.125rem' }}>
                Smart<span style={{ color: 'var(--primary-600)' }}>Cert</span>
              </span>
            </div>
            <p style={{ fontSize: '0.8125rem', color: 'var(--slate-500)', lineHeight: 1.6 }}>
              A robust, tamper-proof academic certificate issuance and instant verification system powered by QR code verification, Django REST framework, and React.
            </p>
          </div>

          {/* Col 2: Highlights */}
          <div>
            <h4 style={{ fontSize: '0.875rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--slate-800)' }}>
              Core Capabilities
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.8125rem', color: 'var(--slate-600)' }}>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Smartphone size={14} color="var(--primary-600)" /> Instant Mobile Camera QR Scan
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Lock size={14} color="var(--primary-600)" /> Unique Alphanumeric Certificate IDs
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Award size={14} color="var(--primary-600)" /> Official Verification Badging & PDF Print
              </li>
            </ul>
          </div>

          {/* Col 3: Academic Details */}
          <div>
            <h4 style={{ fontSize: '0.875rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--slate-800)' }}>
              Issuing Authority
            </h4>
            <p style={{ fontSize: '0.8125rem', color: 'var(--slate-500)', lineHeight: 1.6 }}>
              Smart Institute of Technology<br />
              Office of the Controller of Examinations<br />
              Accredited Academic Registry
            </p>
          </div>
        </div>

        <div style={{
          borderTop: '1px solid var(--slate-100)',
          paddingTop: '1.5rem',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          fontSize: '0.75rem',
          color: 'var(--slate-400)'
        }}>
          <span>© {new Date().getFullYear()} Smart Institute of Technology. All Rights Reserved.</span>
          <span>Final Year Engineering Capstone Project • React + Django REST + SQLite</span>
        </div>
      </div>
    </footer>
  );
}
