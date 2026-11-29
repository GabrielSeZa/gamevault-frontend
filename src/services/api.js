import axios from 'axios';

// Configuración de la API REST
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL ||
        'http://localhost:5000/api/v1',
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Agregar el token JWT a las solicitudes
api.interceptors.request.use(
    (config) => {
        const token = sessionStorage.getItem('gamevault_token');

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;