
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
const readline = require('node:readline/promises');

const conectarDB = require('./config/db');
const Producto = require('./models/Producto');
const Usuario = require('./models/Usuario');
const Pedido = require('./models/Pedido');

const productosPrueba = [
    {
        nombre: 'Monitor 27" HD',
        descripcion: 'Monitor de alta definición para computadora.',
        precio: 9000,
        categoria: 'computadora',
        stock: 9,
        imagen: '/uploads/seed/monitor.jpg'
    },
    {
        nombre: 'Teclado Mecánico',
        descripcion: 'Teclado mecánico para computadora.',
        precio: 2500,
        categoria: 'teclado',
        stock: 11,
        imagen: '/uploads/seed/teclado.jpg'
    },
    {
        nombre: 'Audífonos Corsair VOID Wireless V2 Blanco',
        descripcion: 'Audífonos inalámbricos Corsair VOID Wireless V2 Blanco.',
        precio: 2800,
        categoria: 'audifonos',
        stock: 10,
        imagen: '/uploads/seed/audifonos.jpg'
    },
    {
        nombre: 'Mouse Gamer RGB',
        descripcion: 'Mouse gamer con iluminación RGB y conexión USB.',
        precio: 1500,
        categoria: 'accesorios',
        stock: 20,
        imagen: '/uploads/seed/mouse.jpg'
    },
    {
        nombre: 'Laptop Core i5',
        descripcion: 'Laptop para trabajo, estudio y entretenimiento.',
        precio: 32500,
        categoria: 'computadora',
        stock: 8,
        imagen: '/uploads/seed/laptop.jpg'
    },
    {
        nombre: 'Bocina Bluetooth',
        descripcion: 'Bocina portátil con conexión inalámbrica.',
        precio: 1650,
        categoria: 'audio',
        stock: 15,
        imagen: '/uploads/seed/bocina.jpg'
    }
];

const usuariosPrueba = [
    {
        nombre: 'Administrador TechStore',
        email: 'admin@techstore.com',
        password: 'TechStoreAdmin2026!',
        rol: 'admin'
    },
    {
        nombre: 'Cliente de Prueba',
        email: 'cliente@techstore.com',
        password: 'TechStoreCliente2026!',
        rol: 'cliente'
    }
];

// Verificar que todas las fotografías existan.
function verificarImagenes() {
    for (const producto of productosPrueba) {
        const rutaImagen = path.join(
            __dirname,
            producto.imagen.replace(/^\/+/, '')
        );

        if (!fs.existsSync(rutaImagen)) {
            throw new Error(
                `No existe la imagen: ${producto.imagen}`
            );
        }
    }
}

// Solicitar confirmación antes de eliminar datos.
async function confirmarReinicio(nombreBD) {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    try {
        console.log(`\nBase de datos: ${nombreBD}`);
        console.log(
            'ADVERTENCIA: se eliminarán todos los productos, usuarios y pedidos.'
        );

        const respuesta = await rl.question(
            `Escribe el nombre de la base de datos (${nombreBD}) para confirmar: `
        );

        return respuesta.trim() === nombreBD;
    } finally {
        rl.close();
    }
}

async function ejecutarSeed() {
    let session;

    try {
        console.log('Iniciando seed de TechStore...\n');

        verificarImagenes();

        await conectarDB();

        const confirmado = await confirmarReinicio(
            mongoose.connection.name
        );

        if (!confirmado) {
            console.log('Operación cancelada. No se eliminaron datos.');
            return;
        }

        const usuarios = await Promise.all(
            usuariosPrueba.map(async (usuario) => ({
                ...usuario,
                password: await bcrypt.hash(usuario.password, 10)
            }))
        );

        session = await mongoose.startSession();

        await session.withTransaction(async () => {
            // Eliminar los datos anteriores.
            await Pedido.deleteMany({}, { session });
            await Producto.deleteMany({}, { session });
            await Usuario.deleteMany({}, { session });

            // Insertar los nuevos datos de prueba.
            await Producto.insertMany(
                productosPrueba,
                { session }
            );

            await Usuario.insertMany(
                usuarios,
                { session }
            );
        });

        console.log('\nDatos anteriores eliminados.');
        console.log('Productos creados: 6');
        console.log('Usuarios creados: 2');
        console.log('Pedidos iniciales: 0');

        console.log('\nCredenciales de prueba:');

        console.log('\nAdministrador:');
        console.log('Correo: admin@techstore.com');
        console.log('Contraseña: TechStoreAdmin2026!');

        console.log('\nCliente:');
        console.log('Correo: cliente@techstore.com');
        console.log('Contraseña: TechStoreCliente2026!');

        console.log('\nSeed ejecutado correctamente.');

    } catch (error) {
        console.error('Error ejecutando el seed:', error.message);
        process.exitCode = 1;

    } finally {
        if (session) {
            await session.endSession();
        }

        await mongoose.disconnect();
    }
}

ejecutarSeed();
