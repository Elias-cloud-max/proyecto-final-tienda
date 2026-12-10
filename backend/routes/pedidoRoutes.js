const express = require('express');
const router = express.Router();

const {
    crearPedido,
    obtenerMisPedidos,
    obtenerTodosPedidos,
    actualizarEstadoPedido
} = require('../controllers/pedidoController');

const { verificarToken } = require('../middlewares/authMiddleware');
const { verificarRol } = require('../middlewares/roleMiddleware');

// Crear un pedido (usuario autenticado)
router.post('/', verificarToken, crearPedido);

// Consultar historial propio (usuario autenticado)
router.get('/mis-pedidos', verificarToken, obtenerMisPedidos);

// Rutas administrativas (solo administradores)
router.get(
    '/admin',
    verificarToken,
    verificarRol('admin'),
    obtenerTodosPedidos
);

router.patch(
    '/admin/:id/estado',
    verificarToken,
    verificarRol('admin'),
    actualizarEstadoPedido
);

module.exports = router;
