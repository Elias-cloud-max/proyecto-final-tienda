# TechStore - Contratos de la API

## 1. Configuración general

- Backend: Node.js, Express y Mongoose.
- Frontend: React y Vite.
- Base de datos: MongoDB Atlas.
- Autenticación: JWT y bcryptjs.
- Imágenes: Multer.
- Comunicación: API REST.
- Moneda: pesos dominicanos (RD$).
- Backend: http://localhost:3000
- Frontend: http://localhost:5173

Se recomienda MongoDB Atlas porque el módulo de pedidos utiliza transacciones de MongoDB.

## 2. Modelos de datos

### Usuario

Archivo: `backend/models/Usuario.js`

| Campo | Tipo | Condición |
|---|---|---|
| _id | ObjectId | Automático |
| nombre | String | Obligatorio |
| email | String | Obligatorio y único |
| password | String | Hash con bcryptjs |
| rol | String | cliente o admin |
| fechaRegistro | Date | Automático |

El rol predeterminado es cliente. El registro público no permite crear administradores. La contraseña no se devuelve al frontend.

### Producto

Archivo: `backend/models/Producto.js`

| Campo | Tipo | Condición |
|---|---|---|
| _id | ObjectId | Automático |
| nombre | String | Obligatorio |
| descripcion | String | Obligatorio |
| precio | Number | Mayor que 0 |
| categoria | String | Obligatorio |
| stock | Number | Entero mayor o igual a 0 |
| imagen | String | Ruta de la imagen |
| fechaCreacion | Date | Automático |

Las imágenes subidas por la API se guardan en `backend/uploads/`. Las fotografías iniciales se guardan en `backend/uploads/seed/` y se protegen contra eliminación al editar o borrar productos.

Ejemplo de ruta almacenada:

`/uploads/seed/mouse.jpg`

El frontend utiliza `API_URL` para construir la URL completa de la imagen.

### Pedido

Archivo: `backend/models/Pedido.js`

| Campo | Tipo | Condición |
|---|---|---|
| _id | ObjectId | Automático |
| usuario | ObjectId | Referencia a Usuario |
| items | Array | Productos del pedido |
| total | Number | Calculado por el backend |
| estado | String | pendiente, enviado o entregado |
| fecha | Date | Automático |

Cada elemento de `items` contiene:

| Campo | Tipo |
|---|---|
| producto | ObjectId |
| nombre | String |
| precio | Number |
| cantidad | Number |

El estado inicial del pedido es `pendiente`.

## 3. Endpoints de la API

### Autenticación

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/auth/registro` | Público |
| POST | `/auth/login` | Público |

### Productos

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/productos` | Público |
| GET | `/productos/:id` | Público |
| POST | `/productos` | Administrador |
| PUT | `/productos/:id` | Administrador |
| DELETE | `/productos/:id` | Administrador |

### Pedidos

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/pedidos` | Cliente |
| GET | `/pedidos/mis-pedidos` | Cliente |
| GET | `/pedidos` | Administrador |
| PUT | `/pedidos/:id/estado` | Administrador |

Las rutas administrativas requieren autenticación y autorización mediante el rol `admin`.

Las rutas de creación e historial de pedidos requieren un token válido y el rol `cliente`, verificado en el backend.

## 4. Autenticación

### Registro

`POST /auth/registro`

Petición JSON:

```json
{
  "nombre": "Juan Perez",
  "email": "juan@correo.com",
  "password": "juan123"
}
```

Respuesta: `201 Created`.

El registro crea usuarios con rol `cliente`.

### Inicio de sesión

`POST /auth/login`

Petición JSON:

```json
{
  "email": "juan@correo.com",
  "password": "juan123"
}
```

Respuesta: `200 OK`.

Devuelve un token JWT y los datos públicos del usuario.

### Contenido del JWT

El token contiene el identificador del usuario y su rol.

La duración configurada es de 24 horas.

### Peticiones protegidas

Enviar el encabezado:

```text
Authorization: Bearer TOKEN_JWT
```

El middleware de autenticación coloca los datos verificados del usuario en:

- `req.usuario.id`
- `req.usuario.rol`

Archivos relacionados:

- `backend/middlewares/authMiddleware.js`
- `backend/middlewares/roleMiddleware.js`

## 5. Productos

### Listado

`GET /productos`

Devuelve los productos disponibles.

### Búsqueda y filtro

`GET /productos?buscar=mouse&categoria=accesorios`

Permite buscar por nombre o descripción y filtrar por categoría.

### Detalle

`GET /productos/:id`

Devuelve los datos de un producto específico.

### Crear producto

`POST /productos`

Formato: `multipart/form-data`.

Campos:

- nombre
- descripcion
- precio
- categoria
- stock
- imagen

El nombre del campo de Multer es `imagen`.

Solo los administradores pueden crear productos.

### Actualizar producto

`PUT /productos/:id`

Formato: `multipart/form-data`.

Utiliza los mismos campos de creación. Si no se envía una imagen nueva, se conserva la anterior.

Solo los administradores pueden actualizar productos.

### Eliminar producto

`DELETE /productos/:id`

Solo los administradores pueden eliminar productos.

## 6. Carrito y pedidos

### Carrito de compras

El carrito se administra desde el frontend mediante `CartContext`.

Permite:

- Agregar productos.
- Actualizar cantidades.
- Eliminar productos.
- Calcular el total.
- Consultar la cantidad total de artículos.
- Conservar los productos al recargar la página mediante localStorage.

### Crear pedido

`POST /pedidos`

Requiere autenticación mediante JWT y rol `cliente`.

Petición JSON:

```json
{
  "items": [
    {
      "producto": "ID_PRODUCTO",
      "cantidad": 2
    }
  ]
}
```

El backend realiza las siguientes operaciones:

1. Identifica al usuario autenticado.
2. Valida que existan los productos.
3. Valida que las cantidades sean enteros positivos.
4. Agrupa cantidades de productos repetidos.
5. Comprueba el stock disponible.
6. Obtiene los precios directamente desde MongoDB.
7. Calcula el total.
8. Descuenta el inventario.
9. Crea el pedido con estado `pendiente`.

El proceso utiliza transacciones de MongoDB para mantener la consistencia entre el inventario y la creación del pedido.

Si no existe stock suficiente o los datos son inválidos, se devuelve un error.

El backend no confía en los precios ni en los totales enviados desde el frontend.

### Historial del cliente

`GET /pedidos/mis-pedidos`

Requiere un token válido y rol `cliente`.

Devuelve los pedidos asociados al usuario autenticado, ordenados del más reciente al más antiguo.

### Listado administrativo

`GET /pedidos`

Requiere un usuario autenticado con rol `admin`.

Devuelve todos los pedidos e incluye información del cliente mediante `populate`, sin exponer su contraseña.

### Actualizar estado

`PUT /pedidos/:id/estado`

Requiere rol `admin`.

Petición JSON:

```json
{
  "estado": "enviado"
}
```

Estados permitidos:

- pendiente
- enviado
- entregado

Devuelve un objeto con `mensaje` y `pedido`, que contiene el pedido actualizado.

## 7. Manejo de errores

Formato general:

```json
{
  "mensaje": "Descripcion del error"
}
```

Códigos HTTP utilizados:

| Código | Descripción |
|---|---|
| 200 | Operación exitosa |
| 201 | Recurso creado |
| 400 | Datos inválidos o stock insuficiente |
| 401 | Credenciales incorrectas o token inválido |
| 403 | Permisos insuficientes |
| 404 | Recurso no encontrado |
| 409 | Correo electrónico duplicado |
| 500 | Error interno del servidor |

## 8. Rutas del frontend

| Ruta | Pantalla | Acceso |
|---|---|---|
| `/` | Catálogo | Público |
| `/productos/:id` | Detalle del producto | Público |
| `/registro` | Registro | Público |
| `/login` | Inicio de sesión | Público |
| `/carrito` | Carrito | Público |
| `/mis-pedidos` | Historial de pedidos | Cliente |
| `/admin` | Panel administrativo | Administrador |
| `/admin/productos` | Gestión de productos | Administrador |
| `/admin/pedidos` | Gestión de pedidos | Administrador |

Las rutas privadas del frontend utilizan `ProtectedRoute` para controlar el acceso según el rol.

Para realizar pedidos se requiere iniciar sesión como cliente.

## 9. Contextos de React

### AuthContext

Archivo: `frontend/src/context/AuthContext.jsx`

Responsabilidad principal: autenticación y sesión de usuario.

Valores y funciones:

- usuario
- token
- cargando
- login(email, password)
- logout()
- registro(nombre, email, password)

Claves de localStorage:

- techstore_token
- techstore_usuario

### CartContext

Archivo: `frontend/src/context/CartContext.jsx`

Responsabilidad principal: administración del carrito.

Valores y funciones:

- carrito
- total
- cantidadTotal
- agregarAlCarrito(producto, cantidad)
- quitarDelCarrito(id)
- actualizarCantidad(id, cantidad)
- vaciarCarrito()

Cada elemento del carrito contiene:

- _id
- nombre
- precio
- imagen
- stock
- cantidad

Clave de localStorage:

- techstore_carrito

## 10. Distribución de archivos y responsabilidades

### Módulo 1 - Autenticación

Responsable: Elias Jose Alonzo Mena (20251314).

Rama: `feature/auth`

Backend:

- `models/Usuario.js`
- `controllers/authController.js`
- `routes/authRoutes.js`
- `middlewares/authMiddleware.js`
- `middlewares/roleMiddleware.js`

Frontend:

- `context/AuthContext.jsx`
- `pages/Login.jsx`
- `pages/Registro.jsx`
- `components/Navbar.jsx`
- `components/ProtectedRoute.jsx`

También participa en la coordinación de `app.js` y `App.jsx`.

### Módulo 2 - Productos

Responsable: Felixon Michael Meran Pimentel (20231663).

Rama: `feature/productos`

Backend:

- `models/Producto.js`
- `controllers/productoController.js`
- `routes/productoRoutes.js`
- `middlewares/uploadMiddleware.js`
- `uploads/`

Frontend:

- `pages/Catalogo.jsx`
- `pages/DetalleProducto.jsx`
- `components/ProductoCard.jsx`

### Módulo 3 - Carrito y pedidos

Responsable: Jose Francisco Ramirez Lopez (20231167).

Rama: `feature/pedidos`

Backend:

- `models/Pedido.js`
- `controllers/pedidoController.js`
- `routes/pedidoRoutes.js`

Frontend:

- `context/CartContext.jsx`
- `pages/Carrito.jsx`
- `pages/MisPedidos.jsx`

### Módulo 4 - Administración y documentación

Responsable: Elias Jose Alonzo Mena (20251314).

Rama: `feature/admin`

Frontend:

- `pages/AdminDashboard.jsx`
- `pages/AdminProductos.jsx`
- `pages/AdminPedidos.jsx`

Documentación:

- `README.md`
- `CONTRATOS_API.md`
- Informe final.
- Coordinación del video y archivo ZIP.

Las funcionalidades administrativas de pedidos están implementadas dentro de `pedidoController.js` y `pedidoRoutes.js`, compartiendo estos archivos con el módulo de pedidos.

La administración de productos utiliza los endpoints desarrollados para el módulo de productos.

## 11. Scripts de configuración y datos de prueba

### Reiniciar y cargar datos de prueba

Archivo: `backend/seed.js`

Comando:

```bash
npm run seed
```

El seed verifica que existan las seis fotografías en `backend/uploads/seed/` y solicita escribir el nombre de la base de datos conectada para confirmar el reinicio. Si no coincide, cancela la operación.

**Advertencia:** utilizar exclusivamente una base de datos de pruebas. Al confirmar, se eliminan todos los pedidos, productos y usuarios de esa base de datos. Mediante una transacción se insertan seis productos con fotografías y stock positivo, un administrador y un cliente con contraseñas protegidas mediante bcryptjs. Los pedidos quedan inicialmente vacíos. Se requiere MongoDB Atlas o una instalación compatible con transacciones.

| Producto | Precio (RD$) | Stock | Categoría |
|---|---:|---:|---|
| Monitor 27" HD | 9000 | 9 | computadora |
| Teclado Mecánico | 2500 | 11 | teclado |
| Audífonos Corsair VOID Wireless V2 Blanco | 2800 | 10 | audifonos |
| Mouse Gamer RGB | 1500 | 20 | accesorios |
| Laptop Core i5 | 32500 | 8 | computadora |
| Bocina Bluetooth | 1650 | 15 | audio |

Credenciales de prueba:

- Administrador: `admin@techstore.com` / `TechStoreAdmin2026!`.
- Cliente: `cliente@techstore.com` / `TechStoreCliente2026!`.

### Crear administrador adicional (opcional)

Archivo: `backend/crearAdmin.js`

Comando:

```bash
node crearAdmin.js
```

El script solicita el nombre, correo electrónico y contraseña del administrador.

La contraseña se almacena utilizando bcryptjs.

### Corregir correo de administrador

Archivo: `backend/corregirCorreoAdmin.js`

Permite actualizar el correo electrónico de un administrador mediante un proceso interactivo.

## 12. Servicios compartidos del frontend

### Servicio general de la API

Archivo: `frontend/src/services/api.js`

Exportaciones:

- API_URL
- peticionAPI(ruta, opciones)

La función `peticionAPI` agrega automáticamente el token JWT cuando existe, procesa las respuestas y maneja los errores HTTP.

También admite FormData para la subida de imágenes.

Ejemplo:

```javascript
const productos = await peticionAPI('/productos');
```

Consultar pedidos:

```javascript
const pedidos = await peticionAPI('/pedidos/mis-pedidos');
```

Crear pedido:

```javascript
const pedido = await peticionAPI('/pedidos', {
    method: 'POST',
    body: JSON.stringify({ items })
});
```

Para enviar imágenes mediante FormData no se debe establecer manualmente el encabezado `Content-Type`.

### Protección de rutas

Archivo: `frontend/src/components/ProtectedRoute.jsx`

El componente recibe una propiedad `roles` con los roles permitidos para acceder a una pantalla.

Ejemplo:

```jsx
<ProtectedRoute roles={['admin']}>
    <AdminDashboard />
</ProtectedRoute>
```

### Integración de App.jsx

El archivo `frontend/src/App.jsx` contiene la navegación general, los proveedores de contexto y las rutas públicas y privadas.

Los proveedores `AuthProvider` y `CartProvider` envuelven la aplicación para compartir la sesión y el carrito.

## 13. Reglas de trabajo

- Cada integrante trabaja en su propia rama.
- Realizar commits frecuentes.
- No subir directamente a `main`.
- Integrar los cambios mediante Pull Requests hacia `develop`.
- Integrar los cambios de `develop` hacia `main` siguiendo el flujo acordado.
- No subir archivos `.env` ni carpetas `node_modules`.
- Coordinar modificaciones de `app.js` y `App.jsx`.
- Respetar los nombres de campos y endpoints documentados.
- Utilizar bases de datos individuales para pruebas.
- Avisar al equipo antes de modificar contratos compartidos.

## 14. Middlewares de seguridad

Los middlewares de autenticación y autorización están disponibles para los módulos que requieren protección.

Importaciones:

```javascript
const { verificarToken } = require('../middlewares/authMiddleware');
const { verificarRol } = require('../middlewares/roleMiddleware');
```

Ejemplo de ruta administrativa:

```javascript
router.post(
    '/',
    verificarToken,
    verificarRol('admin'),
    controlador
);
```

Ejemplo de ruta exclusiva de cliente:

```javascript
router.post(
    '/',
    verificarToken,
    verificarRol('cliente'),
    controlador
);
```

El middleware `verificarToken` debe ejecutarse antes de `verificarRol`.

Respuestas de seguridad:

- 401: token ausente, inválido o expirado.
- 403: usuario autenticado sin permisos suficientes.

Los usuarios registrados públicamente siempre reciben el rol `cliente`.
