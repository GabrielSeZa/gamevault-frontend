<script setup>
import { computed } from 'vue';
import { RouterLink, RouterView, useRouter } from 'vue-router';
import { authStore } from './stores/auth';
import { cartStore } from './stores/cart';

const router = useRouter();

const isAuthenticated = authStore.isAuthenticated;
const isAdmin = authStore.isAdmin;
const totalItems = cartStore.totalItems;

const user = computed(() => authStore.state.user);

const currentYear = new Date().getFullYear();

// Cerrar sesión
const handleLogout = async () => {
    authStore.logout();
    cartStore.clearCart();

    await router.push('/');
};
</script>

<template>
    <div class="app-layout">

        <!-- Barra de navegación -->
        <header class="navbar">

            <div class="navbar-container">

                <!-- Identidad de GameVault -->
                <RouterLink to="/" class="brand">

                    <span class="brand-logo">GV</span>

                    <div class="brand-text">
                        <strong>GAMEVAULT</strong>
                        <small>PLAY WITHOUT LIMITS</small>
                    </div>

                </RouterLink>

                <!-- Enlaces principales -->
                <nav class="nav-links"
                    aria-label="Navegación principal">

                    <RouterLink to="/">
                        Catálogo
                    </RouterLink>

                    <RouterLink
                        v-if="isAuthenticated"
                        to="/orders"
                    >
                        Mis pedidos
                    </RouterLink>

                    <RouterLink
                        v-if="isAdmin"
                        to="/admin"
                    >
                        Administración
                    </RouterLink>

                </nav>

                <!-- Acciones del usuario -->
                <div class="nav-actions">

                    <RouterLink
                        to="/cart"
                        class="cart-link"
                    >
                        Carrito

                        <span class="cart-count">
                            {{ totalItems }}
                        </span>
                    </RouterLink>

                    <template v-if="isAuthenticated">

                        <div class="nav-user">
                            <strong>{{ user?.name }}</strong>

                            <small>
                                {{ isAdmin
                                    ? 'Administrador'
                                    : 'Cliente' }}
                            </small>
                        </div>

                        <button
                            class="btn btn-secondary"
                            @click="handleLogout"
                        >
                            Cerrar sesión
                        </button>

                    </template>

                    <RouterLink
                        v-else
                        to="/login"
                        class="btn btn-primary"
                    >
                        Iniciar sesión
                    </RouterLink>

                </div>

            </div>

        </header>

        <!-- Contenido dinámico -->
        <div class="page-container">

            <RouterView />

        </div>

        <!-- Pie de página -->
        <footer class="footer">

            <div class="footer-container">

                <div class="footer-brand">

                    <h3>GAMEVAULT</h3>

                    <p>
                        Tu próxima aventura comienza aquí.
                    </p>

                    <span>
                        PLAY WITHOUT LIMITS
                    </span>

                </div>

                <div class="footer-links">

                    <h4>Explorar</h4>

                    <RouterLink to="/">
                        Catálogo
                    </RouterLink>

                    <RouterLink to="/cart">
                        Carrito de compras
                    </RouterLink>

                    <RouterLink
                        v-if="isAuthenticated"
                        to="/orders"
                    >
                        Mis pedidos
                    </RouterLink>

                </div>

                <div class="footer-info">

                    <h4>Sobre GameVault</h4>

                    <p>
                        Plataforma de comercio electrónico
                        de videojuegos desarrollada como
                        proyecto académico.
                    </p>

                    <p>
                        Todas las transacciones son simuladas.
                    </p>

                </div>

            </div>

            <div class="footer-bottom">

                <p>
                    © {{ currentYear }} GameVault.
                    Todos los derechos reservados.
                </p>

                <p>
                    Proyecto académico | Ingeniería de Software
                </p>

            </div>

        </footer>

    </div>
</template>