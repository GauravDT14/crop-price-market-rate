import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const sendOTP = async (mobile) => {
  const response = await axios.post(`${API_URL}/api/auth/send-otp`, { mobile });
  return response.data;
};

export const verifyOTP = async (mobile, otp, role, name, language) => {
  const response = await axios.post(`${API_URL}/api/auth/verify-otp`, {
    mobile,
    otp,
    role,
    name,
    language
  });
  return response.data;
};

export const getCrops = async (search = '') => {
  const response = await axios.get(`${API_URL}/api/crops`, {
    headers: getAuthHeader(),
    params: { search }
  });
  return response.data;
};

export const getCropPrices = async (cropId, days = 30) => {
  const response = await axios.get(`${API_URL}/api/crops/${cropId}/prices`, {
    headers: getAuthHeader(),
    params: { days }
  });
  return response.data;
};

export const getMandis = async (state = '') => {
  const response = await axios.get(`${API_URL}/api/mandis`, {
    headers: getAuthHeader(),
    params: { state }
  });
  return response.data;
};

export const comparePrices = async (cropId, mandiIds) => {
  const response = await axios.get(`${API_URL}/api/prices/compare`, {
    headers: getAuthHeader(),
    params: { crop_id: cropId, mandi_ids: mandiIds }
  });
  return response.data;
};

export const getRecommendation = async (cropId, mandiId) => {
  const response = await axios.get(`${API_URL}/api/recommendations/${cropId}`, {
    headers: getAuthHeader(),
    params: { mandi_id: mandiId }
  });
  return response.data;
};

export const createAlert = async (cropId, targetPrice, alertType) => {
  const response = await axios.post(
    `${API_URL}/api/alerts`,
    { crop_id: cropId, target_price: targetPrice, alert_type: alertType },
    { headers: getAuthHeader() }
  );
  return response.data;
};

export const getAlerts = async () => {
  const response = await axios.get(`${API_URL}/api/alerts`, {
    headers: getAuthHeader()
  });
  return response.data;
};

export const deleteAlert = async (alertId) => {
  const response = await axios.delete(`${API_URL}/api/alerts/${alertId}`, {
    headers: getAuthHeader()
  });
  return response.data;
};

export const calculateTransport = async (data) => {
  const response = await axios.post(
    `${API_URL}/api/transport/calculate`,
    {},
    {
      headers: getAuthHeader(),
      params: data
    }
  );
  return response.data;
};

export const addPrice = async (cropId, mandiId, price, date) => {
  const response = await axios.post(
    `${API_URL}/api/admin/prices`,
    { crop_id: cropId, mandi_id: mandiId, price, date },
    { headers: getAuthHeader() }
  );
  return response.data;
};

export const getAnalytics = async () => {
  const response = await axios.get(`${API_URL}/api/admin/analytics`, {
    headers: getAuthHeader()
  });
  return response.data;
};