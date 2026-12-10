# TechStore - Tienda en Línea

Proyecto final de Programación Web Full Stack.

## 1. Descripción

TechStore es una aplicación web de comercio electrónico que permite a los usuarios registrarse, iniciar sesión, consultar productos, administrar un carrito de compras y realizar pedidos.

También cuenta con un panel administrativo para gestionar productos y actualizar el estado de los pedidos.

## 2. Tecnologías utilizadas

- Node.js
- Express
- MongoDB Atlas
- Mongoose
- React
- Vite
- JWT (JSON Web Token)
- Bcryptjs
- Multer
- Git y GitHub

## 3. Distribución del trabajo

- **Integrante 1:** Autenticación, usuarios y configuración general.
- **Integrante 2:** Gestión de productos y catálogo.
- **Integrante 3:** Carrito de compras y pedidos.
- **Integrante 4:** Panel administrativo y documentación.

## 4. Requisitos previos

Antes de instalar el proyecto, se necesita:

- Node.js y npm instalados.
- Una cuenta de MongoDB Atlas.
- Acceso al repositorio del proyecto.

Se recomienda utilizar MongoDB Atlas porque el módulo de pedidos utiliza transacciones de MongoDB.

## 5. Configuración de MongoDB Atlas

1. Crear una cuenta en MongoDB Atlas.
2. Crear un clúster.
3. Crear un usuario de base de datos con contraseña.
4. Configurar el acceso de red para permitir la conexión desde el equipo.
5. Obtener la cadena de conexión (Connection String).

La cadena de conexión debe colocarse en la variable `MONGODB_URI` del archivo `.env`.

## 6. Instalación del backend

Abrir una terminal en la carpeta `backend`:

```bash
cd backend
npm install
```

Crear un archivo llamado `.env` tomando como referencia `.env.example`.

Configurar las siguientes variables:

```env
PORT=3000
MONGODB_URI=TU_CADENA_DE_CONEXION_DE_MONGODB_ATLAS
JWT_SECRET=TU_CLAVE_SECRETA
```

Reemplazar los valores de ejemplo por los datos correspondientes. No compartir ni subir el archivo `.env` a GitHub.

### 6.1. Cargar productos de prueba

Desde la carpeta `backend`, ejecutar:

```bash
npm run seed
```

Este comando carga cinco productos de prueba en la base de datos. Utiliza operaciones de actualización con inserción cuando el producto no existe, por lo que no elimina los productos existentes.

### 6.2. Crear el administrador

Desde la carpeta `backend`, ejecutar:

```bash
node crearAdmin.js
```

El programa solicitará el nombre, correo electrónico y contraseña del administrador.

La contraseña se almacena utilizando cifrado hash mediante Bcryptjs.

### 6.3. Iniciar el backend

Ejecutar:

```bash
npm run dev
```

Servidor backend:

http://localhost:3000

## 7. Instalación del frontend

Abrir otra terminal en la carpeta `frontend`:

```bash
cd frontend
npm install
npm run dev
```

Aplicación frontend:

http://localhost:5173

## 8. Principales rutas de la API

### Autenticación

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/auth/registro` | Registrar un cliente |
| POST | `/auth/login` | Iniciar sesión |

### Productos

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/productos` | Consultar productos |
| GET | `/productos/:id` | Consultar un producto |
| POST | `/productos` | Crear producto (administrador) |
| PUT | `/productos/:id` | Actualizar producto (administrador) |
| DELETE | `/productos/:id` | Eliminar producto (administrador) |

El catálogo permite realizar búsquedas por nombre y filtrar por categoría.

### Pedidos

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/pedidos` | Crear un pedido |
| GET | `/pedidos/mis-pedidos` | Consultar historial del cliente |
| GET | `/pedidos/admin` | Consultar todos los pedidos (administrador) |
| PATCH | `/pedidos/admin/:id/estado` | Actualizar estado de un pedido (administrador) |

Las rutas protegidas requieren un token JWT válido en la cabecera de autorización.

## 9. Funcionalidades principales

- Registro e inicio de sesión de usuarios.
- Autenticación mediante JWT.
- Contraseñas protegidas con Bcryptjs.
- Roles de cliente y administrador.
- Catálogo de productos con búsqueda y filtros.
- Gestión de productos con imágenes.
- Carrito de compras.
- Creación de pedidos.
- Validación y descuento de inventario.
- Historial de pedidos del cliente.
- Panel administrativo.
- Actualización del estado de los pedidos.

## 10. Estructura general del proyecto

```text
proyecto-final-tienda/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── .env.example
│   ├── app.js
│   ├── crearAdmin.js
│   ├── corregirCorreoAdmin.js
│   └── seed.js
├── frontend/
│   ├── public/
│   └── src/
├── .gitignore
├── README.md
└── CONTRATOS_API.md
```

## 11. Repositorio

El proyecto se desarrolla utilizando Git y GitHub, con ramas de trabajo para los integrantes y solicitudes de integración (Pull Requests) hacia la rama `develop`.

## 12. Estado del proyecto

Proyecto final de Programación Web Full Stack.