const express = require('express');
const router = express.Router();

const {
    obtenerProductos,
    obtenerProductoPorId,
    crearProducto,
    actualizarProducto,
    eliminarProducto
} = require('../controllers/productoController');

// Middlewares de autenticación y roles - Integrante 1
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');

const subirImagen = require('../middlewares/uploadMiddleware');

const soloAdmin = [authMiddleware, roleMiddleware('admin')];

// Rutas públicas
router.get('/', obtenerProductos);
router.get('/:id', obtenerProductoPorId);

// Rutas de administrador
router.post('/', ...soloAdmin, subirImagen, crearProducto);
router.put('/:id', ...soloAdmin, subirImagen, actualizarProducto);
router.delete('/:id', ...soloAdmin, eliminarProducto);

module.exports = router;
