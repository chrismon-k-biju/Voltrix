const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  // Turfs
  getTurfs: (all = false) => request(`/turfs${all ? '?all=true' : ''}`),
  getTurf: (id) => request(`/turfs/${id}`),
  createTurf: (payload) => request('/turfs', { method: 'POST', body: JSON.stringify(payload) }),
  updateTurf: (id, payload) => request(`/turfs/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteTurf: (id) => request(`/turfs/${id}`, { method: 'DELETE' }),

  // Bookings
  getBookings: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/bookings${qs ? `?${qs}` : ''}`);
  },
  createBooking: (payload) => request('/bookings', { method: 'POST', body: JSON.stringify(payload) }),
  updateBooking: (id, payload) => request(`/bookings/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteBooking: (id) => request(`/bookings/${id}`, { method: 'DELETE' }),

  // Users
  getUsers: () => request('/users'),
  login: (payload) => request('/users/login', { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) => request('/users/register', { method: 'POST', body: JSON.stringify(payload) }),
  updateUser: (id, payload) => request(`/users/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteUser: (id) => request(`/users/${id}`, { method: 'DELETE' })
};
