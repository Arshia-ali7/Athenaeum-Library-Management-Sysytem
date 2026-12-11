import { standaloneStore } from './standaloneStore';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');
const TOKEN_KEY = 'athenaeum_auth_token';
const USER_KEY = 'athenaeum_auth_user';
const MODE_KEY = 'athenaeum_backend_mode'; // 'auto' | 'java' | 'standalone'

let resolvedBackend = 'checking'; // 'java' | 'standalone' | 'checking'

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setAuthSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getPreferredMode() {
  return localStorage.getItem(MODE_KEY) || 'auto';
}

export function setPreferredMode(mode) {
  localStorage.setItem(MODE_KEY, mode);
}

export async function detectBackend() {
  const pref = getPreferredMode();
  if (pref === 'standalone') {
    resolvedBackend = 'standalone';
    return resolvedBackend;
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1800);
    const res = await fetch(`${API_BASE}/health`, { signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      if (data?.status === 'UP') {
        resolvedBackend = 'java';
        return resolvedBackend;
      }
    }
  } catch {
    // Java backend not reachable (e.g. standalone Vercel deployment)
  }
  resolvedBackend = pref === 'java' ? 'java' : 'standalone';
  return resolvedBackend;
}

export function getResolvedBackend() {
  return resolvedBackend;
}

async function httpRequest(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token && !token.startsWith('standalone:')) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 204) {
    return null;
  }

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!res.ok) {
    throw new Error(data?.error || data?.message || `Request failed (${res.status})`);
  }
  return data;
}

async function isJavaActive() {
  if (resolvedBackend === 'checking') {
    await detectBackend();
  }
  return resolvedBackend === 'java';
}

export const libraryApi = {
  async login(payload) {
    if (await isJavaActive()) {
      return httpRequest('/auth/login', { method: 'POST', body: JSON.stringify(payload) });
    }
    return standaloneStore.login(payload);
  },

  async register(payload) {
    if (await isJavaActive()) {
      return httpRequest('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
    }
    return standaloneStore.register(payload);
  },

  async me() {
    if (await isJavaActive()) {
      return httpRequest('/auth/me');
    }
    const stored = getStoredUser();
    if (!stored) throw new Error('Not signed in.');
    return standaloneStore.me(stored.id);
  },

  async updateProfile(payload) {
    if (await isJavaActive()) {
      return httpRequest('/auth/profile', { method: 'PUT', body: JSON.stringify(payload) });
    }
    const stored = getStoredUser();
    return standaloneStore.updateProfile(stored.id, payload);
  },

  async listBooks({ q = '', category = '', availableOnly = false } = {}) {
    if (await isJavaActive()) {
      const params = new URLSearchParams();
      if (q) params.set('q', q);
      if (category) params.set('category', category);
      if (availableOnly) params.set('availableOnly', 'true');
      const qs = params.toString();
      return httpRequest(`/books${qs ? `?${qs}` : ''}`);
    }
    return standaloneStore.listBooks({ q, category, availableOnly });
  },

  async listCategories() {
    if (await isJavaActive()) {
      return httpRequest('/books/categories');
    }
    return standaloneStore.listCategories();
  },

  async createBook(payload) {
    if (await isJavaActive()) {
      return httpRequest('/books', { method: 'POST', body: JSON.stringify(payload) });
    }
    return standaloneStore.createBook(payload);
  },

  async updateBook(id, payload) {
    if (await isJavaActive()) {
      return httpRequest(`/books/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
    }
    return standaloneStore.updateBook(id, payload);
  },

  async deleteBook(id) {
    if (await isJavaActive()) {
      return httpRequest(`/books/${id}`, { method: 'DELETE' });
    }
    return standaloneStore.deleteBook(id);
  },

  async listAccounts(role = '') {
    if (await isJavaActive()) {
      const qs = role ? `?role=${encodeURIComponent(role)}` : '';
      return httpRequest(`/accounts${qs}`);
    }
    const stored = getStoredUser();
    return standaloneStore.listAccounts(role, stored?.role);
  },

  async createAccount(payload) {
    if (await isJavaActive()) {
      return httpRequest('/accounts', { method: 'POST', body: JSON.stringify(payload) });
    }
    return standaloneStore.createAccount(payload);
  },

  async updateAccount(id, payload) {
    if (await isJavaActive()) {
      return httpRequest(`/accounts/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
    }
    const stored = getStoredUser();
    return standaloneStore.updateAccount(id, payload, stored?.id);
  },

  async deleteAccount(id) {
    if (await isJavaActive()) {
      return httpRequest(`/accounts/${id}`, { method: 'DELETE' });
    }
    const stored = getStoredUser();
    return standaloneStore.deleteAccount(id, stored?.id);
  },

  async listBorrows(filter = 'ALL') {
    if (await isJavaActive()) {
      return httpRequest(`/borrows?filter=${encodeURIComponent(filter)}`);
    }
    return standaloneStore.listBorrows(filter);
  },

  async listMyBorrows() {
    if (await isJavaActive()) {
      return httpRequest('/borrows/my');
    }
    const stored = getStoredUser();
    return standaloneStore.listMyBorrows(stored.id);
  },

  async borrowOrIssue(payload) {
    if (await isJavaActive()) {
      return httpRequest('/borrows', { method: 'POST', body: JSON.stringify(payload) });
    }
    const stored = getStoredUser();
    return standaloneStore.borrowOrIssue(payload, stored);
  },

  async approveRequest(id, loanDays = 14) {
    if (await isJavaActive()) {
      return httpRequest(`/borrows/${id}/approve?loanDays=${loanDays}`, { method: 'POST' });
    }
    const stored = getStoredUser();
    return standaloneStore.approveRequest(id, stored, loanDays);
  },

  async rejectRequest(id, notes = '') {
    if (await isJavaActive()) {
      return httpRequest(`/borrows/${id}/reject`, {
        method: 'POST',
        body: JSON.stringify({ notes }),
      });
    }
    const stored = getStoredUser();
    return standaloneStore.rejectRequest(id, stored, notes);
  },

  async returnBook(id, notes = '') {
    if (await isJavaActive()) {
      return httpRequest(`/borrows/${id}/return`, {
        method: 'POST',
        body: JSON.stringify({ notes }),
      });
    }
    const stored = getStoredUser();
    return standaloneStore.returnBook(id, stored, notes);
  },

  async getSummaryReport() {
    if (await isJavaActive()) {
      return httpRequest('/reports/summary');
    }
    return standaloneStore.getSummaryReport();
  },
};
