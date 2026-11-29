import { reactive, computed, watch } from 'vue';
import api from '../services/api';

// Recuperar el carrito almacenado
const getStoredCart = () => {
    try {
        const items = JSON.parse(
            sessionStorage.getItem('gamevault_cart') || '[]'
        );

        return Array.isArray(items) ? items : [];
    } catch {
        return [];
    }
};

// Estado del carrito
const state = reactive({
    items: getStoredCart()
});

// Agregar un videojuego
const addGame = (game) => {
    if (!game.active || game.stock <= 0) {
        return false;
    }

    const existingItem = state.items.find(
        item => item._id === game._id
    );

    if (existingItem) {
        if (existingItem.quantity >= game.stock) {
            return false;
        }

        existingItem.quantity++;
        existingItem.stock = game.stock;
    } else {
        state.items.push({
            _id: game._id,
            title: game.title,
            price: game.price,
            image: game.image,
            platform: game.platform,
            stock: game.stock,
            quantity: 1
        });
    }

    return true;
};

// Actualizar la cantidad de un producto
const updateQuantity = (id, quantity) => {
    const item = state.items.find(
        item => item._id === id
    );

    if (!item || !Number.isInteger(quantity) ||
        quantity < 1 || quantity > item.stock) {
        return false;
    }

    item.quantity = quantity;

    return true;
};

// Eliminar un producto
const removeGame = (id) => {
    state.items = state.items.filter(
        item => item._id !== id
    );
};

// Vaciar el carrito
const clearCart = () => {
    state.items = [];
};

// Calcular la cantidad total de productos
const totalItems = computed(() => {
    return state.items.reduce(
        (total, item) => total + item.quantity, 0
    );
});

// Calcular el importe total
const totalPrice = computed(() => {
    return state.items.reduce(
        (total, item) =>
            total + Math.round(item.price * 100) *
            item.quantity, 0
    ) / 100;
});

// Registrar una compra simulada
const checkout = async () => {
    if (state.items.length === 0) {
        throw new Error('El carrito está vacío');
    }

    const response = await api.post('/orders', {
        items: state.items.map(item => ({
            game: item._id,
            quantity: item.quantity
        }))
    });

    clearCart();

    return response.data;
};

// Conservar el carrito durante la sesión
watch(
    () => state.items,
    (items) => {
        sessionStorage.setItem(
            'gamevault_cart',
            JSON.stringify(items)
        );
    },
    { deep: true }
);

export const cartStore = {
    state,
    addGame,
    updateQuantity,
    removeGame,
    clearCart,
    totalItems,
    totalPrice,
    checkout
};