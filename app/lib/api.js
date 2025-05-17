import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api/',
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Refresh token on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        const response = await axios.post('http://localhost:8000/api/token/refresh/', {
          refresh: refreshToken,
        });
        const { access } = response.data;
        localStorage.setItem('accessToken', access);
        originalRequest.headers.Authorization = `Bearer ${access}`;
        return api(originalRequest);
      } catch (err) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(err);
      }
    }
    return Promise.reject(error);
  }
);

export const login = async (username, password) => {
  const response = await api.post('token/', { username, password });
  localStorage.setItem('accessToken', response.data.access);
  localStorage.setItem('refreshToken', response.data.refresh);
  return response.data;
};

export const logout = () => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
};

export const getProfile = async () => {
  const response = await api.get('profile/');
  return response.data;
};

export const getStocks = async () => {
  const response = await api.get('stocks/');
  return response.data;
};
export const getFabrications = async () => {
  const response = await api.get('fabrications/');
  return response.data;
};

export const getStockById = async (id) => {
  const response = await api.get(`stocks/${id}/`);
  return response.data;
};

export const getFabricationById = async (id) => {
  const response = await api.get(`fabrications/${id}/`);
  return response.data;
};

// Add contact form submission function
export const submitContactForm = async (formData) => {
  const response = await api.post('clients/contacts/', formData);
  return response.data;

};
export default api;