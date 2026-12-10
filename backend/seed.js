require('dotenv').config();

const mongoose = require('mongoose');
const conectarDB = require('./config/db');
const Producto = require('./models/Producto');

const productosPrueba = [
    {
        nombre: 'Laptop Lenovo IdeaPad 3',
        descripcion: 'Laptop para trabajo, estudio y entretenimiento.',
        precio: 32500,
        categoria: 'laptops',
        stock: 10
    },
    {
        nombre: 'Mouse Logitech G203',
        descripcion: 'Mouse gamer con iluminación RGB.',
        precio: 1450,
        categoria: 'perifericos',
        stock: 25
    },
    {
        nombre: 'Teclado Mecánico Redragon',
        descripcion: 'Teclado mecánico con iluminación RGB.',
        precio: 2850,
        categoria: 'perifericos',
        stock: 15
    },
    {
        nombre: 'Audífonos HyperX Cloud',
        descripcion: 'Audífonos con micrófono para videojuegos y llamadas.',
        precio: 4200,
        categoria: 'audio',
        stock: 12
    },
    {
        nombre: 'Monitor Samsung 24 pulgadas',
        descripcion: 'Monitor Full HD para oficina y entretenimiento.',
        precio: 8900,
        categoria: 'monitores',
        stock: 8
    }
];

const cargarProductos = async () => {
    try {
        await conectarDB();

        let agregados = 0;
        let existentes = 0;

        for (const producto of productosPrueba) {
            const resultado = await Producto.updateOne(
                { nombre: producto.nombre },
                { $setOnInsert: producto },
                { upsert: true }
            );

            if (resultado.upsertedCount > 0) {
                agregados++;
                console.log(`Agregado: ${producto.nombre}`);
            } else {
                existentes++;
                console.log(`Ya existía: ${producto.nombre}`);
            }
        }

        console.log('\nCarga de productos finalizada.');
        console.log(`Agregados: ${agregados}`);
        console.log(`Ya existentes: ${existentes}`);

    } catch (error) {
        console.error('Error cargando productos:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

cargarProductos();
