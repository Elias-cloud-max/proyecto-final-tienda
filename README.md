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

| Integrante | Matrícula | Responsabilidades |
|---|---|---|
| Elias Jose Alonzo Mena | 20251314 | Autenticación, usuarios, configuración general, panel administrativo y documentación (módulos 1 y 4). |
| Felixon Michael Meran Pimentel | 20231663 | Gestión de productos, imágenes y catálogo (módulo 2). |
| Jose Francisco Ramirez Lopez | 20231167 | Carrito de compras, pedidos e inventario (módulo 3). |

## 4. Requisitos previos

- Node.js y npm instalados.
- Una cuenta de MongoDB Atlas.
- Acceso a Internet.

Se recomienda utilizar MongoDB Atlas porque el módulo de pedidos utiliza transacciones de MongoDB.

## 5. Configuración de MongoDB Atlas

1. Crear una cuenta en MongoDB Atlas.
2. Crear un clúster.
3. Crear un usuario de base de datos.
4. Configurar el acceso de red.
5. Obtener la cadena de conexión (Connection String).

La cadena de conexión debe colocarse en la variable `MONGODB_URI` del archivo `.env`.

## 6. Instalación del backend

Abrir una terminal en la carpeta principal del proyecto y ejecutar:

```bash
cd backend
npm install
```

Crear un archivo `.env` tomando como referencia `.env.example`.

Configurar las variables:

```env
PORT=3000
MONGODB_URI=TU_CADENA_DE_CONEXION
JWT_SECRET=TU_CLAVE_SECRETA
```

No compartir ni subir el archivo `.env` a GitHub.

### 6.1. Cargar datos de prueba

Desde la carpeta `backend`, ejecutar:

```bash
npm run seed
```

El seed verifica que existan las seis fotografías en `backend/uploads/seed/` y solicita escribir el nombre de la base de datos conectada para confirmar el reinicio. Si no coincide, cancela la operación.

**Advertencia:** utilizar exclusivamente una base de datos de pruebas. Al confirmar, se eliminan todos los pedidos, productos y usuarios de esa base de datos. Mediante una transacción se insertan seis productos con fotografías y stock positivo, un administrador y un cliente con contraseñas protegidas mediante bcryptjs. Los pedidos quedan inicialmente vacíos. Se requiere MongoDB Atlas o una instalación compatible con transacciones.

### 6.2. Credenciales de prueba

**Administrador**

- Correo: `admin@techstore.com`
- Contraseña: `TechStoreAdmin2026!`

**Cliente**

- Correo: `cliente@techstore.com`
- Contraseña: `TechStoreCliente2026!`

Estas cuentas se crean al confirmar el seed. Son exclusivamente para pruebas.

### 6.3. Iniciar el backend

```bash
npm run dev
```

Servidor backend: http://localhost:3000

## 7. Instalación del frontend

Abrir otra terminal desde la carpeta principal del proyecto:

```bash
cd frontend
npm install
npm run dev
```

Aplicación frontend: http://localhost:5173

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
| POST | `/pedidos` | Crear un pedido (cliente) |
| GET | `/pedidos/mis-pedidos` | Consultar historial del cliente |
| GET | `/pedidos` | Consultar todos los pedidos (administrador) |
| PUT | `/pedidos/:id/estado` | Actualizar estado de un pedido (administrador) |

Las rutas protegidas requieren un token JWT válido en la cabecera de autorización.

## 9. Funcionalidades principales

- Registro e inicio de sesión.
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
│   │   └── seed/
│   ├── .env.example
│   ├── app.js
│   ├── crearAdmin.js
│   ├── corregirCorreoAdmin.js
│   ├── seed.js
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   └── package.json
├── .gitignore
├── README.md
└── CONTRATOS_API.md
```

## 11. Repositorio

Repositorio: https://github.com/Elias-cloud-max/proyecto-final-tienda

El proyecto se desarrolla utilizando Git y GitHub, con ramas de trabajo para los integrantes y solicitudes de integración (Pull Requests) hacia la rama `develop`.

## 12. Estado del proyecto

Correcciones de código y documentación aplicadas. La versión corregida fue probada funcionalmente; la verificación final de la rama de integración está pendiente.
