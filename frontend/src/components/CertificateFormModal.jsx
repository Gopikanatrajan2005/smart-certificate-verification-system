import React, { useState, useEffect } from 'react';
import { X, Save, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';
import api from '../services/api';

function getTodayDateString() {
  const today = new Date();
  return today.toISOString().split('T')[0];
}

export default function CertificateFormModal({ isOpen, onClose, onSaved, initialCertificate }) {
  const isEditing = !!initialCertificate;

  const [formData, setFormData] = useState({
    certificate_id: '',
    student_name: '',
    student_email: '',
    student_id: '',
    course_name: '',
    institution_name: 'Smart Institute of Technology',
    issue_date: getTodayDateString(),
    expiry_date: '',
    grade: 'First Class with Distinction',
    description: 'For successfully completing the prescribed course curriculum and fulfilling all institutional academic requirements.',
    status: 'ACTIVE',
    base_url: '',
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [generalError, setGeneralError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (initialCertificate) {
      setFormData({
        certificate_id: initialCertificate.certificate_id || '',
        student_name: initialCertificate.student_name || '',
        student_email: initialCertificate.student_email || '',
        student_id: initialCertificate.student_id || '',
        course_name: initialCertificate.course_name || '',
        institution_name: initialCertificate.institution_name || 'Smart Institute of Technology',
        issue_date: initialCertificate.issue_date || getTodayDateString(),
        expiry_date: initialCertificate.expiry_date || '',
        grade: initialCertificate.grade || 'First Class with Distinction',
        description: initialCertificate.description || '',
        status: initialCertificate.status || 'ACTIVE',
        base_url: '',
      });
    } else {
      setFormData({
        certificate_id: '',
        student_name: '',
        student_email: '',
        student_id: '',
        course_name: '',
        institution_name: 'Smart Institute of Technology',
        issue_date: getTodayDateString(),
        expiry_date: '',
        grade: 'First Class with Distinction',
        description: 'For successfully completing the prescribed course curriculum and fulfilling all institutional academic requirements.',
        status: 'ACTIVE',
        base_url: '',
      });
    }
    setErrors({});
    setGeneralError('');
    setSuccessMessage('');
  }, [initialCertificate, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleGenerateId = () => {
    const year = new Date().getFullYear();
    const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setFormData((prev) => ({ ...prev, certificate_id: `CERT-${year}-${code}` }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.student_name.trim()) {
      newErrors.student_name = 'Student name is required.';
    }
    if (!formData.course_name.trim()) {
      newErrors.course_name = 'Course / Program name is required.';
    }
    if (!formData.institution_name.trim()) {
      newErrors.institution_name = 'Institution name is required.';
    }
    if (!formData.issue_date) {
      newErrors.issue_date = 'Issue date is required.';
    }
    return newErrors;
  };

  const renderFieldError = (field) => {
    const err = errors[field];
    if (!err) return null;
    const msg = Array.isArray(err) ? err[0] : err;
    return <span className="form-error">{msg}</span>;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formValidationErrors = validate();
    if (Object.keys(formValidationErrors).length > 0) {
      setErrors(formValidationErrors);
      setGeneralError('Please fill in all required fields marked with an asterisk (*).');
      return;
    }

    setSubmitting(true);
    setGeneralError('');
    setSuccessMessage('');

    try {
      // Clean payload
      const payload = { ...formData };
      if (!payload.certificate_id.trim()) {
        delete payload.certificate_id; // Backend will auto-generate
      } else {
        payload.certificate_id = payload.certificate_id.trim().toUpperCase();
      }
      if (!payload.expiry_date) {
        payload.expiry_date = null;
      }
      if (!payload.base_url) {
        delete payload.base_url;
      }

      let savedCert;
      if (isEditing) {
        savedCert = await api.updateCertificate(initialCertificate.id, payload);
        setSuccessMessage(`Certificate ${savedCert.certificate_id || ''} updated successfully!`);
      } else {
        savedCert = await api.createCertificate(payload);
        setSuccessMessage(`Certificate ${savedCert.certificate_id || ''} issued successfully with unique QR code!`);
      }

      // Brief pause to allow the user to see the success message banner
      setTimeout(() => {
        onSaved(savedCert);
        onClose();
      }, 750);
    } catch (err) {
      console.error('Error saving certificate:', err);
      if (err.data && typeof err.data === 'object' && !Array.isArray(err.data)) {
        const fieldErrors = { ...err.data };
        let topLevelMessage = '';

        if (err.data.detail) {
          topLevelMessage = err.data.detail;
          delete fieldErrors.detail;
        } else if (err.data.non_field_errors) {
          const nfe = err.data.non_field_errors;
          topLevelMessage = Array.isArray(nfe) ? nfe[0] : nfe;
          delete fieldErrors.non_field_errors;
        } else {
          const firstKey = Object.keys(fieldErrors)[0];
          if (firstKey) {
            const val = fieldErrors[firstKey];
            const cleanKey = firstKey.replace(/_/g, ' ');
            const msg = Array.isArray(val) ? val[0] : val;
            topLevelMessage = `Please review: ${cleanKey} - ${msg}`;
          }
        }

        setErrors(fieldErrors);
        setGeneralError(topLevelMessage || err.message || 'Validation error. Please review the highlighted fields.');
      } else {
        setGeneralError(err.message || 'An error occurred while saving the certificate.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        style={{ maxWidth: '680px' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{
          padding: '1.25rem 1.5rem',
          borderBottom: '1px solid var(--slate-200)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#ffffff'
        }}>
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>
              {isEditing ? 'Edit Certificate' : 'Issue New Student Certificate'}
            </h2>
            <p style={{ fontSize: '0.75rem', color: 'var(--slate-500)' }}>
              {isEditing
                ? `Updating Certificate ID: ${initialCertificate.certificate_id}`
                : 'Generates automatic Certificate ID and verification QR code'
              }
            </p>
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} style={{ padding: '1.5rem' }}>
          {/* Success Banner */}
          {successMessage && (
            <div style={{
              marginBottom: '1.25rem',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--emerald-50)',
              border: '1px solid var(--emerald-200)',
              color: 'var(--emerald-700)',
              fontSize: '0.8125rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontWeight: 600
            }}>
              <CheckCircle2 size={16} />
              {successMessage}
            </div>
          )}

          {/* General Error Banner */}
          {generalError && (
            <div style={{
              marginBottom: '1.25rem',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--rose-50)',
              border: '1px solid var(--rose-200)',
              color: 'var(--rose-700)',
              fontSize: '0.8125rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <AlertCircle size={16} style={{ flexShrink: 0 }} />
              <span>{generalError}</span>
            </div>
          )}

          {/* Certificate ID Row */}
          <div className="form-group">
            <div className="form-label">
              <span>Certificate ID</span>
              <button
                type="button"
                onClick={handleGenerateId}
                className="btn btn-outline-primary btn-sm"
                style={{ padding: '0.2rem 0.6rem', fontSize: '0.75rem' }}
              >
                <Sparkles size={13} />
                Generate Unique ID
              </button>
            </div>
            <input
              type="text"
              name="certificate_id"
              className="form-control"
              placeholder="Leave blank to auto-generate (e.g. CERT-2026-X8K9P2)"
              value={formData.certificate_id}
              onChange={handleChange}
              style={{
                fontFamily: 'monospace',
                fontWeight: 600,
                border: errors.certificate_id ? '1px solid var(--rose-400)' : undefined
              }}
            />
            {renderFieldError('certificate_id')}
          </div>

          {/* Student Info Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Student Full Name *</label>
              <input
                type="text"
                name="student_name"
                className="form-control"
                placeholder="e.g. Aarav Sharma"
                value={formData.student_name}
                onChange={handleChange}
                style={{ border: errors.student_name ? '1px solid var(--rose-400)' : undefined }}
                required
              />
              {renderFieldError('student_name')}
            </div>

            <div className="form-group">
              <label className="form-label">Roll Number / Student ID</label>
              <input
                type="text"
                name="student_id"
                className="form-control"
                placeholder="e.g. CS2022014"
                value={formData.student_id}
                onChange={handleChange}
                style={{ border: errors.student_id ? '1px solid var(--rose-400)' : undefined }}
              />
              {renderFieldError('student_id')}
            </div>
          </div>

          {/* Email & Institution */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Student Email Address</label>
              <input
                type="email"
                name="student_email"
                className="form-control"
                placeholder="e.g. student@college.edu"
                value={formData.student_email}
                onChange={handleChange}
                style={{ border: errors.student_email ? '1px solid var(--rose-400)' : undefined }}
              />
              {renderFieldError('student_email')}
            </div>

            <div className="form-group">
              <label className="form-label">Issuing Institution *</label>
              <input
                type="text"
                name="institution_name"
                className="form-control"
                placeholder="e.g. Smart Institute of Technology"
                value={formData.institution_name}
                onChange={handleChange}
                style={{ border: errors.institution_name ? '1px solid var(--rose-400)' : undefined }}
                required
              />
              {renderFieldError('institution_name')}
            </div>
          </div>

          {/* Course Name & Grade */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Course / Degree Program *</label>
              <input
                type="text"
                name="course_name"
                className="form-control"
                placeholder="e.g. B.Tech in Computer Science and Engineering"
                value={formData.course_name}
                onChange={handleChange}
                style={{ border: errors.course_name ? '1px solid var(--rose-400)' : undefined }}
                required
              />
              {renderFieldError('course_name')}
            </div>

            <div className="form-group">
              <label className="form-label">Grade / Performance</label>
              <input
                type="text"
                name="grade"
                className="form-control"
                placeholder="e.g. Distinction (CGPA: 9.42)"
                value={formData.grade}
                onChange={handleChange}
                style={{ border: errors.grade ? '1px solid var(--rose-400)' : undefined }}
              />
              {renderFieldError('grade')}
            </div>
          </div>

          {/* Issue Date & Status */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Issue Date *</label>
              <input
                type="date"
                name="issue_date"
                className="form-control"
                value={formData.issue_date}
                onChange={handleChange}
                style={{ border: errors.issue_date ? '1px solid var(--rose-400)' : undefined }}
                required
              />
              {renderFieldError('issue_date')}
            </div>

            <div className="form-group">
              <label className="form-label">Expiry Date (Optional)</label>
              <input
                type="date"
                name="expiry_date"
                className="form-control"
                value={formData.expiry_date}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Status *</label>
              <select
                name="status"
                className="form-control"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="ACTIVE">ACTIVE (Valid)</option>
                <option value="REVOKED">REVOKED (Invalid)</option>
              </select>
            </div>
          </div>

          {/* Award Description */}
          <div className="form-group">
            <label className="form-label">Citation / Description Remarks</label>
            <textarea
              name="description"
              rows={2}
              className="form-control"
              placeholder="e.g. Awarded for academic excellence and completion of capstone research."
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          {/* Custom QR Base URL (Advanced / Wi-Fi testing) */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Dynamic QR Code Verification Host (Optional)</span>
            </label>
            <input
              type="text"
              name="base_url"
              className="form-control"
              placeholder="Leave blank for auto-detected host"
              value={formData.base_url}
              onChange={handleChange}
              style={{ fontSize: '0.8125rem' }}
            />
            <span style={{ fontSize: '0.6875rem', color: 'var(--slate-500)', marginTop: '0.2rem' }}>
              Embedded in QR code. If blank, auto-detects request origin so QR scans resolve properly.
            </span>
          </div>

          {/* Submit Buttons */}
          <div style={{
            marginTop: '1.5rem',
            paddingTop: '1rem',
            borderTop: '1px solid var(--slate-100)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '0.75rem'
          }}>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              <Save size={16} />
              {submitting ? 'Saving...' : (isEditing ? 'Save Changes' : 'Issue Certificate & Generate QR')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
