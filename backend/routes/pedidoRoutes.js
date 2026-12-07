
const express = require('express');
const router = express.Router();

const {
    crearPedido,
    obtenerMisPedidos
} = require('../controllers/pedidoController');

const authMiddleware = require('../middlewares/authMiddleware');

// Crear un pedido (requiere autenticación)
router.post('/', authMiddleware, crearPedido);

// Consultar historial propio (requiere autenticación)
router.get('/mis-pedidos', authMiddleware, obtenerMisPedidos);

module.exports = router;
