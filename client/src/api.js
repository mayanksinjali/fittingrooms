const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(path, options = {}) {
  try {
    const response = await fetch(`${API_URL}${path}`, { headers: { 'Content-Type': 'application/json' }, ...options });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || 'Something went wrong.');
    return data;
  } catch (error) {
    if (error instanceof TypeError) throw new Error('Unable to connect to the server. Please check your connection.');
    throw error;
  }
}

export const api = {
  joinQueue: payload => request('/customers', { method: 'POST', body: JSON.stringify(payload) }),
  getCustomer: id => request(`/customers/${id}`),
  getWaitingCustomers: () => request('/customers?status=waiting'),
  getRooms: () => request('/rooms'),
  callNext: () => request('/rooms/call-next', { method: 'POST' }),
  finishRoom: id => request(`/rooms/${id}/finish`, { method: 'POST' }),
  freeRoom: id => request(`/rooms/${id}/free`, { method: 'POST' }),
  resetDemo: () => request('/demo/reset', { method: 'POST' })
};
