import axios from 'axios';

export const apiClient = axios.create({
  baseURL: '/api',
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export async function fetchClusterHealth() {
  const { data } = await apiClient.get('/health');
  return data;
}

export async function fetchLocations(params = {}) {
  const { data } = await apiClient.get('/locations', { params });
  return data;
}

export async function fetchCateringCatalog() {
  const { data } = await apiClient.get('/catering-quote/catalog');
  return data;
}

export async function calculateCateringQuote(payload) {
  const { data } = await apiClient.post('/catering-quote', payload);
  return data;
}

export async function submitBooking(payload) {
  const { data } = await apiClient.post('/bookings', payload);
  return data;
}
