import axios, { AxiosError } from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE || '/api/v1';

export const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor - attach auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ss_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor - handle 401 with token refresh
let isRefreshing = false;
let refreshSubscribers: ((token: string | null) => void)[] = [];

const onRefreshed = (token: string | null) => {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
};

const addRefreshSubscriber = (cb: (token: string | null) => void) => {
  refreshSubscribers.push(cb);
};

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && originalRequest) {
      const refreshToken = localStorage.getItem('ss_refreshToken');
      const isRefreshEndpoint = String(originalRequest.url).endsWith('/refresh');

      // Don't retry the refresh endpoint itself
      if (isRefreshEndpoint) {
        localStorage.removeItem('ss_token');
        localStorage.removeItem('ss_refreshToken');
        localStorage.removeItem('ss_user');
        return Promise.reject(error);
      }

      // If we already tried refreshing and failed, log out
      if (isRefreshing) {
        return new Promise((resolve) => {
          addRefreshSubscriber((token) => {
            if (token) {
              originalRequest.headers!.Authorization = `Bearer ${token}`;
              resolve(axios(originalRequest));
            } else {
              localStorage.removeItem('ss_token');
              localStorage.removeItem('ss_refreshToken');
              localStorage.removeItem('ss_user');
              window.location.href = '/login';
              resolve(Promise.reject(error));
            }
          });
        });
      }

      if (refreshToken) {
        isRefreshing = true;
        try {
          const res = await axios.post(`${API_BASE}/auth/refresh`, { refreshToken });
          const newAccessToken = res.data.accessToken;
          localStorage.setItem('ss_token', newAccessToken);
          isRefreshing = false;
          onRefreshed(newAccessToken);
          originalRequest.headers!.Authorization = `Bearer ${newAccessToken}`;
          return axios(originalRequest);
        } catch {
          isRefreshing = false;
          onRefreshed(null);
          localStorage.removeItem('ss_token');
          localStorage.removeItem('ss_refreshToken');
          localStorage.removeItem('ss_user');
          window.location.href = '/login';
          return Promise.reject(error);
        }
      } else {
        localStorage.removeItem('ss_token');
        localStorage.removeItem('ss_refreshToken');
        localStorage.removeItem('ss_user');
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

export default api;
