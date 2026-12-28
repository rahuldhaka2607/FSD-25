import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'campusplus_token';

export function getStoredToken() {
  if (typeof window === 'undefined') return null;
  return (
    window.localStorage?.getItem(TOKEN_KEY) ||
    window.sessionStorage?.getItem(TOKEN_KEY) ||
    null
  );
}

export function setStoredToken(token, rememberMe = true) {
  if (typeof window === 'undefined') return;
  window.localStorage?.removeItem(TOKEN_KEY);
  window.sessionStorage?.removeItem(TOKEN_KEY);
  if (!token) return;
  if (rememberMe) {
    window.localStorage?.setItem(TOKEN_KEY, token);
  } else {
    window.sessionStorage?.setItem(TOKEN_KEY, token);
  }
}

export function clearStoredToken() {
  if (typeof window === 'undefined') return;
  window.localStorage?.removeItem(TOKEN_KEY);
  window.sessionStorage?.removeItem(TOKEN_KEY);
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 45000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const reqUrl = error?.config?.url || '';
    const isAuthAttempt =
      reqUrl.includes('/auth/login') ||
      reqUrl.includes('/auth/demo') ||
      reqUrl.includes('/auth/logout');
    if (error?.response?.status === 401 && !isAuthAttempt && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('campusplus:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export function resolveFileUrl(fileUrl) {
  if (!fileUrl) return '';
  if (fileUrl.startsWith('http://') || fileUrl.startsWith('https://')) return fileUrl;
  const base = API_BASE_URL.endsWith('/api') ? API_BASE_URL.slice(0, -4) : API_BASE_URL;
  return `${base}${fileUrl.startsWith('/') ? '' : '/'}${fileUrl}`;
}
