import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  Search,
  Filter,
  Eye,
  Edit3,
  Trash2,
  Download,
  QrCode,
  ShieldCheck,
  AlertTriangle,
  Award,
  BookOpen,
  Calendar,
  RefreshCw,
  ExternalLink,
  Users,
  CheckCircle2,
  XCircle,
  Copy,
  Check
} from 'lucide-react';
import api from '../services/api';
import CertificateViewModal from '../components/CertificateViewModal';
import CertificateFormModal from '../components/CertificateFormModal';

export default function DashboardPage({ onNavigateVerify }) {
  const [certificates, setCertificates] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState(''); // '' | 'ACTIVE' | 'REVOKED'

  // Modals state
  const [viewModalCert, setViewModalCert] = useState(null);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingCert, setEditingCert] = useState(null);
  const [deleteConfirmCert, setDeleteConfirmCert] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Copy feedback state
  const [copiedId, setCopiedId] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [certList, statsData] = await Promise.all([
        api.getCertificates(searchQuery, statusFilter),
        api.getDashboardStats().catch(() => null),
      ]);
      setCertificates(certList);
      if (statsData) setStats(statsData);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  // Handle search with debounce
  useEffect(() => {
    const handler = setTimeout(() => {
      loadData();
    }, 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const handleCopyId = (certId) => {
    navigator.clipboard.writeText(certId);
    setCopiedId(certId);
    setTimeout(() => setCopiedId(''), 2000);
  };

  const handleDelete = async () => {
    if (!deleteConfirmCert) return;
    setDeleting(true);
    try {
      await api.deleteCertificate(deleteConfirmCert.id);
      setDeleteConfirmCert(null);
      loadData();
    } catch (err) {
      console.error('Delete error:', err);
      alert(err.message || 'Failed to delete certificate.');
    } finally {
      setDeleting(false);
    }
  };

  const handleDownloadQr = (cert) => {
    const downloadUrl = api.getQrDownloadUrl(cert.certificate_id || cert.id);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `QR_${cert.certificate_id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleOpenEdit = (cert) => {
    setEditingCert(cert);
    setFormModalOpen(true);
  };

  const handleOpenCreate = () => {
    setEditingCert(null);
    setFormModalOpen(true);
  };

  const handleFormSaved = () => {
    loadData();
  };

  return (
    <div style={{ flex: 1, padding: '2rem 0 4rem' }}>
      <div className="container">
        {/* Dashboard Title & Actions Header */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          marginBottom: '2rem'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--slate-900)' }}>
                Academic Registry Dashboard
              </h1>
              <span className="badge badge-primary">Admin Control</span>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--slate-500)', marginTop: '0.2rem' }}>
              Manage student credentials, issue authentic certificates, and monitor QR verifications
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              onClick={() => onNavigateVerify()}
              className="btn btn-secondary btn-sm"
              title="Open public verification page"
            >
              <ExternalLink size={15} />
              Public Verification
            </button>
            <button
              onClick={handleOpenCreate}
              className="btn btn-primary"
              style={{ boxShadow: 'var(--shadow-glow)' }}
            >
              <Plus size={18} />
              Issue New Certificate
            </button>
          </div>
        </div>

        {/* Top Metric Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1.25rem',
          marginBottom: '2rem'
        }}>
          {/* Total Certificates */}
          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--slate-500)' }}>
                Total Issued
              </span>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                backgroundColor: 'var(--primary-100)',
                color: 'var(--primary-600)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Award size={18} />
              </div>
            </div>
            <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--slate-900)' }}>
              {stats?.total_certificates ?? certificates.length}
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--slate-400)' }}>
              Registered in institution database
            </span>
          </div>

          {/* Active / Genuine */}
          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--slate-500)' }}>
                Active & Genuine
              </span>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                backgroundColor: 'var(--emerald-100)',
                color: 'var(--emerald-600)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <ShieldCheck size={18} />
              </div>
            </div>
            <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--emerald-600)' }}>
              {stats?.active_certificates ?? certificates.filter((c) => c.status === 'ACTIVE').length}
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--emerald-600)', fontWeight: 500 }}>
              Scannable & Valid
            </span>
          </div>

          {/* Revoked */}
          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--slate-500)' }}>
                Revoked / Cancelled
              </span>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                backgroundColor: 'var(--rose-100)',
                color: 'var(--rose-600)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <XCircle size={18} />
              </div>
            </div>
            <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--rose-600)' }}>
              {stats?.revoked_certificates ?? certificates.filter((c) => c.status === 'REVOKED').length}
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--rose-600)', fontWeight: 500 }}>
              Flagged Invalid
            </span>
          </div>

          {/* Distinct Programs */}
          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--slate-500)' }}>
                Academic Programs
              </span>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                backgroundColor: 'var(--slate-100)',
                color: 'var(--slate-700)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <BookOpen size={18} />
              </div>
            </div>
            <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--slate-900)' }}>
              {stats?.total_courses ?? new Set(certificates.map((c) => c.course_name)).size}
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--slate-400)' }}>
              Departments & Majors
            </span>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="card" style={{
          padding: '1rem 1.25rem',
          marginBottom: '1.5rem',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem'
        }}>
          {/* Live Search Input */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: 'var(--slate-50)',
            border: '1px solid var(--slate-200)',
            borderRadius: 'var(--radius-md)',
            padding: '0.35rem 0.75rem',
            flex: '1 1 280px',
            maxWidth: '440px'
          }}>
            <Search size={16} color="var(--slate-400)" />
            <input
              type="text"
              placeholder="Search by student name, certificate ID, course..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                border: 'none',
                background: 'none',
                outline: 'none',
                paddingLeft: '0.5rem',
                fontSize: '0.875rem',
                width: '100%',
                color: 'var(--slate-800)'
              }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--slate-400)',
                  cursor: 'pointer',
                  fontSize: '0.75rem'
                }}
              >
                Clear
              </button>
            )}
          </div>

          {/* Status Tabs */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--slate-500)' }}>
              Status:
            </span>
            <button
              onClick={() => setStatusFilter('')}
              className={`btn btn-sm ${statusFilter === '' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ borderRadius: 'var(--radius-full)' }}
            >
              All ({certificates.length})
            </button>
            <button
              onClick={() => setStatusFilter('ACTIVE')}
              className={`btn btn-sm ${statusFilter === 'ACTIVE' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ borderRadius: 'var(--radius-full)' }}
            >
              Active
            </button>
            <button
              onClick={() => setStatusFilter('REVOKED')}
              className={`btn btn-sm ${statusFilter === 'REVOKED' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ borderRadius: 'var(--radius-full)' }}
            >
              Revoked
            </button>
            <button
              onClick={loadData}
              className="btn btn-secondary btn-sm"
              title="Refresh certificate list"
            >
              <RefreshCw size={14} />
            </button>
          </div>
        </div>

        {/* Certificate Table */}
        <div className="card" style={{ overflow: 'hidden' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                border: '3px solid var(--primary-200)',
                borderTopColor: 'var(--primary-600)',
                margin: '0 auto 1rem',
                animation: 'spin 1s linear infinite'
              }} />
              <p style={{ fontSize: '0.875rem', color: 'var(--slate-500)' }}>Loading registry records...</p>
            </div>
          ) : certificates.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
              <div style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                backgroundColor: 'var(--slate-100)',
                color: 'var(--slate-400)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1rem'
              }}>
                <Award size={26} />
              </div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--slate-800)' }}>
                No Certificates Found
              </h3>
              <p style={{ fontSize: '0.8125rem', color: 'var(--slate-500)', marginTop: '0.25rem', maxWidth: '360px', margin: '0.25rem auto 1.5rem' }}>
                {searchQuery
                  ? `No certificates matched the search term "${searchQuery}".`
                  : 'Start by issuing the first student certificate with automatic QR generation.'
                }
              </p>
              <button onClick={handleOpenCreate} className="btn btn-primary btn-sm">
                <Plus size={15} /> Issue New Certificate
              </button>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="cert-table">
                <thead>
                  <tr>
                    <th>Certificate ID</th>
                    <th>Student Details</th>
                    <th>Course & Institution</th>
                    <th>Issue Date</th>
                    <th>Status</th>
                    <th>QR Code</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {certificates.map((cert) => (
                    <tr key={cert.id}>
                      {/* ID with Copy button */}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <span style={{
                            fontFamily: 'monospace',
                            fontWeight: 700,
                            color: 'var(--primary-700)',
                            backgroundColor: 'var(--primary-50)',
                            padding: '0.2rem 0.5rem',
                            borderRadius: '4px',
                            border: '1px solid var(--primary-200)',
                            fontSize: '0.8125rem'
                          }}>
                            {cert.certificate_id}
                          </span>
                          <button
                            onClick={() => handleCopyId(cert.certificate_id)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: copiedId === cert.certificate_id ? 'var(--emerald-600)' : 'var(--slate-400)',
                              cursor: 'pointer',
                              padding: '2px'
                            }}
                            title="Copy ID to clipboard"
                          >
                            {copiedId === cert.certificate_id ? <Check size={14} /> : <Copy size={14} />}
                          </button>
                        </div>
                      </td>

                      {/* Student info */}
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--slate-900)' }}>
                          {cert.student_name}
                        </div>
                        {cert.student_id && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--slate-500)', fontFamily: 'monospace' }}>
                            Roll: {cert.student_id}
                          </div>
                        )}
                        {cert.student_email && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--slate-400)' }}>
                            {cert.student_email}
                          </div>
                        )}
                      </td>

                      {/* Course */}
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--slate-800)', maxWidth: '240px' }}>
                          {cert.course_name}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--slate-500)' }}>
                          {cert.institution_name}
                        </div>
                      </td>

                      {/* Date & Grade */}
                      <td>
                        <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--slate-800)' }}>
                          {cert.issue_date}
                        </div>
                        {cert.grade && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--primary-600)', fontWeight: 500 }}>
                            {cert.grade}
                          </div>
                        )}
                      </td>

                      {/* Status */}
                      <td>
                        {cert.status === 'ACTIVE' ? (
                          <span className="badge badge-verified">
                            <CheckCircle2 size={12} /> Active
                          </span>
                        ) : (
                          <span className="badge badge-invalid">
                            <XCircle size={12} /> Revoked
                          </span>
                        )}
                      </td>

                      {/* QR Thumbnail */}
                      <td>
                        <div
                          onClick={() => handleDownloadQr(cert)}
                          style={{
                            width: '42px',
                            height: '42px',
                            cursor: 'pointer',
                            borderRadius: '4px',
                            border: '1px solid var(--slate-200)',
                            padding: '2px',
                            backgroundColor: '#ffffff',
                            position: 'relative'
                          }}
                          title="Click to download QR code"
                        >
                          {cert.qr_code_url ? (
                            <img
                              src={cert.qr_code_url}
                              alt="QR thumbnail"
                              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                            />
                          ) : (
                            <div style={{
                              width: '100%',
                              height: '100%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              backgroundColor: 'var(--slate-100)'
                            }}>
                              <QrCode size={18} color="var(--slate-400)" />
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Action buttons */}
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.35rem' }}>
                          <button
                            onClick={() => setViewModalCert(cert)}
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '0.35rem 0.5rem' }}
                            title="View Full Certificate"
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            onClick={() => handleDownloadQr(cert)}
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '0.35rem 0.5rem' }}
                            title="Download QR Code PNG"
                          >
                            <Download size={15} />
                          </button>
                          <button
                            onClick={() => handleOpenEdit(cert)}
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '0.35rem 0.5rem' }}
                            title="Edit Certificate"
                          >
                            <Edit3 size={15} />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmCert(cert)}
                            className="btn btn-danger btn-sm"
                            style={{ padding: '0.35rem 0.5rem' }}
                            title="Delete Certificate"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* View Certificate Modal */}
      <CertificateViewModal
        isOpen={!!viewModalCert}
        certificate={viewModalCert}
        onClose={() => setViewModalCert(null)}
      />

      {/* Add / Edit Form Modal */}
      <CertificateFormModal
        isOpen={formModalOpen}
        initialCertificate={editingCert}
        onClose={() => setFormModalOpen(false)}
        onSaved={handleFormSaved}
      />

      {/* Delete Confirmation Modal */}
      {deleteConfirmCert && (
        <div className="modal-overlay" onClick={() => setDeleteConfirmCert(null)}>
          <div
            className="modal-content"
            style={{ maxWidth: '420px', padding: '1.75rem', textAlign: 'center' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundColor: 'var(--rose-100)',
              color: 'var(--rose-600)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1rem'
            }}>
              <AlertTriangle size={28} />
            </div>

            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--slate-900)', marginBottom: '0.5rem' }}>
              Confirm Deletion
            </h3>

            <p style={{ fontSize: '0.875rem', color: 'var(--slate-600)', marginBottom: '1.5rem', lineHeight: 1.5 }}>
              Are you sure you want to permanently delete certificate{' '}
              <strong style={{ fontFamily: 'monospace', color: 'var(--rose-600)' }}>
                {deleteConfirmCert.certificate_id}
              </strong>{' '}
              issued to <strong>{deleteConfirmCert.student_name}</strong>? This action cannot be undone.
            </p>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem' }}>
              <button
                onClick={() => setDeleteConfirmCert(null)}
                className="btn btn-secondary"
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="btn btn-danger"
                style={{ backgroundColor: 'var(--rose-600)', color: '#ffffff' }}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete Certificate'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
