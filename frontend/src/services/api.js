/**
 * API Service for Smart Certificate Verification System
 * Centralized fetch handler supporting auth tokens and CORS
 */

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

function getAuthHeader() {
  const token = localStorage.getItem('smartcert_token');
  return token ? { Authorization: `Token ${token}` } : {};
}

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...getAuthHeader(),
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(url, config);

    // If 401 Unauthorized, remove stale token
    if (response.status === 401) {
      localStorage.removeItem('smartcert_token');
      localStorage.removeItem('smartcert_user');
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      let errorMsg = data.message || data.detail;
      if (!errorMsg && typeof data === 'object' && data !== null) {
        const firstKey = Object.keys(data)[0];
        if (firstKey) {
          const val = data[firstKey];
          const cleanKey = firstKey.replace(/_/g, ' ');
          if (Array.isArray(val) && val.length > 0) {
            errorMsg = `${cleanKey}: ${val[0]}`;
          } else if (typeof val === 'string') {
            errorMsg = `${cleanKey}: ${val}`;
          }
        }
      }

      const error = new Error(errorMsg || 'API request failed');
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (error) {
    throw error;
  }
}

export const api = {
  // Public verification endpoint (no auth required)
  async verifyCertificate(certificateId) {
    const cleanId = encodeURIComponent(certificateId.trim());
    return request(`/api/verify/${cleanId}/`);
  },

  // Auth endpoints
  async login(username, password) {
    return request('/api/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  },

  async logout() {
    try {
      await request('/api/auth/logout/', { method: 'POST' });
    } finally {
      localStorage.removeItem('smartcert_token');
      localStorage.removeItem('smartcert_user');
    }
  },

  async getCurrentUser() {
    return request('/api/auth/user/');
  },

  // Admin Dashboard & Certificates
  async getDashboardStats() {
    return request('/api/stats/');
  },

  async getCertificates(search = '', status = '') {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (status) params.append('status', status);
    const queryString = params.toString() ? `?${params.toString()}` : '';
    return request(`/api/certificates/${queryString}`);
  },

  async getCertificate(id) {
    return request(`/api/certificates/${id}/`);
  },

  async createCertificate(certificateData) {
    return request('/api/certificates/', {
      method: 'POST',
      body: JSON.stringify(certificateData),
    });
  },

  async updateCertificate(id, certificateData) {
    return request(`/api/certificates/${id}/`, {
      method: 'PUT',
      body: JSON.stringify(certificateData),
    });
  },

  async deleteCertificate(id) {
    return request(`/api/certificates/${id}/`, {
      method: 'DELETE',
    });
  },

  async regenerateQrCode(id, baseUrl) {
    return request(`/api/certificates/${id}/regenerate-qr/`, {
      method: 'POST',
      body: JSON.stringify({ base_url: baseUrl }),
    });
  },

  getQrDownloadUrl(id) {
    return `${API_BASE}/api/certificates/${id}/download-qr/`;
  },
};

export default api;
