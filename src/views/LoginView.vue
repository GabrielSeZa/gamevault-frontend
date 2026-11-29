<script setup>
import { ref } from 'vue';
import { useRouter, RouterLink } from 'vue-router';
import { authStore } from '../stores/auth';

const router = useRouter();

const email = ref('');
const password = ref('');
const showPassword = ref(false);
const loading = ref(false);
const error = ref('');

// Iniciar sesión
const handleLogin = async () => {
    if (loading.value) return;

    error.value = '';

    if (!email.value.trim() || !password.value) {
        error.value = 'Completa todos los campos.';
        return;
    }

    loading.value = true;

    try {
        const user = await authStore.login(
            email.value.trim(),
            password.value
        );

        password.value = '';

        // Redireccionar según el rol del usuario
        if (user.role === 'admin') {
            await router.push('/admin');
        } else {
            await router.push('/');
        }

    } catch (err) {
        error.value = err.response?.data?.message ||
            'No se pudo iniciar sesión. Intenta nuevamente.';
    } finally {
        loading.value = false;
    }
};
</script>

<template>
    <main class="login-view">

        <div class="login-card">

            <!-- Identidad de GameVault -->
            <div class="login-brand">
                <span class="login-logo">GV</span>
                <h2>GAMEVAULT</h2>
                <p>PLAY WITHOUT LIMITS</p>
            </div>

            <div class="login-heading">
                <h1>Bienvenido de nuevo</h1>
                <p>
                    Inicia sesión para continuar
                    tu aventura.
                </p>
            </div>

            <!-- Mensaje de error -->
            <div
                v-if="error"
                class="alert alert-error"
                role="alert"
            >
                {{ error }}
            </div>

            <!-- Formulario de inicio de sesión -->
            <form
                class="login-form"
                @submit.prevent="handleLogin"
            >

                <div class="form-group">

                    <label for="email">
                        Correo electrónico
                    </label>

                    <input
                        id="email"
                        v-model="email"
                        type="email"
                        placeholder="usuario@correo.com"
                        autocomplete="email"
                        :disabled="loading"
                        required
                    />

                </div>

                <div class="form-group">

                    <label for="password">
                        Contraseña
                    </label>

                    <div class="password-field">

                        <input
                            id="password"
                            v-model="password"
                            :type="showPassword
                                ? 'text'
                                : 'password'"
                            placeholder="Ingresa tu contraseña"
                            autocomplete="current-password"
                            :disabled="loading"
                            required
                        />

                        <button
                            type="button"
                            class="password-toggle"
                            :aria-pressed="showPassword"
                            @click="showPassword = !showPassword"
                        >
                            {{ showPassword
                                ? 'Ocultar'
                                : 'Mostrar' }}
                        </button>

                    </div>
                </div>

                <button
                    type="submit"
                    class="btn btn-primary btn-full"
                    :disabled="loading"
                >
                    {{ loading
                        ? 'Iniciando sesión...'
                        : 'Iniciar sesión' }}
                </button>

            </form>

            <!-- Información de seguridad -->
            <div class="login-security">
                <span>Conexión protegida</span>
                <p>
                    Autenticación segura mediante JWT.
                </p>
            </div>

            <RouterLink
                to="/"
                class="back-link"
            >
                ← Volver al catálogo
            </RouterLink>

        </div>

    </main>
</template>