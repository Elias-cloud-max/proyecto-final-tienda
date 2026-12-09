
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

## 2. Modelos de datos

### Usuario

Archivo: backend/models/Usuario.js

| Campo | Tipo | Condición |
|---|---|---|
| _id | ObjectId | Automático |
| nombre | String | Obligatorio |
| email | String | Obligatorio y único |
| password | String | Hash con bcryptjs |
| rol | String | cliente o admin |
| fechaRegistro | Date | Automático |

El rol predeterminado será cliente.
El registro público no permitirá crear administradores.
La contraseña nunca se devolverá al frontend.

### Producto

Archivo: backend/models/Producto.js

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

Las imágenes se guardarán en backend/uploads.

Ejemplo de ruta almacenada:

/uploads/mouse.jpg

El frontend construirá la URL completa utilizando API_URL.

### Pedido

Archivo: backend/models/Pedido.js

| Campo | Tipo | Condición |
|---|---|---|
| _id | ObjectId | Automático |
| usuario | ObjectId | Referencia a Usuario |
| items | Array | Productos del pedido |
| total | Number | Calculado por el backend |
| estado | String | pendiente, enviado o entregado |
| fecha | Date | Automático |

Cada elemento de items tendrá:

| Campo | Tipo |
|---|---|
| producto | ObjectId |
| nombre | String |
| precio | Number |
| cantidad | Number |

El estado inicial será pendiente.

## 3. Endpoints de la API

| Método | Ruta | Acceso |
|---|---|---|
| POST | /auth/registro | Público |
| POST | /auth/login | Público |
| GET | /productos | Público |
| GET | /productos/:id | Público |
| POST | /productos | Admin |
| PUT | /productos/:id | Admin |
| DELETE | /productos/:id | Admin |
| POST | /pedidos | Cliente |
| GET | /pedidos/mis-pedidos | Cliente |
| GET | /pedidos | Admin |
| PUT | /pedidos/:id/estado | Admin |

## 4. Autenticación

### Registro

POST /auth/registro

Petición JSON:

{
    "nombre": "Juan Perez",
    "email": "juan@correo.com",
    "password": "juan123"
}

Respuesta: 201 Created

{
    "mensaje": "Usuario registrado correctamente"
}

### Inicio de sesión

POST /auth/login

Petición JSON:

{
    "email": "juan@correo.com",
    "password": "juan123"
}

Respuesta: 200 OK

{
    "token": "TOKEN_JWT",
    "usuario": {
        "_id": "ID_USUARIO",
        "nombre": "Juan Perez",
        "email": "juan@correo.com",
        "rol": "cliente"
    }
}

### Contenido del JWT

{
    "id": "ID_USUARIO",
    "rol": "cliente"
}

Duración propuesta del token: 24 horas.

### Peticiones protegidas

Enviar el encabezado:

Authorization: Bearer TOKEN_JWT

El middleware de autenticación colocará los datos
verificados del usuario en req.usuario.

Ejemplo:

req.usuario.id
req.usuario.rol

## 5. Productos

### Listado

GET /productos

Devuelve un arreglo de productos.

### Búsqueda y filtro

GET /productos?buscar=mouse&categoria=accesorios

### Detalle

GET /productos/:id

Devuelve un objeto con los datos del producto.

### Crear producto

POST /productos

Formato: multipart/form-data

Campos:

- nombre
- descripcion
- precio
- categoria
- stock
- imagen (archivo)

El nombre del campo de Multer será imagen.

Devuelve el producto creado con código 201.

### Actualizar producto

PUT /productos/:id

Formato: multipart/form-data

Utiliza los mismos campos de creación.

Si no se envía una nueva imagen, se conserva
la imagen anterior.

Devuelve el producto actualizado con código 200.

### Eliminar producto

DELETE /productos/:id

Respuesta:

{
    "mensaje": "Producto eliminado correctamente"
}

## 6. Carrito y pedidos

### Crear pedido

POST /pedidos

Petición JSON:

{
    "items": [
        {
            "producto": "ID_PRODUCTO",
            "cantidad": 2
        }
    ]
}

El backend debe:

- Identificar al usuario mediante el token.
- Validar que existan los productos.
- Validar que las cantidades sean enteros positivos.
- Validar el stock disponible de todos los productos.
- Agrupar cantidades de productos repetidos.
- Obtener los precios desde MongoDB.
- Calcular el total.
- Descontar el stock.
- Crear el pedido con estado pendiente.

Si no existe stock suficiente, devolver código 400.

No se debe confiar en los precios ni totales
enviados desde el frontend.

Respuesta: 201 Created con el pedido creado.

### Historial del cliente

GET /pedidos/mis-pedidos

Devuelve un arreglo con los pedidos del usuario
autenticado, ordenados del más reciente al más antiguo.

### Listado administrativo

GET /pedidos

Devuelve un arreglo con todos los pedidos.

Incluir nombre y email del cliente mediante populate,
sin incluir su contraseña.

### Actualizar estado

PUT /pedidos/:id/estado

Petición JSON:

{
    "estado": "enviado"
}

Estados permitidos:

- pendiente
- enviado
- entregado

Respuesta: 200 OK con el pedido actualizado.

## 7. Manejo de errores

Formato general:

{
    "mensaje": "Descripcion del error"
}

Códigos HTTP:

- 200: Operación exitosa.
- 201: Recurso creado.
- 400: Datos inválidos o stock insuficiente.
- 401: Credenciales incorrectas o token inválido.
- 403: Permisos insuficientes.
- 404: Recurso no encontrado.
- 409: Correo electrónico duplicado.
- 500: Error interno del servidor.

## 8. Rutas del frontend

| Ruta | Pantalla | Acceso |
|---|---|---|
| / | Catálogo | Público |
| /productos/:id | Detalle | Público |
| /registro | Registro | Público |
| /login | Inicio de sesión | Público |
| /carrito | Carrito | Público |
| /mis-pedidos | Historial | Cliente |
| /admin | Panel administrativo | Admin |
| /admin/productos | Gestión de productos | Admin |
| /admin/pedidos | Gestión de pedidos | Admin |

Para realizar un pedido se requiere iniciar sesión
como cliente.

Las rutas protegidas deben redirigir al login
cuando no exista una sesión válida.

## 9. Contextos de React

### AuthContext

Archivo: frontend/src/context/AuthContext.jsx

Responsabilidad: Integrante 1.

Valores y funciones compartidas:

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

Archivo: frontend/src/context/CartContext.jsx

Responsabilidad: Integrante 3.

Valores y funciones compartidas:

- carrito
- total
- cantidadTotal
- agregarAlCarrito(producto, cantidad)
- quitarDelCarrito(id)
- actualizarCantidad(id, cantidad)
- vaciarCarrito()

Cada elemento del carrito tendrá:

- _id
- nombre
- precio
- imagen
- stock
- cantidad

Clave de localStorage:

- techstore_carrito

El carrito debe conservarse al recargar la página.

## 10. Distribución de archivos

### Integrante 1 - Autenticación

Rama: feature/auth

Backend:

- models/Usuario.js
- controllers/authController.js
- routes/authRoutes.js
- middlewares/authMiddleware.js
- middlewares/roleMiddleware.js

Frontend:

- context/AuthContext.jsx
- pages/Login.jsx
- pages/Registro.jsx
- components/Navbar.jsx
- components/ProtectedRoute.jsx

También coordina app.js y App.jsx.

### Integrante 2 - Productos

Rama: feature/productos

Backend:

- models/Producto.js
- controllers/productoController.js
- routes/productoRoutes.js
- middlewares/uploadMiddleware.js
- uploads/

Frontend:

- pages/Catalogo.jsx
- pages/DetalleProducto.jsx
- components/ProductoCard.jsx

Coordina los estilos generales del catálogo.

### Integrante 3 - Carrito y pedidos

Rama: feature/pedidos

Backend:

- models/Pedido.js
- controllers/pedidoController.js
- routes/pedidoRoutes.js

Frontend:

- context/CartContext.jsx
- pages/Carrito.jsx
- pages/MisPedidos.jsx

### Integrante 4 - Administración

Rama: feature/admin

Backend:

- controllers/adminPedidoController.js
- routes/adminPedidoRoutes.js
- seed.js

Frontend:

- pages/Admin.jsx
- pages/AdminProductos.jsx
- pages/AdminPedidos.jsx

Documentación:

- README.md
- Informe final.
- Coordinación del video y archivo ZIP.

El panel administrativo de productos utilizará
los endpoints desarrollados por el integrante 2.

## 11. Script de siembra

Responsabilidad: Integrante 4.

Comando:

npm run seed

Debe crear:

- Al menos 6 productos con imágenes existentes.
- Al menos 2 categorías.
- Un usuario administrador.
- Un usuario cliente.

Debe eliminar los datos anteriores de productos,
usuarios y pedidos antes de insertar los nuevos.

Las contraseñas deben almacenarse con bcryptjs.

Ejecutar únicamente en bases de datos de prueba.
No ejecutar en la base de integración sin avisar
a los demás integrantes.

## 12. Reglas de trabajo

- Cada integrante trabaja en su propia rama.
- Realizar commits frecuentes.
- No subir directamente a main.
- Integrar mediante Pull Requests hacia develop.
- No subir archivos .env ni node_modules.
- Coordinar modificaciones de app.js y App.jsx.
- Respetar los nombres de campos y endpoints.
- Utilizar bases de datos individuales para pruebas.
- Utilizar tienda_integracion para las pruebas grupales.
- Avisar al equipo antes de modificar estos contratos.


## 13. Uso de los middlewares de seguridad

Los middlewares de autenticación y autorización son
responsabilidad del integrante 1 y están disponibles
para todos los integrantes.

### Importaciones

const { verificarToken } = require('../middlewares/authMiddleware');
const { verificarRol } = require('../middlewares/roleMiddleware');

### Proteger una ruta administrativa

router.post(
    '/',
    verificarToken,
    verificarRol('admin'),
    controlador
);

### Proteger una ruta de clientes

router.post(
    '/',
    verificarToken,
    verificarRol('cliente'),
    controlador
);

### Permitir ambos roles

router.get(
    '/',
    verificarToken,
    verificarRol('admin', 'cliente'),
    controlador
);

### Obtener los datos del usuario autenticado

req.usuario.id
req.usuario.rol

### Respuestas de seguridad

- 401: Token ausente, inválido o expirado.
- 403: Usuario autenticado sin permisos suficientes.

El middleware verificarToken siempre debe ejecutarse
antes de verificarRol.

Las rutas públicas no necesitan estos middlewares.

### Endpoints que requieren protección

Integrante 2:

- POST /productos: admin.
- PUT /productos/:id: admin.
- DELETE /productos/:id: admin.

Integrante 3:

- POST /pedidos: cliente.
- GET /pedidos/mis-pedidos: cliente.

Integrante 4:

- GET /pedidos: admin.
- PUT /pedidos/:id/estado: admin.

Cada integrante debe generar sus tokens mediante
el endpoint POST /auth/login de su propio backend.

Los usuarios registrados públicamente siempre
tendrán el rol cliente.


## 14. Servicios compartidos del frontend

### Servicio general de la API

Archivo: frontend/src/services/api.js

Exportaciones:

- API_URL
- peticionAPI(ruta, opciones)

La funcion peticionAPI agrega automaticamente el token JWT,
procesa las respuestas JSON y maneja los errores HTTP.

Tambien admite FormData para la subida de imagenes.

Ejemplos:

Consultar productos:

const productos = await peticionAPI('/productos');

Consultar pedidos del cliente:

const pedidos = await peticionAPI('/pedidos/mis-pedidos');

Crear un pedido:

const pedido = await peticionAPI('/pedidos', {
    method: 'POST',
    body: JSON.stringify({ items })
});

Para enviar imagenes mediante FormData, no establecer
manualmente el encabezado Content-Type.

### Contexto de autenticacion

Archivo: frontend/src/context/AuthContext.jsx

Exportaciones:

- AuthProvider
- useAuth

Propiedades y funciones disponibles:

- usuario
- token
- cargando
- login(email, password)
- registro(nombre, email, password)
- logout()

Ejemplo:

const { usuario, token, logout } = useAuth();

### Proteccion de rutas

Archivo: frontend/src/components/ProtectedRoute.jsx

El componente recibe una propiedad roles con los roles
permitidos para acceder a una pantalla.

Ejemplo:

<ProtectedRoute roles={['admin']}>
    <Admin />
</ProtectedRoute>

### Integracion de App.jsx

El archivo App.jsx contiene la navegacion general,
AuthProvider y las rutas publicas y privadas.

Las pantallas provisionales seran sustituidas por los
componentes definitivos de cada integrante.

El CartProvider del integrante 3 debe colocarse dentro
del AuthProvider, envolviendo Navbar y Routes.

Cualquier modificacion de App.jsx debe coordinarse
con el integrante 1 para evitar conflictos.
