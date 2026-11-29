import { createRouter, createWebHistory } from 'vue-router';
import { authStore } from '../stores/auth';

import HomeView from '../views/HomeView.vue';
import LoginView from '../views/LoginView.vue';
import CartView from '../views/CartView.vue';
import OrdersView from '../views/OrdersView.vue';
import AdminView from '../views/AdminView.vue';

// Definir las rutas de GameVault
const routes = [
    {
        path: '/',
        name: 'home',
        component: HomeView
    },
    {
        path: '/login',
        name: 'login',
        component: LoginView
    },
    {
        path: '/cart',
        name: 'cart',
        component: CartView
    },
    {
        path: '/orders',
        name: 'orders',
        component: OrdersView,
        meta: {
            requiresAuth: true
        }
    },
    {
        path: '/admin',
        name: 'admin',
        component: AdminView,
        meta: {
            requiresAuth: true,
            requiresAdmin: true
        }
    },
    {
        path: '/:pathMatch(.*)*',
        redirect: '/'
    }
];

// Configurar Vue Router
const router = createRouter({
    history: createWebHistory(),
    routes,

    scrollBehavior(to, from, savedPosition) {
        if (savedPosition) {
            return savedPosition;
        }

        if (to.hash) {
            return {
                el: to.hash,
                behavior: 'smooth'
            };
        }

        return { top: 0 };
    }
});

// Protección de rutas
router.beforeEach((to) => {
    const authenticated = authStore.checkSession();

    // Verificar si la ruta requiere autenticación
    if (to.meta.requiresAuth && !authenticated) {
        return { name: 'login' };
    }

    // Verificar permisos de administrador
    if (to.meta.requiresAdmin && !authStore.isAdmin.value) {
        return { name: 'home' };
    }

    // Evitar iniciar sesión nuevamente
    if (to.name === 'login' && authenticated) {
        return {
            name: authStore.isAdmin.value
                ? 'admin'
                : 'home'
        };
    }

    return true;
});

export default router;