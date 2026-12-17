import axios from 'axios';

export const TOKEN_KEY = 'apptrack_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
});

// AuthContext registers a handler so an expired token logs the user out everywhere.
let unauthorizedHandler = null;
export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
};

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    // A 401 from login/register means wrong credentials, not an expired session.
    const isAuthAttempt = url.startsWith('/auth/login') || url.startsWith('/auth/register');
    if (error.response?.status === 401 && !isAuthAttempt && unauthorizedHandler) {
      unauthorizedHandler();
    }
    return Promise.reject(error);
  }
);

/** Turns any request error into one readable sentence for the user. */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const apiError = error?.response?.data?.error;
  if (apiError) {
    if (apiError.details?.length) return apiError.details.map((d) => d.message).join('. ');
    return apiError.message || fallback;
  }
  if (error?.code === 'ECONNABORTED') return 'The request timed out. Please try again.';
  if (error?.request && !error?.response) return 'Cannot reach the server. Is the API running?';
  return fallback;
}

/** Field-level validation errors from the API: [{ field, message }]. */
export function getFieldErrors(error) {
  return error?.response?.data?.error?.details || [];
}

export default api;
