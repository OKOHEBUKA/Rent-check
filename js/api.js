(() => {
  const DEFAULT_API_BASE = 'http://localhost:5000/api';
  const API_BASE_URL = (window.RENTCHECK_API_URL || DEFAULT_API_BASE).replace(/\/+$/, '');

  const TOKEN_KEY = 'token';
  const USER_KEY = 'rentcheckUser';
  const ROUTING_KEY = 'rentcheckRouting';
  const SESSION_KEY = 'rentcheckSession';

  function getToken() {
    return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
  }

  function setToken(token, remember = true) {
    if (!token) {
      clearAuth();
      return;
    }
    if (remember) {
      localStorage.setItem(TOKEN_KEY, token);
      sessionStorage.removeItem(TOKEN_KEY);
    } else {
      sessionStorage.setItem(TOKEN_KEY, token);
      localStorage.removeItem(TOKEN_KEY);
    }
  }

  function getStoredUser() {
    try {
      const raw = localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function setAuthSession({ token, user, routing } = {}, remember = true) {
    if (token) {
      setToken(token, remember);
    }
    if (user) {
      const serialized = JSON.stringify(user);
      localStorage.setItem(USER_KEY, serialized);
      localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({
          id: user.id,
          email: user.email || '',
          fullName: user.fullName || `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Landlord',
          title: user.title || '',
          phone: user.phone || '',
          portfolioTitle: user.estateTitle || 'Your Portfolio',
          role: user.role || 'landlord',
          signedInAt: new Date().toISOString(),
        })
      );
      localStorage.setItem(
        'rentcheckLandlordProfile',
        JSON.stringify({
          fullName: user.fullName || `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Landlord',
          title: user.title || '',
          phone: user.phone || '',
          email: user.email || '',
          portfolioTitle: user.estateTitle || 'Your Portfolio',
        })
      );
    }
    if (routing) {
      localStorage.setItem(ROUTING_KEY, JSON.stringify(routing));
    }
  }

  function clearToken() {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
  }

  function clearAuth() {
    clearToken();
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(USER_KEY);
    localStorage.removeItem(ROUTING_KEY);
    localStorage.removeItem(SESSION_KEY);
  }

  function isAuthPage() {
    const page = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    return ['index.html', 'signup.html', 'otp.html', 'forgot-password.html', ''].includes(page);
  }

  async function request(endpoint, options = {}) {
    const token = getToken();
    const { skipAuthRedirect = false, ...fetchOptions } = options;

    const headers = {
      ...(fetchOptions.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...fetchOptions.headers,
    };

    if (token && !headers.Authorization) {
      headers.Authorization = `Bearer ${token}`;
    }

    let response;
    try {
      response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...fetchOptions,
        headers,
      });
    } catch {
      throw new Error('Cannot reach the RentCheck backend server (http://localhost:5000).');
    }

    let result = null;
    try {
      result = await response.json();
    } catch {
      throw new Error('The server returned an invalid response.');
    }

    if (response.status === 401 && !skipAuthRedirect && !isAuthPage()) {
      clearAuth();
      window.location.href = 'index.html';
      throw new Error(result?.message || 'Session expired. Please sign in again.');
    }

    if (!response.ok || result?.success === false || result?.status === 'error') {
      const err = new Error(result?.message || result?.error || 'Something went wrong.');
      err.status = response.status;
      err.payload = result;
      throw err;
    }

    return result;
  }

  async function requireAuth() {
    const token = getToken();
    if (!token) {
      if (!isAuthPage()) {
        window.location.href = 'index.html';
      }
      return null;
    }

    try {
      const res = await request('/auth/me');
      if (res?.data?.user) {
        setAuthSession({ user: res.data.user, routing: res.data.routing });
        return res.data;
      }
    } catch (error) {
      if (error.status === 401) {
        clearAuth();
        if (!isAuthPage()) {
          window.location.href = 'index.html';
        }
        return null;
      }
      throw error;
    }
    return null;
  }

  async function checkHealth() {
    const healthUrl = API_BASE_URL.replace(/\/api$/, '') + '/api/health';
    const response = await fetch(healthUrl);
    if (!response.ok) {
      throw new Error('Backend health check failed.');
    }
    return response.json();
  }

  window.RentCheckAPI = {
    API_BASE_URL,
    request,
    checkHealth,
    requireAuth,
    getToken,
    setToken,
    clearToken,
    clearAuth,
    getStoredUser,
    setAuthSession,
  };
})();
