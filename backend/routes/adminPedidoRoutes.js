const express = require('express');

const {
    obtenerTodosPedidos,
    actualizarEstadoPedido
} = require('../controllers/adminPedidoController');

const {
    verificarToken
} = require('../middlewares/authMiddleware');

const {
    verificarRol
} = require('../middlewares/roleMiddleware');

const router = express.Router();

router.get(
    '/',
    verificarToken,
    verificarRol('admin'),
    obtenerTodosPedidos
);

router.put(
    '/:id/estado',
    verificarToken,
    verificarRol('admin'),
    actualizarEstadoPedido
);

module.exports = router;