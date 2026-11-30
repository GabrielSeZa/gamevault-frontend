
# GameVault - Frontend

## Descripción

GameVault es una aplicación web de comercio electrónico de videojuegos desarrollada como proyecto académico de la carrera de Ingeniería en Software de la Universidad Politécnica Salesiana.

El frontend proporciona una interfaz interactiva que permite explorar videojuegos, gestionar un carrito de compras, realizar compras simuladas y administrar el catálogo mediante diferentes roles de usuario.

## Tecnologías utilizadas

- Vue.js 3
- Vite
- Vue Router
- Axios
- JavaScript
- HTML5
- CSS3
- Netlify

## Funcionalidades principales

- Catálogo interactivo de videojuegos.
- Búsqueda de productos por nombre.
- Filtros por plataforma y género.
- Gestión del carrito de compras.
- Autenticación de clientes y administradores.
- Compras simuladas.
- Historial de pedidos.
- Panel de administración.
- Gestión de productos, precios e inventario.
- Administración del estado de los pedidos.
- Diseño adaptable a dispositivos móviles.

## Estructura del proyecto

```text
gamevault-frontend/
├── public/
│   └── _redirects
├── src/
│   ├── router/
│   ├── services/
│   ├── views/
│   ├── App.vue
│   ├── main.js
│   └── style.css
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

## Requisitos previos

- Node.js compatible con la versión de Vite.
- npm
- Git
- Backend de GameVault disponible.

## Instalación

Clonar el repositorio:

```bash
git clone https://github.com/GabrielSeZa/gamevault-frontend.git
```

Ingresar al directorio:

```bash
cd gamevault-frontend
```

Instalar las dependencias:

```bash
npm ci
```

## Variables de entorno

Crear un archivo `.env` en la raíz del proyecto.

Para desarrollo local:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

Para utilizar la API publicada:

```env
VITE_API_URL=https://gamevault-backend-production-83434b67.up.railway.app/api/v1
```

Esta variable permite establecer la comunicación entre el frontend y el backend.

Las variables con el prefijo VITE_ son públicas en el código compilado y no deben contener credenciales confidenciales.

## Ejecución local

```bash
npm run dev
```

La aplicación estará disponible normalmente en:

http://localhost:5173

## Compilación para producción

```bash
npm run build
```

Los archivos compilados se generan en el directorio `dist`.

Para visualizar localmente la compilación:

```bash
npm run preview
```

## Roles de usuario

### Visitante

- Consultar el catálogo.
- Buscar y filtrar videojuegos.
- Agregar productos al carrito.

### Cliente

- Iniciar sesión.
- Realizar compras simuladas.
- Consultar el historial de pedidos.

### Administrador

- Registrar y editar videojuegos.
- Administrar precios y existencias.
- Retirar productos del catálogo.
- Gestionar el estado de los pedidos.
- Consultar estadísticas de la tienda.

## Seguridad

- Autenticación mediante tokens JWT.
- Protección de rutas mediante Vue Router.
- Control de acceso según el rol del usuario.
- Gestión de sesión mediante sessionStorage.
- Comunicación HTTPS en producción.
- Validación de permisos administrativos desde el backend.

## Despliegue en Netlify

El frontend se encuentra publicado mediante la integración de Netlify con GitHub.

Configuración de despliegue:

- Rama: main.
- Comando de compilación: npm run build.
- Directorio de publicación: dist.
- Visibilidad: pública.
- Despliegue automático: habilitado.

Para garantizar el funcionamiento de las rutas internas se utiliza el archivo `public/_redirects`:

```text
/* /index.html 200
```

Esta configuración permite actualizar las páginas internas sin generar errores 404 relacionados con la navegación de Vue Router.

## Evaluación del rendimiento

La aplicación fue evaluada mediante Lighthouse, obteniendo los siguientes resultados de rendimiento:

- Evaluación móvil: 97/100.
- Evaluación de escritorio: 99/100.

Estas puntuaciones corresponden a las condiciones específicas de las pruebas realizadas y pueden variar.

## Enlaces del proyecto

### Aplicación publicada

https://gamevault-frontend-ftxm.netlify.app

### Backend en producción

https://gamevault-backend-production-83434b67.up.railway.app

### Repositorio del backend

https://github.com/GabrielSeZa/gamevault-backend

### Estado del servidor

https://gamevault-backend-production-83434b67.up.railway.app/health

## Mejoras futuras

- Incorporación de imágenes para los videojuegos.
- Registro de nuevos clientes.
- Optimización del posicionamiento SEO.
- Implementación de pruebas automatizadas.
- Mejoras de accesibilidad y experiencia de usuario.
- Ampliación del catálogo de productos.

## Autor

Gabriel Alberto Serrano Zaldúa

- Universidad Politécnica Salesiana
- Carrera: Ingeniería en Software
- Asignatura: Aplicaciones Web
- Año: 2026

## Finalidad académica

GameVault fue desarrollado con fines educativos. Las compras realizadas dentro de la plataforma son simuladas y no representan transacciones monetarias reales.
