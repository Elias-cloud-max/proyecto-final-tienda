const fs = require('fs/promises');
const path = require('path');
const mongoose = require('mongoose');
const Producto = require('../models/Producto');

const CARPETA_UPLOADS = path.join(__dirname, '..', 'uploads');

// Nombre generado por uploadMiddleware: <timestamp>-<hex>.<ext>
const PATRON_SUBIDA = /^\d+-[a-f0-9]{12}\.[a-z]+$/;

// Escapar caracteres especiales para usar el texto en una expresión regular
const escaparRegex = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const eliminarImagen = async (rutaImagen) => {
    if (!rutaImagen || !rutaImagen.startsWith('/uploads/')) {
        return;
    }

    // Proteger las fotografías iniciales del seed.
    if (rutaImagen.startsWith('/uploads/seed/')) {
        return;
    }

    const nombreArchivo = path.basename(rutaImagen);

    if (!PATRON_SUBIDA.test(nombreArchivo)) {
        return;
    }

    // Solo eliminar archivos subidos directamente a uploads.
    if (rutaImagen !== `/uploads/${nombreArchivo}`) {
        return;
    }

    try {
        await fs.unlink(
            path.join(CARPETA_UPLOADS, nombreArchivo)
        );
    } catch (error) {
        if (error.code !== 'ENOENT') {
            console.error(
                'No se pudo eliminar la imagen:',
                error.message
            );
        }
    }
};

// Convertir y validar los campos recibidos por multipart/form-data
const obtenerDatosProducto = (body, { parcial = false } = {}) => {
    const datos = {};
    const errores = [];

    for (const campo of ['nombre', 'descripcion', 'categoria']) {
        if (body[campo] === undefined) {
            if (!parcial) errores.push(`El campo ${campo} es obligatorio`);
            continue;
        }

        const valor = String(body[campo]).trim();

        if (!valor) {
            errores.push(`El campo ${campo} es obligatorio`);
        } else {
            datos[campo] = valor;
        }
    }

    if (body.precio !== undefined && body.precio !== '') {
        const precio = Number(body.precio);

        if (!Number.isFinite(precio) || precio <= 0) {
            errores.push('El precio debe ser un número mayor que 0');
        } else {
            datos.precio = precio;
        }
    } else if (!parcial || body.precio === '') {
        errores.push('El campo precio es obligatorio');
    }

    if (body.stock !== undefined && body.stock !== '') {
        const stock = Number(body.stock);

        if (!Number.isInteger(stock) || stock < 0) {
            errores.push('El stock debe ser un número entero mayor o igual a 0');
        } else {
            datos.stock = stock;
        }
    } else if (!parcial || body.stock === '') {
        errores.push('El campo stock es obligatorio');
    }

    return { datos, errores };
};

// GET /productos?buscar=&categoria=
const obtenerProductos = async (req, res) => {
    try {
        const { buscar, categoria } = req.query;
        const filtro = {};

        if (typeof buscar === 'string' && buscar.trim()) {
            const expresion = new RegExp(escaparRegex(buscar.trim()), 'i');
            filtro.$or = [
                { nombre: expresion },
                { descripcion: expresion }
            ];
        }

        if (typeof categoria === 'string' && categoria.trim()) {
            filtro.categoria = categoria.trim().toLowerCase();
        }

        const productos = await Producto.find(filtro).sort({ fechaCreacion: -1 });

        return res.status(200).json(productos);

    } catch (error) {
        console.error('Error al consultar productos:', error.message);

        return res.status(500).json({
            mensaje: 'No se pudieron consultar los productos'
        });
    }
};

// GET /productos/:id
const obtenerProductoPorId = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ mensaje: 'ID de producto inválido' });
        }

        const producto = await Producto.findById(id);

        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }

        return res.status(200).json(producto);

    } catch (error) {
        console.error('Error al consultar producto:', error.message);

        return res.status(500).json({
            mensaje: 'No se pudo consultar el producto'
        });
    }
};

// POST /productos (admin, multipart/form-data)
const crearProducto = async (req, res) => {
    const imagenSubida = req.file ? `/uploads/${req.file.filename}` : '';

    try {
        const { datos, errores } = obtenerDatosProducto(req.body);

        if (errores.length > 0) {
            await eliminarImagen(imagenSubida);
            return res.status(400).json({ mensaje: errores.join('. ') });
        }

        const producto = await Producto.create({
            ...datos,
            imagen: imagenSubida
        });

        return res.status(201).json(producto);

    } catch (error) {
        await eliminarImagen(imagenSubida);

        if (error instanceof mongoose.Error.ValidationError) {
            return res.status(400).json({ mensaje: error.message });
        }

        console.error('Error al crear producto:', error.message);

        return res.status(500).json({
            mensaje: 'No se pudo crear el producto'
        });
    }
};

// PUT /productos/:id (admin, multipart/form-data)
const actualizarProducto = async (req, res) => {
    const imagenSubida = req.file ? `/uploads/${req.file.filename}` : '';

    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            await eliminarImagen(imagenSubida);
            return res.status(400).json({ mensaje: 'ID de producto inválido' });
        }

        const { datos, errores } = obtenerDatosProducto(req.body, { parcial: true });

        if (errores.length > 0) {
            await eliminarImagen(imagenSubida);
            return res.status(400).json({ mensaje: errores.join('. ') });
        }

        const producto = await Producto.findById(id);

        if (!producto) {
            await eliminarImagen(imagenSubida);
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }

        const imagenAnterior = producto.imagen;

        producto.set(datos);

        // Si no se envía una nueva imagen, se conserva la anterior
        if (imagenSubida) {
            producto.imagen = imagenSubida;
        }

        await producto.save();

        if (imagenSubida && imagenAnterior !== imagenSubida) {
            await eliminarImagen(imagenAnterior);
        }

        return res.status(200).json(producto);

    } catch (error) {
        await eliminarImagen(imagenSubida);

        if (error instanceof mongoose.Error.ValidationError) {
            return res.status(400).json({ mensaje: error.message });
        }

        console.error('Error al actualizar producto:', error.message);

        return res.status(500).json({
            mensaje: 'No se pudo actualizar el producto'
        });
    }
};

// DELETE /productos/:id (admin)
const eliminarProducto = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ mensaje: 'ID de producto inválido' });
        }

        const producto = await Producto.findByIdAndDelete(id);

        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }

        await eliminarImagen(producto.imagen);

        return res.status(200).json({
            mensaje: 'Producto eliminado correctamente'
        });

    } catch (error) {
        console.error('Error al eliminar producto:', error.message);

        return res.status(500).json({
            mensaje: 'No se pudo eliminar el producto'
        });
    }
};

module.exports = {
    obtenerProductos,
    obtenerProductoPorId,
    crearProducto,
    actualizarProducto,
    eliminarProducto
};
