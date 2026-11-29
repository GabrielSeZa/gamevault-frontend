<script setup>
import { ref, computed, onMounted } from 'vue';
import api from '../services/api';
import { authStore } from '../stores/auth';

const games = ref([]);
const orders = ref([]);

const activeTab = ref('games');
const loading = ref(true);
const saving = ref(false);
const error = ref('');
const success = ref('');

const showForm = ref(false);
const editingId = ref(null);

// Formulario de videojuegos
const emptyForm = () => ({
    title: '',
    description: '',
    price: 0,
    platform: 'PC',
    genre: '',
    stock: 0,
    developer: '',
    image: '',
    featured: false,
    active: true
});

const form = ref(emptyForm());

// Obtener los datos de la tienda
const loadData = async () => {
    loading.value = true;
    error.value = '';

    try {
        const [gamesResponse, ordersResponse] =
            await Promise.all([
                api.get('/games'),
                api.get('/orders')
            ]);

        games.value = gamesResponse.data.data;
        orders.value = ordersResponse.data.data;

    } catch (err) {
        error.value = err.response?.data?.message ||
            'No se pudieron cargar los datos.';
    } finally {
        loading.value = false;
    }
};

// Estadísticas administrativas
const totalGames = computed(() => games.value.length);

const totalOrders = computed(() => orders.value.length);

const totalStock = computed(() => {
    return games.value.reduce(
        (total, game) => total + game.stock, 0
    );
});

const totalSales = computed(() => {
    return orders.value
        .filter(order => order.status === 'completed')
        .reduce(
            (total, order) =>
                total + Math.round(order.total * 100),
            0
        ) / 100;
});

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

// Traducir estados
const getStatusLabel = (status) => {
    const labels = {
        pending: 'Pendiente',
        completed: 'Completado',
        cancelled: 'Cancelado'
    };

    return labels[status] || status;
};

// Abrir formulario de registro
const openCreateForm = () => {
    if (saving.value) return;

    editingId.value = null;
    form.value = emptyForm();
    showForm.value = true;
    error.value = '';
    success.value = '';
};

// Abrir formulario de edición
const openEditForm = (game) => {
    if (saving.value) return;

    editingId.value = game._id;

    form.value = {
        title: game.title,
        description: game.description,
        price: game.price,
        platform: game.platform,
        genre: game.genre,
        stock: game.stock,
        developer: game.developer,
        image: game.image || '',
        featured: game.featured,
        active: game.active
    };

    showForm.value = true;
    error.value = '';
    success.value = '';
};

// Cerrar formulario
const closeForm = () => {
    if (saving.value) return;

    showForm.value = false;
    editingId.value = null;
    form.value = emptyForm();
};

// Registrar o actualizar videojuegos
const saveGame = async () => {
    if (saving.value) return;

    saving.value = true;
    error.value = '';
    success.value = '';

    try {
        if (editingId.value) {
            await api.put(
                `/games/${editingId.value}`,
                form.value
            );

            success.value = 
                'Videojuego actualizado correctamente.';
        } else {
            await api.post('/games', form.value);

            success.value =
                'Videojuego registrado correctamente.';
        }

        showForm.value = false;
        editingId.value = null;
        form.value = emptyForm();

        await loadData();

    } catch (err) {
        error.value = err.response?.data?.message ||
            'No se pudo guardar el videojuego.';
    } finally {
        saving.value = false;
    }
};

// Retirar videojuegos del catálogo
const deleteGame = async (game) => {
    if (saving.value) return;

    const confirmed = window.confirm(
        `¿Deseas retirar ${game.title} del catálogo?`
    );

    if (!confirmed) return;

    saving.value = true;
    error.value = '';
    success.value = '';

    try {
        await api.delete(`/games/${game._id}`);

        success.value =
            'Videojuego retirado correctamente.';

        await loadData();

    } catch (err) {
        error.value = err.response?.data?.message ||
            'No se pudo retirar el videojuego.';
    } finally {
        saving.value = false;
    }
};

// Completar o cancelar pedidos
const updateOrderStatus = async (order, status) => {
    if (saving.value) return;

    const action = status === 'completed'
        ? 'completar'
        : 'cancelar';

    const confirmed = window.confirm(
        `¿Deseas ${action} este pedido?`
    );

    if (!confirmed) return;

    saving.value = true;
    error.value = '';
    success.value = '';

    try {
        await api.patch(
            `/orders/${order._id}/status`,
            { status }
        );

        success.value =
            'Estado del pedido actualizado correctamente.';

        await loadData();

    } catch (err) {
        error.value = err.response?.data?.message ||
            'No se pudo actualizar el pedido.';
    } finally {
        saving.value = false;
    }
};

onMounted(loadData);
</script>

<template>
    <main class="admin-view">

        <!-- Encabezado administrativo -->
        <div class="section-heading">
            <div>
                <span class="eyebrow">
                    CENTRO DE CONTROL
                </span>

                <h1>Panel de administración</h1>

                <p>
                    Bienvenido, {{ authStore.state.user?.name }}
                </p>
            </div>

            <button
                class="btn btn-secondary"
                :disabled="loading || saving"
                @click="loadData"
            >
                Actualizar datos
            </button>
        </div>

        <!-- Mensajes -->
        <div v-if="error"
            class="alert alert-error"
            role="alert">
            {{ error }}
        </div>

        <div v-if="success"
            class="alert alert-success"
            role="status">
            {{ success }}
        </div>

        <!-- Estadísticas -->
        <section class="admin-stats">

            <article class="stat-card">
                <span>Videojuegos activos</span>
                <strong>{{ totalGames }}</strong>
                <p>Productos en el catálogo</p>
            </article>

            <article class="stat-card">
                <span>Pedidos registrados</span>
                <strong>{{ totalOrders }}</strong>
                <p>Compras realizadas</p>
            </article>

            <article class="stat-card">
                <span>Unidades disponibles</span>
                <strong>{{ totalStock }}</strong>
                <p>Inventario actual</p>
            </article>

            <article class="stat-card">
                <span>Ventas simuladas</span>
                <strong>${{ formatPrice(totalSales) }}</strong>
                <p>Pedidos completados</p>
            </article>

        </section>

        <!-- Navegación administrativa -->
        <div class="admin-tabs">

            <button
                :class="[
                    'admin-tab',
                    { active: activeTab === 'games' }
                ]"
                @click="activeTab = 'games'"
            >
                Videojuegos
            </button>

            <button
                :class="[
                    'admin-tab',
                    { active: activeTab === 'orders' }
                ]"
                @click="activeTab = 'orders'"
            >
                Pedidos
            </button>

        </div>

        <div v-if="loading" class="state-message">
            Cargando información de GameVault...
        </div>

        <!-- Administración de videojuegos -->
        <section
            v-else-if="activeTab === 'games'"
            class="admin-section"
        >

            <div class="admin-section-header">

                <div>
                    <h2>Gestionar catálogo</h2>
                    <p>Administra los productos de la tienda.</p>
                </div>

                <button
                    class="btn btn-primary"
                    :disabled="saving"
                    @click="openCreateForm"
                >
                    + Nuevo videojuego
                </button>

            </div>

            <!-- Formulario de videojuegos -->
            <form
                v-if="showForm"
                class="admin-form"
                @submit.prevent="saveGame"
            >

                <h2>
                    {{ editingId
                        ? 'Editar videojuego'
                        : 'Registrar videojuego' }}
                </h2>

                <div class="form-grid">

                    <div class="form-group">
                        <label>Nombre del videojuego</label>
                        <input
                            v-model="form.title"
                            maxlength="120"
                            required
                        />
                    </div>

                    <div class="form-group">
                        <label>Desarrollador</label>
                        <input
                            v-model="form.developer"
                            required
                        />
                    </div>

                    <div class="form-group">
                        <label>Precio ($)</label>
                        <input
                            v-model.number="form.price"
                            type="number"
                            min="0"
                            step="0.01"
                            required
                        />
                    </div>

                    <div class="form-group">
                        <label>Existencias</label>
                        <input
                            v-model.number="form.stock"
                            type="number"
                            min="0"
                            step="1"
                            required
                        />
                    </div>

                    <div class="form-group">
                        <label>Plataforma</label>
                        <select v-model="form.platform">
                            <option>PC</option>
                            <option>PlayStation 5</option>
                            <option>Xbox Series X/S</option>
                            <option>Nintendo Switch</option>
                            <option>Nintendo Switch 2</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label>Género</label>
                        <input
                            v-model="form.genre"
                            required
                        />
                    </div>

                    <div class="form-group form-wide">
                        <label>Descripción</label>
                        <textarea
                            v-model="form.description"
                            rows="4"
                            maxlength="2000"
                            required
                        ></textarea>
                    </div>

                    <div class="form-group form-wide">
                        <label>URL de la imagen</label>
                        <input
                            v-model="form.image"
                            type="text"
                            placeholder="https://..."
                        />
                    </div>

                </div>

                <div class="form-checkboxes">

                    <label>
                        <input
                            v-model="form.featured"
                            type="checkbox"
                        />
                        Videojuego destacado
                    </label>

                    <label>
                        <input
                            v-model="form.active"
                            type="checkbox"
                        />
                        Producto activo
                    </label>

                </div>

                <div class="form-actions">

                    <button
                        type="submit"
                        class="btn btn-primary"
                        :disabled="saving"
                    >
                        {{ saving
                            ? 'Guardando...'
                            : 'Guardar videojuego' }}
                    </button>

                    <button
                        type="button"
                        class="btn btn-secondary"
                        :disabled="saving"
                        @click="closeForm"
                    >
                        Cancelar
                    </button>

                </div>

            </form>

            <div v-if="games.length === 0"
                class="state-message">
                No hay videojuegos registrados.
            </div>

            <!-- Tabla de videojuegos -->
            <div v-else class="table-wrapper">

                <table class="admin-table">

                    <thead>
                        <tr>
                            <th>Videojuego</th>
                            <th>Plataforma</th>
                            <th>Precio</th>
                            <th>Stock</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>

                    <tbody>

                        <tr
                            v-for="game in games"
                            :key="game._id"
                        >

                            <td>
                                <strong>{{ game.title }}</strong>
                                <p>{{ game.developer }}</p>
                            </td>

                            <td>{{ game.platform }}</td>

                            <td>
                                ${{ formatPrice(game.price) }}
                            </td>

                            <td>{{ game.stock }}</td>

                            <td>
                                <div class="table-actions">

                                    <button
                                        class="btn btn-secondary"
                                        :disabled="saving"
                                        @click="openEditForm(game)"
                                    >
                                        Editar
                                    </button>

                                    <button
                                        class="btn btn-danger"
                                        :disabled="saving"
                                        @click="deleteGame(game)"
                                    >
                                        Retirar
                                    </button>

                                </div>
                            </td>

                        </tr>

                    </tbody>

                </table>

            </div>

        </section>

        <!-- Administración de pedidos -->
        <section v-else class="admin-section">

            <div class="admin-section-header">
                <div>
                    <h2>Gestionar pedidos</h2>
                    <p>Consulta y administra las compras.</p>
                </div>
            </div>

            <div v-if="orders.length === 0"
                class="state-message">
                No existen pedidos registrados.
            </div>

            <div v-else class="orders-list">

                <article
                    v-for="order in orders"
                    :key="order._id"
                    class="order-card"
                >

                    <div class="order-header">

                        <div>
                            <span class="eyebrow">
                                NÚMERO DE PEDIDO
                            </span>

                            <h3>
                                #{{ order._id.slice(-8).toUpperCase() }}
                            </h3>

                            <p>{{ formatDate(order.createdAt) }}</p>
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

                    <div class="customer-info">
                        <strong>
                            {{ order.customer?.name ||
                                'Usuario no disponible' }}
                        </strong>

                        <p>{{ order.customer?.email }}</p>
                    </div>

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

                    <div
                        v-if="order.status === 'pending'"
                        class="order-actions"
                    >

                        <button
                            class="btn btn-primary"
                            :disabled="saving"
                            @click="updateOrderStatus(
                                order, 'completed'
                            )"
                        >
                            Completar pedido
                        </button>

                        <button
                            class="btn btn-danger"
                            :disabled="saving"
                            @click="updateOrderStatus(
                                order, 'cancelled'
                            )"
                        >
                            Cancelar pedido
                        </button>

                    </div>

                </article>

            </div>

        </section>

    </main>
</template>