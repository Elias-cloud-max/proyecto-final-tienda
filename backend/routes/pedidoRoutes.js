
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

// Crear un pedido (solo clientes)
router.post(
    '/',
    verificarToken,
    verificarRol('cliente'),
    crearPedido
);

// Consultar historial propio (solo clientes)
router.get(
    '/mis-pedidos',
    verificarToken,
    verificarRol('cliente'),
    obtenerMisPedidos
);

// Consultar todos los pedidos (solo administradores)
router.get(
    '/',
    verificarToken,
    verificarRol('admin'),
    obtenerTodosPedidos
);

// Actualizar estado de un pedido (solo administradores)
router.put(
    '/:id/estado',
    verificarToken,
    verificarRol('admin'),
    actualizarEstadoPedido
);

module.exports = router;
