const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

async function request(path, options = {}) {
  const token = localStorage.getItem('novabank_token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const config = {
    ...options,
    headers,
  };
  
  const response = await fetch(`${BASE_URL}${path}`, config);
  
  // If no content returned (e.g. 204 or logout)
  if (response.status === 204) {
    return null;
  }
  
  const data = await response.json().catch(() => ({}));
  
  if (!response.ok) {
    const errorMessage = data.error || data.message || 'An error occurred';
    const error = new Error(errorMessage);
    error.status = response.status;
    error.errors = data.errors; // Unprocessable Entity validation details
    throw error;
  }
  
  return data;
}

export const api = {
  get: (path, options) => request(path, { ...options, method: 'GET' }),
  post: (path, body, options) => request(path, { ...options, method: 'POST', body: JSON.stringify(body) }),
  put: (path, body, options) => request(path, { ...options, method: 'PUT', body: JSON.stringify(body) }),
  delete: (path, options) => request(path, { ...options, method: 'DELETE' }),
  baseUrl: BASE_URL,
};
