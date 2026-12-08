
const mongoose = require('mongoose');
const Pedido = require('../models/Pedido');

// Consultar todos los pedidos
const obtenerTodosPedidos = async (req, res) => {
    try {
        const pedidos = await Pedido.find()
            .populate('usuario', 'nombre email')
            .sort({ fecha: -1 });

        return res.status(200).json(pedidos);

    } catch (error) {
        console.error('Error al consultar pedidos:', error);

        return res.status(500).json({
            mensaje: 'Error interno del servidor'
        });
    }
};

// Actualizar el estado de un pedido
const actualizarEstadoPedido = async (req, res) => {
    try {
        const { id } = req.params;
        const { estado } = req.body || {};

        const estadosPermitidos = [
            'pendiente',
            'enviado',
            'entregado'
        ];

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                mensaje: 'El ID del pedido no es valido'
            });
        }

        if (!estadosPermitidos.includes(estado)) {
            return res.status(400).json({
                mensaje: 'El estado del pedido no es valido'
            });
        }

        const pedido = await Pedido.findByIdAndUpdate(
            id,
            { estado },
            {
                new: true,
                runValidators: true
            }
        ).populate('usuario', 'nombre email');

        if (!pedido) {
            return res.status(404).json({
                mensaje: 'Pedido no encontrado'
            });
        }

        return res.status(200).json(pedido);

    } catch (error) {
        console.error('Error al actualizar pedido:', error);

        return res.status(500).json({
            mensaje: 'Error interno del servidor'
        });
    }
};

module.exports = {
    obtenerTodosPedidos,
    actualizarEstadoPedido
};
