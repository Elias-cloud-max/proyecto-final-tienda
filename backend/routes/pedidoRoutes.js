
const express = require('express');
const router = express.Router();

const {
    crearPedido,
    obtenerMisPedidos
} = require('../controllers/pedidoController');

const { verificarToken } = require('../middlewares/authMiddleware');

// Crear un pedido (requiere autenticación)
router.post('/', verificarToken, crearPedido);

// Consultar historial propio (requiere autenticación)
router.get('/mis-pedidos', verificarToken, obtenerMisPedidos);

module.exports = router;
