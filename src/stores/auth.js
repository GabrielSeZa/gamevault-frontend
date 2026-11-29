import { reactive, computed } from 'vue';
import api from '../services/api';

// Recuperar la información de la sesión
const getStoredUser = () => {
    try {
        return JSON.parse(
            sessionStorage.getItem('gamevault_user') || 'null'
        );
    } catch {
        return null;
    }
};

// Estado de autenticación
const state = reactive({
    token: sessionStorage.getItem('gamevault_token'),
    user: getStoredUser()
});

// Cerrar sesión
const logout = () => {
    state.token = null;
    state.user = null;

    sessionStorage.removeItem('gamevault_token');
    sessionStorage.removeItem('gamevault_user');
};

// Comprobar la expiración del token
const checkSession = () => {
    if (!state.token || !state.user) {
        logout();
        return false;
    }

    try {
        const payload = state.token.split('.')[1];

        const decoded = JSON.parse(
            atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
        );

        if (!decoded.exp || decoded.exp * 1000 <= Date.now()) {
            logout();
            return false;
        }

        return true;

    } catch {
        logout();
        return false;
    }
};

// Iniciar sesión
const login = async (email, password) => {
    const response = await api.post('/auth/login', {
        email,
        password
    });

    const { token, user } = response.data;

    state.token = token;
    state.user = user;

    sessionStorage.setItem('gamevault_token', token);
    sessionStorage.setItem(
        'gamevault_user',
        JSON.stringify(user)
    );

    return user;
};

// Comprobar la sesión al cargar la aplicación
checkSession();

// Manejar sesiones inválidas o expiradas
api.interceptors.response.use(
    response => response,
    error => {
        if (
            error.response?.status === 401 &&
            error.config?.url !== '/auth/login'
        ) {
            logout();
        }

        return Promise.reject(error);
    }
);

// Propiedades de autenticación
const isAuthenticated = computed(() => {
    return Boolean(state.token && state.user);
});

const isAdmin = computed(() => {
    return isAuthenticated.value &&
        state.user?.role === 'admin';
});

export const authStore = {
    state,
    login,
    logout,
    checkSession,
    isAuthenticated,
    isAdmin
};