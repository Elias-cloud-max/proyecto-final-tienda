
# TechStore - Tienda en Línea

Proyecto final de Programación Web Full Stack.

## 1. Descripción

TechStore es una aplicación web de comercio electrónico orientada
a la venta de productos tecnológicos.

La aplicación permite a los clientes registrarse, iniciar sesión,
consultar productos, realizar búsquedas, filtrar por categorías,
gestionar un carrito de compras y realizar pedidos.

También cuenta con un panel administrativo para gestionar productos,
inventario, fotografías y estados de los pedidos.

## 2. Objetivos

- Desarrollar una aplicación web Full Stack.
- Implementar una API REST utilizando Node.js y Express.
- Aplicar el patrón de arquitectura MVC.
- Gestionar información mediante MongoDB y Mongoose.
- Implementar autenticación mediante JWT.
- Proteger las contraseñas utilizando bcryptjs.
- Controlar el acceso mediante roles de usuario.
- Desarrollar una interfaz utilizando React.
- Aplicar buenas prácticas de trabajo colaborativo con Git y GitHub.

## 3. Tecnologías utilizadas

### Backend

- Node.js
- Express
- MongoDB Atlas
- Mongoose
- JSON Web Token (JWT)
- Bcryptjs
- Multer
- Dotenv
- CORS
- Nodemon

### Frontend

- React
- Vite
- React Router DOM
- JavaScript
- HTML5
- CSS3
- Fetch API
- LocalStorage

### Control de versiones

- Git
- GitHub

## 4. Funcionalidades

### Visitantes

- Consultar el catálogo de productos.
- Buscar productos por nombre.
- Filtrar productos por categoría.
- Consultar los detalles de un producto.
- Registrarse como cliente.
- Iniciar sesión.

### Clientes

- Agregar productos al carrito.
- Modificar las cantidades de los productos.
- Eliminar productos del carrito.
- Realizar pedidos.
- Consultar el historial de pedidos.
- Consultar el estado de sus pedidos.
- Cerrar sesión.

### Administradores

- Acceder al panel administrativo.
- Consultar estadísticas generales.
- Registrar productos.
- Modificar productos.
- Eliminar productos.
- Cargar fotografías.
- Gestionar el inventario.
- Consultar los pedidos de los clientes.
- Actualizar el estado de los pedidos.

## 5. Arquitectura del proyecto

El backend utiliza el patrón MVC (Modelo-Vista-Controlador),
separando los modelos de datos, la lógica de negocio y las rutas
de la API.

El frontend funciona como la capa de presentación y consume
los servicios del backend mediante solicitudes HTTP.

## 6. Estructura del proyecto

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
│   ├── seed.js
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── package-lock.json
├── .gitignore
├── CONTRATOS_API.md
└── README.md
```

## 7. Requisitos previos

Para ejecutar el proyecto se necesita:

- Node.js 22.12 o superior, compatible con la versión de Vite.
- NPM.
- Git.
- Una cuenta de MongoDB Atlas o una instalación local de MongoDB.
- Un navegador web.
- Visual Studio Code (opcional).
- Postman (opcional para pruebas de la API).

## 8. Instalación del proyecto

### 8.1. Clonar el repositorio

```bash
git clone https://github.com/Elias-cloud-max/proyecto-final-tienda.git
```

```bash
cd proyecto-final-tienda
```

### 8.2. Instalar el backend

```bash
cd backend
npm install
```

### 8.3. Configurar las variables de entorno

Crear un archivo llamado `.env` dentro de la carpeta `backend`,
utilizando `.env.example` como referencia.

En PowerShell:

```powershell
Copy-Item .env.example .env
```

Configurar las siguientes variables:

```env
PORT=3000
MONGODB_URI=TU_CADENA_DE_CONEXION
JWT_SECRET=TU_CLAVE_SECRETA
```

Descripción de las variables:

| Variable | Descripción |
|----------|-------------|
| PORT | Puerto del servidor backend. |
| MONGODB_URI | Cadena de conexión a MongoDB. |
| JWT_SECRET | Clave secreta utilizada para firmar los tokens JWT. |

Para generar una clave secreta segura se puede utilizar:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

La cadena de conexión debe apuntar a una base de datos de pruebas
autorizada para TechStore.

El archivo `.env` no debe compartirse ni subirse al repositorio.

### 8.4. Cargar los datos iniciales

Desde la carpeta `backend`, ejecutar:

```bash
npm run seed -- --confirmar
```

El seed realiza las siguientes operaciones:

- Verifica la existencia de las fotografías.
- Comprueba que la base de datos esté autorizada.
- Elimina los usuarios, productos y pedidos anteriores.
- Crea seis productos iniciales.
- Crea una cuenta de administrador.
- Crea una cuenta de cliente.
- Cifra las contraseñas mediante bcryptjs.
- Cierra la conexión con MongoDB.

**Advertencia:** este comando elimina los registros existentes.
Debe ejecutarse únicamente en una base de datos de pruebas.

Las bases de datos autorizadas son:

- tienda_auth
- tienda_productos
- tienda_pedidos
- tienda_admin
- tienda_integracion

### 8.5. Iniciar el backend

```bash
npm run dev
```

El servidor estará disponible en:

http://localhost:3000

También se puede iniciar sin Nodemon mediante:

```bash
npm start
```

### 8.6. Instalar el frontend

Abrir una segunda terminal desde la raíz del proyecto:

```bash
cd frontend
npm install
npm run dev
```

La aplicación estará disponible normalmente en:

http://localhost:5173

El backend y el frontend deben permanecer ejecutándose
simultáneamente.

## 9. Credenciales de prueba

Las siguientes cuentas se generan al ejecutar correctamente el seed.

### Administrador

- Correo: admin@techstore.com
- Contraseña: AdminTech2026
- Rol: admin

### Cliente

- Correo: cliente@techstore.com
- Contraseña: ClienteTech2026
- Rol: cliente

Estas credenciales son exclusivamente para fines académicos
y pruebas del sistema.

## 10. Documentación de la API REST

URL base:

```text
http://localhost:3000
```

### Autenticación

| Método | Endpoint | Descripción | Acceso |
|--------|----------|-------------|--------|
| POST | /auth/registro | Registrar un usuario. | Público |
| POST | /auth/login | Iniciar sesión. | Público |

### Productos

| Método | Endpoint | Descripción | Acceso |
|--------|----------|-------------|--------|
| GET | /productos | Consultar productos. | Público |
| GET | /productos/:id | Consultar un producto. | Público |
| POST | /productos | Crear un producto. | Admin |
| PUT | /productos/:id | Actualizar un producto. | Admin |
| DELETE | /productos/:id | Eliminar un producto. | Admin |

### Pedidos

| Método | Endpoint | Descripción | Acceso |
|--------|----------|-------------|--------|
| POST | /pedidos | Crear un pedido. | Cliente |
| GET | /pedidos/mis-pedidos | Consultar pedidos propios. | Cliente |
| GET | /pedidos | Consultar todos los pedidos. | Admin |
| PUT | /pedidos/:id/estado | Actualizar el estado de un pedido. | Admin |

## 11. Ejemplos de solicitudes

### Registrar un usuario

POST /auth/registro

```json
{
  "nombre": "Juan Perez",
  "email": "juan@correo.com",
  "password": "juan123"
}
```

### Iniciar sesión

POST /auth/login

```json
{
  "email": "cliente@techstore.com",
  "password": "ClienteTech2026"
}
```

### Buscar productos

```text
GET /productos?buscar=mouse
```

### Filtrar productos

```text
GET /productos?categoria=accesorios
```

### Crear un producto

POST /productos

La solicitud utiliza multipart/form-data con los campos:

| Campo | Ejemplo |
|-------|---------|
| nombre | Mouse Gamer RGB |
| descripcion | Mouse con iluminación RGB |
| precio | 1800 |
| categoria | accesorios |
| stock | 20 |
| imagen | Archivo de imagen |

Requiere un token de administrador.

### Crear un pedido

POST /pedidos

```json
{
  "items": [
    {
      "producto": "ID_DEL_PRODUCTO",
      "cantidad": 2
    }
  ]
}
```

Requiere un token de cliente.

### Actualizar el estado de un pedido

PUT /pedidos/:id/estado

```json
{
  "estado": "enviado"
}
```

Requiere un token de administrador.

## 12. Autenticación y seguridad

La aplicación utiliza JSON Web Token (JWT) para autenticar
las solicitudes a las rutas protegidas.

El token debe enviarse mediante el encabezado:

```text
Authorization: Bearer TOKEN
```

Las principales medidas de seguridad contempladas son:

- Contraseñas cifradas mediante bcryptjs.
- Tokens JWT con tiempo de expiración.
- Protección de rutas mediante middlewares.
- Control de acceso según el rol del usuario.
- Validación de los datos recibidos.
- Restricción de operaciones administrativas.
- Protección de las variables de entorno.
- Validación de precios y existencias desde el backend.
- Restricción de los clientes a sus propios pedidos.

## 13. Modelos de datos

### Usuario

- Nombre.
- Correo electrónico.
- Contraseña cifrada.
- Rol.
- Fecha de registro.

### Producto

- Nombre.
- Descripción.
- Precio.
- Categoría.
- Stock.
- Imagen.
- Fecha de creación.

### Pedido

- Usuario.
- Productos solicitados.
- Cantidades.
- Precios.
- Total.
- Estado.
- Fecha.

Los estados disponibles para los pedidos son:

- pendiente
- enviado
- entregado

## 14. Gestión de fotografías

Las fotografías de los productos se almacenan en la carpeta:

```text
backend/uploads/
```

El backend utiliza Multer para gestionar la carga de archivos
y Express para servir las imágenes.

Las fotografías iniciales del seed se encuentran en:

```text
backend/uploads/seed/
```

## 15. Códigos de respuesta HTTP

| Código | Descripción |
|--------|-------------|
| 200 | Solicitud realizada correctamente. |
| 201 | Recurso creado correctamente. |
| 400 | Datos incorrectos o solicitud inválida. |
| 401 | Usuario no autenticado. |
| 403 | Usuario sin permisos suficientes. |
| 404 | Recurso no encontrado. |
| 409 | Conflicto con un registro existente. |
| 500 | Error interno del servidor. |

## 16. Trabajo colaborativo

El proyecto utiliza Git y GitHub para gestionar el código fuente
y facilitar el trabajo colaborativo.

### Ramas del proyecto

| Rama | Propósito |
|------|-----------|
| main | Versión estable del proyecto. |
| develop | Integración de funcionalidades. |
| feature/auth | Autenticación y usuarios. |
| feature/productos | Productos y catálogo. |
| feature/pedidos | Carrito y pedidos. |
| feature/admin | Panel administrativo y documentación. |

Cada integrante desarrolla sus funcionalidades en su rama
correspondiente y realiza commits de sus avances.

Las funcionalidades se integran mediante Pull Requests.

## 17. Integrantes y distribución del trabajo

### Elias Jose Alonzo Mena - 2025-1314

Responsabilidades:

- Configuración inicial del proyecto.
- Configuración del repositorio.
- Configuración de MongoDB.
- Autenticación y gestión de usuarios.
- Implementación de JWT.
- Middlewares de autenticación y autorización.
- Registro e inicio de sesión.
- Navegación y protección de rutas.
- Panel administrativo.
- Administración de productos desde el frontend.
- Administración de pedidos.
- Implementación del seed.
- Documentación e integración del proyecto.

### Integrante 2 - Pendiente de completar nombre y matrícula

Responsabilidades:

- Modelo de productos.
- Controlador y rutas de productos.
- CRUD de productos.
- Carga de fotografías mediante Multer.
- Catálogo de productos.
- Búsqueda y filtrado.
- Detalles de productos.

### Integrante 3 - Pendiente de completar nombre y matrícula

Responsabilidades:

- Modelo de pedidos.
- Controlador y rutas de pedidos del cliente.
- Carrito de compras.
- Persistencia del carrito.
- Validación de precios y stock.
- Creación de pedidos.
- Historial de pedidos del cliente.

## 18. Enlaces del proyecto

### Repositorio de GitHub

https://github.com/Elias-cloud-max/proyecto-final-tienda

### Video demostrativo

Pendiente de grabación.

## 19. Información académica

- Institución: Instituto Tecnológico de las Américas (ITLA).
- Carrera: Desarrollo de Software.
- Asignatura: Programación Web Full Stack.
- Profesor: Luis Soto.
- Proyecto: TechStore - Tienda en Línea.

## 20. Estado del proyecto

Actualmente en desarrollo e integración.

Las funcionalidades descritas representan el alcance del proyecto.
Las pruebas finales se realizarán después de integrar todos
los módulos.

Proyecto desarrollado con fines académicos.
