<script setup>
import { ref, computed } from 'vue';
import { useRouter, RouterLink } from 'vue-router';
import { cartStore } from '../stores/cart';
import { authStore } from '../stores/auth';

const router = useRouter();

const loading = ref(false);
const error = ref('');
const success = ref('');

const items = computed(() => cartStore.state.items);
const totalItems = cartStore.totalItems;
const totalPrice = cartStore.totalPrice;

// Formatear precios
const formatPrice = (price) => {
    return Number(price).toFixed(2);
};

// Cambiar la cantidad
const changeQuantity = (item, amount) => {
    if (loading.value) return;

    error.value = '';

    const updated = cartStore.updateQuantity(
        item._id,
        item.quantity + amount
    );

    if (!updated) {
        error.value = 'Cantidad no disponible.';
    }
};

// Eliminar un videojuego
const removeItem = (id) => {
    if (loading.value) return;

    cartStore.removeGame(id);
    error.value = '';
};

// Vaciar el carrito
const clearCart = () => {
    if (loading.value) return;

    cartStore.clearCart();
    error.value = '';
};

// Realizar la compra
const handleCheckout = async () => {
    if (loading.value) return;

    error.value = '';
    success.value = '';

    if (!authStore.checkSession()) {
        await router.push('/login');
        return;
    }

    loading.value = true;

    try {
        const response = await cartStore.checkout();

        success.value = 
            response.message || 'Compra registrada correctamente';

    } catch (err) {
        error.value = err.response?.data?.message ||
            'No se pudo procesar la compra.';
    } finally {
        loading.value = false;
    }
};
</script>

<template>
    <main class="cart-view">

        <!-- Encabezado -->
        <div class="section-heading">
            <div>
                <span class="eyebrow">TU COLECCIÓN</span>
                <h1>Carrito de compras</h1>
                <p>
                    Revisa tus videojuegos antes de comprar.
                </p>
            </div>

            <RouterLink
                to="/"
                class="btn btn-secondary"
            >
                Seguir explorando
            </RouterLink>
        </div>

        <!-- Mensajes de error -->
        <div
            v-if="error"
            class="alert alert-error"
            role="alert"
        >
            {{ error }}
        </div>

        <!-- Compra exitosa -->
        <div
            v-if="success"
            class="alert alert-success"
            role="status"
        >
            <h3>¡Compra exitosa!</h3>
            <p>{{ success }}</p>

            <RouterLink
                to="/orders"
                class="btn btn-primary"
            >
                Ver mis pedidos
            </RouterLink>
        </div>

        <!-- Carrito vacío -->
        <div
            v-else-if="items.length === 0"
            class="empty-cart"
        >
            <h2>Tu carrito está vacío</h2>

            <p>
                Explora nuestro catálogo y encuentra
                tu próxima aventura.
            </p>

            <RouterLink
                to="/"
                class="btn btn-primary"
            >
                Explorar videojuegos
            </RouterLink>
        </div>

        <!-- Contenido del carrito -->
        <div v-else class="cart-layout">

            <section class="cart-products">

                <div class="cart-products-heading">
                    <h2>
                        Productos ({{ totalItems }})
                    </h2>

                    <button
                        class="btn btn-secondary"
                        :disabled="loading"
                        @click="clearCart"
                    >
                        Vaciar carrito
                    </button>
                </div>

                <!-- Productos seleccionados -->
                <article
                    v-for="item in items"
                    :key="item._id"
                    class="cart-item"
                >

                    <div class="cart-item-image">

                        <img
                            v-if="item.image"
                            :src="item.image"
                            :alt="item.title"
                        />

                        <div
                            v-else
                            class="image-placeholder"
                        >
                            <span>GV</span>
                        </div>

                    </div>

                    <div class="cart-item-details">

                        <span class="eyebrow">
                            {{ item.platform }}
                        </span>

                        <h3>{{ item.title }}</h3>

                        <p>
                            ${{ formatPrice(item.price) }}
                            por unidad
                        </p>

                        <div class="quantity-control">

                            <button
                                :disabled="loading ||
                                    item.quantity <= 1"
                                aria-label="Disminuir cantidad"
                                @click="changeQuantity(item, -1)"
                            >
                                −
                            </button>

                            <span>{{ item.quantity }}</span>

                            <button
                                :disabled="loading ||
                                    item.quantity >= item.stock"
                                aria-label="Aumentar cantidad"
                                @click="changeQuantity(item, 1)"
                            >
                                +
                            </button>

                        </div>
                    </div>

                    <div class="cart-item-actions">

                        <strong class="game-price">
                            ${{ formatPrice(
                                item.price * item.quantity
                            ) }}
                        </strong>

                        <button
                            class="btn btn-danger"
                            :disabled="loading"
                            @click="removeItem(item._id)"
                        >
                            Eliminar
                        </button>

                    </div>
                </article>

            </section>

            <!-- Resumen del pedido -->
            <aside class="cart-summary">

                <h2>Resumen del pedido</h2>

                <div class="summary-row">
                    <span>Productos</span>
                    <strong>{{ totalItems }}</strong>
                </div>

                <div class="summary-row">
                    <span>Subtotal</span>
                    <strong>
                        ${{ formatPrice(totalPrice) }}
                    </strong>
                </div>

                <div class="summary-row">
                    <span>Método de pago</span>
                    <span>Simulado</span>
                </div>

                <div class="summary-total">
                    <span>Total</span>
                    <strong>
                        ${{ formatPrice(totalPrice) }}
                    </strong>
                </div>

                <button
                    class="btn btn-primary btn-full"
                    :disabled="loading"
                    @click="handleCheckout"
                >
                    {{ loading
                        ? 'Procesando compra...'
                        : 'Realizar compra simulada' }}
                </button>

                <p class="payment-notice">
                    Proyecto académico. No se realizarán
                    cargos ni pagos con dinero real.
                </p>

            </aside>

        </div>

    </main>
</template>