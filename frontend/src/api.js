
import axios from 'axios';

const BASE_URL = 'http://127.0.0.1:8000/api/';

const api = axios.create({
  baseURL: BASE_URL
});

let accessToken = null;
let refreshToken = null;
let refreshPromise = null;
let logoutHandler = null;
let sessionVersion = 0;

export function setTokens(access, refresh) {
  sessionVersion += 1;
  accessToken = access;
  refreshToken = refresh;
  refreshPromise = null;
}

export function clearTokens() {
  sessionVersion += 1;
  accessToken = null;
  refreshToken = null;
  refreshPromise = null;
}

export function setLogoutHandler(handler) {
  logoutHandler = handler;
}


// Automatically attach the latest access token

api.interceptors.request.use(
  (config) => {
    config.headers = config.headers || {};

    if (accessToken && config.url !== 'token/') {
      config.headers.Authorization =
        `Bearer ${accessToken}`;
    }

    config._sessionVersion = sessionVersion;

    return config;
  },
  (error) => Promise.reject(error)
);


// Automatically refresh expired access tokens

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (
      !originalRequest ||
      error.response?.status !== 401 ||
      originalRequest._retry ||
      originalRequest.url === 'token/' ||
      originalRequest.url === 'token/refresh/' ||
      originalRequest._sessionVersion !== sessionVersion
    ) {
      return Promise.reject(error);
    }

    if (!refreshToken) {
      clearTokens();
      logoutHandler?.();

      return Promise.reject(error);
    }

    originalRequest._retry = true;

    const currentSession = sessionVersion;

    try {
      if (!refreshPromise) {
        refreshPromise = axios.post(
          `${BASE_URL}token/refresh/`,
          {
            refresh: refreshToken
          }
        ).then((response) => {
          if (currentSession !== sessionVersion) {
            throw new Error('Session changed');
          }

          accessToken = response.data.access;

          if (response.data.refresh) {
            refreshToken = response.data.refresh;
          }

          return accessToken;
        }).finally(() => {
          if (currentSession === sessionVersion) {
            refreshPromise = null;
          }
        });
      }

      const newAccessToken = await refreshPromise;

      if (currentSession !== sessionVersion) {
        return Promise.reject(error);
      }

      originalRequest.headers.Authorization =
        `Bearer ${newAccessToken}`;

      return api(originalRequest);

    } catch (refreshError) {
      if (currentSession === sessionVersion) {
        clearTokens();
        logoutHandler?.();
      }

      return Promise.reject(refreshError);
    }
  }
);

export default api;
