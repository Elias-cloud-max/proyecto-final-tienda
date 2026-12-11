
const mongoose = require('mongoose');
const Pedido = require('../models/Pedido');
const Producto = require('../models/Producto');

// Crear un pedido
const crearPedido = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const { items } = req.body;

        // Validar que el carrito no esté vacío
        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                mensaje: 'El carrito no puede estar vacío'
            });
        }

        // Agrupar productos repetidos y validar cantidades
        const cantidades = new Map();

        for (const item of items) {
            const { producto, cantidad } = item;

            if (
                !mongoose.isValidObjectId(producto) ||
                !Number.isInteger(cantidad) ||
                cantidad <= 0
            ) {
                return res.status(400).json({
                    mensaje: 'Producto o cantidad inválida'
                });
            }

            const id = producto.toString();

            cantidades.set(
                id,
                (cantidades.get(id) || 0) + cantidad
            );
        }

        let pedidoCreado;

        // Transacción: todo se confirma o nada se modifica
        await session.withTransaction(async () => {
            const ids = [...cantidades.keys()];

            const productos = await Producto.find({
                _id: { $in: ids }
            }).session(session);

            if (productos.length !== ids.length) {
                throw new Error('Uno o más productos no existen');
            }

            const itemsPedido = [];
            let total = 0;

            // Comprobar stock y calcular precios desde MongoDB
            for (const producto of productos) {
                const cantidad = cantidades.get(
                    producto._id.toString()
                );

                if (producto.stock < cantidad) {
                    throw new Error(
                        `Stock insuficiente para ${producto.nombre}`
                    );
                }

                const subtotal = producto.precio * cantidad;
                total += subtotal;

                itemsPedido.push({
                    producto: producto._id,
                    nombre: producto.nombre,
                    precio: producto.precio,
                    cantidad
                });
            }

            // Descontar el inventario de forma segura
            for (const item of itemsPedido) {
                const resultado = await Producto.updateOne(
                    {
                        _id: item.producto,
                        stock: { $gte: item.cantidad }
                    },
                    {
                        $inc: { stock: -item.cantidad }
                    },
                    { session }
                );

                if (resultado.modifiedCount !== 1) {
                    throw new Error(
                        `Stock insuficiente para ${item.nombre}`
                    );
                }
            }

            // Crear el pedido asociado al usuario autenticado
            const pedidos = await Pedido.create(
                [{
                    usuario: req.usuario.id,
                    items: itemsPedido,
                    total,
                    estado: 'pendiente'
                }],
                { session }
            );

            pedidoCreado = pedidos[0];
        });

        return res.status(201).json(pedidoCreado);

    } catch (error) {
        console.error('Error al crear pedido:', error.message);

        if (
            error.message.includes('no existen') ||
            error.message.includes('No existe')
        ) {
            return res.status(404).json({
                mensaje: error.message
            });
        }

        if (
            error.message.includes('Stock insuficiente') ||
            error.message.includes('inválida') ||
            error.message.includes('vacío')
        ) {
            return res.status(400).json({
                mensaje: error.message
            });
        }

        return res.status(500).json({
            mensaje: 'Error interno al crear el pedido'
        });

    } finally {
        await session.endSession();
    }
};

// Consultar los pedidos del cliente autenticado
const obtenerMisPedidos = async (req, res) => {
    try {
        const pedidos = await Pedido.find({
            usuario: req.usuario.id
        })
            .sort({ fecha: -1 });

        return res.status(200).json(pedidos);

    } catch (error) {
        console.error('Error al consultar pedidos:', error.message);

        return res.status(500).json({
            mensaje: 'No se pudieron consultar los pedidos'
        });
    }
};

// Consultar todos los pedidos (solo administrador)
const obtenerTodosPedidos = async (req, res) => {
    try {
        const pedidos = await Pedido.find()
            .populate('usuario', 'nombre email')
            .sort({ fecha: -1 });

        return res.status(200).json(pedidos);

    } catch (error) {
        console.error(
            'Error al consultar todos los pedidos:',
            error.message
        );

        return res.status(500).json({
            mensaje: 'No se pudieron consultar los pedidos'
        });
    }
};

// Actualizar el estado de un pedido (solo administrador)
const actualizarEstadoPedido = async (req, res) => {
    try {
        const { id } = req.params;
        const { estado } = req.body;

        const estadosPermitidos = [
            'pendiente',
            'enviado',
            'entregado'
        ];

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                mensaje: 'El identificador del pedido no es válido'
            });
        }

        if (!estadosPermitidos.includes(estado)) {
            return res.status(400).json({
                mensaje: 'El estado del pedido no es válido'
            });
        }

        const pedido = await Pedido.findByIdAndUpdate(
            id,
            { estado },
            {
                returnDocument: 'after',
                runValidators: true
            }
        ).populate('usuario', 'nombre email');

        if (!pedido) {
            return res.status(404).json({
                mensaje: 'No se encontró el pedido'
            });
        }

        return res.status(200).json({
            mensaje: 'Estado del pedido actualizado correctamente',
            pedido
        });

    } catch (error) {
        console.error(
            'Error al actualizar el pedido:',
            error.message
        );

        return res.status(500).json({
            mensaje: 'No se pudo actualizar el estado del pedido'
        });
    }
};

module.exports = {
    crearPedido,
    obtenerMisPedidos,
    obtenerTodosPedidos,
    actualizarEstadoPedido
};
