<script setup>
import { ref, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import api from '../services/api';

const orders = ref([]);
const loading = ref(true);
const error = ref('');

// Obtener los pedidos del cliente
const loadOrders = async () => {
    loading.value = true;
    error.value = '';

    try {
        const response = await api.get('/orders/my');
        orders.value = response.data.data;

    } catch (err) {
        error.value = err.response?.data?.message ||
            'No se pudieron cargar los pedidos.';

    } finally {
        loading.value = false;
    }
};

// Formatear precios
const formatPrice = (price) => {
    return Number(price).toFixed(2);
};

// Formatear fechas
const formatDate = (date) => {
    return new Date(date).toLocaleString('es-EC', {
        dateStyle: 'medium',
        timeStyle: 'short'
    });
};

// Traducir los estados de los pedidos
const getStatusLabel = (status) => {
    const labels = {
        pending: 'Pendiente',
        completed: 'Completado',
        cancelled: 'Cancelado'
    };

    return labels[status] || status;
};

onMounted(loadOrders);
</script>

<template>
    <main class="orders-view">

        <!-- Encabezado -->
        <div class="section-heading">

            <div>
                <span class="eyebrow">TU ACTIVIDAD</span>
                <h1>Mis pedidos</h1>
                <p>
                    Consulta el historial y estado
                    de tus compras en GameVault.
                </p>
            </div>

            <RouterLink
                to="/"
                class="btn btn-secondary"
            >
                Explorar catálogo
            </RouterLink>

        </div>

        <!-- Estado de carga -->
        <div v-if="loading" class="state-message">
            Cargando tus pedidos...
        </div>

        <!-- Mensaje de error -->
        <div v-else-if="error" class="state-message">

            <p>{{ error }}</p>

            <button
                class="btn btn-primary"
                @click="loadOrders"
            >
                Reintentar
            </button>

        </div>

        <!-- Historial vacío -->
        <div
            v-else-if="orders.length === 0"
            class="empty-cart"
        >
            <h2>Aún no tienes pedidos</h2>

            <p>
                Tus próximas aventuras comenzarán aquí.
                Explora nuestro catálogo de videojuegos.
            </p>

            <RouterLink
                to="/"
                class="btn btn-primary"
            >
                Ver videojuegos
            </RouterLink>

        </div>

        <!-- Historial de pedidos -->
        <section v-else class="orders-list">

            <article
                v-for="order in orders"
                :key="order._id"
                class="order-card"
            >

                <!-- Información del pedido -->
                <div class="order-header">

                    <div>

                        <span class="eyebrow">
                            NÚMERO DE PEDIDO
                        </span>

                        <h3>
                            #{{ order._id.slice(-8).toUpperCase() }}
                        </h3>

                        <p>
                            {{ formatDate(order.createdAt) }}
                        </p>

                    </div>

                    <span
                        :class="[
                            'order-status',
                            'status-' + order.status
                        ]"
                    >
                        {{ getStatusLabel(order.status) }}
                    </span>

                </div>

                <!-- Videojuegos del pedido -->
                <div class="order-items">

                    <div
                        v-for="(item, index) in order.items"
                        :key="index"
                        class="order-item"
                    >

                        <div>
                            <h4>{{ item.title }}</h4>

                            <p>
                                {{ item.quantity }} unidad(es)
                                × ${{ formatPrice(item.price) }}
                            </p>
                        </div>

                        <strong>
                            ${{ formatPrice(
                                item.price * item.quantity
                            ) }}
                        </strong>

                    </div>

                </div>

                <!-- Total y método de pago -->
                <div class="order-footer">

                    <div>
                        <span>Método de pago</span>
                        <p>Compra simulada</p>
                    </div>

                    <div class="order-total">
                        <span>Total del pedido</span>

                        <strong>
                            ${{ formatPrice(order.total) }}
                        </strong>
                    </div>

                </div>

            </article>

        </section>

    </main>
</template>