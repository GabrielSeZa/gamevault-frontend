import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import './style.css';

// Crear la aplicación Vue
const app = createApp(App);

// Integrar Vue Router
app.use(router);

// Montar la aplicación
app.mount('#app');