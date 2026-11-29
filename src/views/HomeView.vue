<script setup>
import { ref, computed, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import api from '../services/api';
import { cartStore } from '../stores/cart';

const games = ref([]);
const loading = ref(true);
const error = ref('');
const notification = ref('');

const search = ref('');
const selectedPlatform = ref('');
const selectedGenre = ref('');

// Obtener los videojuegos desde la API
const loadGames = async () => {
    loading.value = true;
    error.value = '';

    try {
        const response = await api.get('/games');
        games.value = response.data.data;
    } catch (err) {
        error.value = 'No se pudo cargar el catálogo.';
    } finally {
        loading.value = false;
    }
};

// Plataformas disponibles
const platforms = computed(() => {
    return [...new Set(
        games.value.map(game => game.platform)
    )].sort();
});

// Géneros disponibles
const genres = computed(() => {
    return [...new Set(
        games.value.map(game => game.genre)
    )].sort();
});

// Filtrar videojuegos
const filteredGames = computed(() => {
    return games.value.filter(game => {
        const matchesSearch = game.title
            .toLowerCase()
            .includes(search.value.toLowerCase().trim());

        const matchesPlatform =
            !selectedPlatform.value ||
            game.platform === selectedPlatform.value;

        const matchesGenre =
            !selectedGenre.value ||
            game.genre === selectedGenre.value;

        return matchesSearch &&
            matchesPlatform &&
            matchesGenre;
    });
});

// Limpiar filtros
const clearFilters = () => {
    search.value = '';
    selectedPlatform.value = '';
    selectedGenre.value = '';
};

// Agregar al carrito
let notificationTimer;

const addToCart = (game) => {
    const added = cartStore.addGame(game);

    notification.value = added
        ? `${game.title} agregado al carrito`
        : 'No hay más unidades disponibles';

    clearTimeout(notificationTimer);

    notificationTimer = setTimeout(() => {
        notification.value = '';
    }, 3000);
};

// Formatear precios
const formatPrice = (price) => {
    return Number(price).toFixed(2);
};

onMounted(loadGames);
</script>

<template>
    <main class="home-view">

        <!-- Encabezado principal -->
        <section class="hero">
            <div class="hero-content">

                <span class="hero-tag">
                    TU UNIVERSO GAMER
                </span>

                <h1>
                    Tu próxima aventura
                    <span>comienza aquí.</span>
                </h1>

                <p>
                    Descubre videojuegos increíbles,
                    explora nuevos mundos y construye
                    tu colección con GameVault.
                </p>

                <a href="#catalogo" class="btn btn-primary">
                    Explorar catálogo
                </a>

            </div>

            <div class="hero-brand">
                <span>GV</span>
                <h2>GAMEVAULT</h2>
                <p>PLAY WITHOUT LIMITS</p>
            </div>
        </section>

        <!-- Catálogo -->
        <section id="catalogo" class="catalog-section">

            <div class="section-heading">
                <div>
                    <span class="eyebrow">EXPLORA</span>
                    <h2>Catálogo de videojuegos</h2>
                    <p>
                        Encuentra tu próxima aventura.
                    </p>
                </div>

                <span class="results-count">
                    {{ filteredGames.length }} videojuegos
                </span>
            </div>

            <!-- Buscador y filtros -->
            <div class="catalog-filters">

                <input
                    v-model="search"
                    type="search"
                    placeholder="Buscar videojuegos..."
                    aria-label="Buscar videojuegos"
                />

                <select v-model="selectedPlatform"
                    aria-label="Filtrar por plataforma">
                    <option value="">
                        Todas las plataformas
                    </option>

                    <option
                        v-for="platform in platforms"
                        :key="platform"
                        :value="platform"
                    >
                        {{ platform }}
                    </option>
                </select>

                <select v-model="selectedGenre"
                    aria-label="Filtrar por género">
                    <option value="">
                        Todos los géneros
                    </option>

                    <option
                        v-for="genre in genres"
                        :key="genre"
                        :value="genre"
                    >
                        {{ genre }}
                    </option>
                </select>

                <button
                    class="btn btn-secondary"
                    @click="clearFilters"
                >
                    Limpiar filtros
                </button>

            </div>

            <!-- Estado de carga -->
            <div v-if="loading" class="state-message">
                Cargando videojuegos...
            </div>

            <!-- Mensaje de error -->
            <div v-else-if="error" class="state-message">
                <p>{{ error }}</p>

                <button
                    class="btn btn-primary"
                    @click="loadGames"
                >
                    Reintentar
                </button>
            </div>

            <!-- Catálogo vacío -->
            <div
                v-else-if="filteredGames.length === 0"
                class="state-message"
            >
                No se encontraron videojuegos.
            </div>

            <!-- Tarjetas de videojuegos -->
            <div v-else class="game-grid">

                <article
                    v-for="game in filteredGames"
                    :key="game._id"
                    class="game-card"
                >

                    <div class="game-image">

                        <img
                            v-if="game.image"
                            :src="game.image"
                            :alt="game.title"
                            loading="lazy"
                        />

                        <div v-else class="image-placeholder">
                            <span>GV</span>
                            <p>{{ game.title }}</p>
                        </div>

                        <span
                            v-if="game.featured"
                            class="featured-badge"
                        >
                            Destacado
                        </span>

                    </div>

                    <div class="game-content">

                        <div class="game-tags">
                            <span>{{ game.platform }}</span>
                            <span>{{ game.genre }}</span>
                        </div>

                        <h3>{{ game.title }}</h3>

                        <p class="game-developer">
                            {{ game.developer }}
                        </p>

                        <p class="game-description">
                            {{ game.description }}
                        </p>

                        <div class="game-info">

                            <strong class="game-price">
                                ${{ formatPrice(game.price) }}
                            </strong>

                            <span
                                :class="game.stock > 0
                                    ? 'stock-available'
                                    : 'stock-unavailable'"
                            >
                                {{ game.stock > 0
                                    ? `${game.stock} disponibles`
                                    : 'Agotado' }}
                            </span>

                        </div>

                        <button
                            class="btn btn-primary btn-full"
                            :disabled="game.stock <= 0"
                            @click="addToCart(game)"
                        >
                            {{ game.stock > 0
                                ? 'Agregar al carrito'
                                : 'Sin existencias' }}
                        </button>

                    </div>
                </article>

            </div>
        </section>

        <!-- Notificación del carrito -->
        <div
            v-if="notification"
            class="toast-notification"
            role="status"
        >
            {{ notification }}

            <RouterLink to="/cart">
                Ver carrito
            </RouterLink>
        </div>

    </main>
</template>