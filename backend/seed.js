
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const conectarDB = require('./config/db');

const Usuario = require('./models/Usuario');
const Producto = require('./models/Producto');

// Bases de datos autorizadas para ejecutar el seed
const basesPermitidas = [
    'tienda_auth',
    'tienda_productos',
    'tienda_pedidos',
    'tienda_admin',
    'tienda_integracion'
];

// Productos iniciales de TechStore
const productos = [
    {
        nombre: 'Mouse Gamer RGB',
        descripcion: 'Mouse gamer con iluminacion RGB, conexion USB y diseno ergonomico.',
        precio: 1800,
        categoria: 'accesorios',
        stock: 20,
        imagen: '/uploads/seed/mouse-gamer.jpg'
    },
    {
        nombre: 'Teclado Mecanico RGB',
        descripcion: 'Teclado mecanico con iluminacion RGB, conexion USB y teclas de alta precision.',
        precio: 2500,
        categoria: 'accesorios',
        stock: 15,
        imagen: '/uploads/seed/teclado-gamer.jpg'
    },
    {
        nombre: 'Monitor Full HD 24 pulgadas',
        descripcion: 'Monitor de 24 pulgadas con resolucion Full HD, ideal para trabajo y entretenimiento.',
        precio: 8500,
        categoria: 'monitores',
        stock: 10,
        imagen: '/uploads/seed/monitor.jpg'
    },
    {
        nombre: 'Audifonos Gamer',
        descripcion: 'Audifonos con microfono integrado, sonido envolvente y almohadillas comodas.',
        precio: 2200,
        categoria: 'audio',
        stock: 18,
        imagen: '/uploads/seed/audifonos.jpg'
    },
    {
        nombre: 'Laptop Core i5',
        descripcion: 'Computadora portatil con procesador Intel Core i5, 8 GB de RAM y almacenamiento SSD.',
        precio: 32500,
        categoria: 'computadoras',
        stock: 8,
        imagen: '/uploads/seed/laptop.jpg'
    },
    {
        nombre: 'Bocina Bluetooth',
        descripcion: 'Bocina portatil con conexion Bluetooth, bateria recargable y sonido de calidad.',
        precio: 1650,
        categoria: 'audio',
        stock: 25,
        imagen: '/uploads/seed/bocina.jpg'
    }
];

// Comprobar que todas las fotografias existen
const verificarImagenes = () => {

    for (const producto of productos) {

        const rutaImagen = path.join(
            __dirname,
            producto.imagen.replace(/^\/+/, '')
        );

        if (!fs.existsSync(rutaImagen)) {
            throw new Error(
                `No se encontro la imagen: ${producto.imagen}`
            );
        }
    }

    console.log('Fotografias verificadas correctamente.');
};

// Funcion principal
const ejecutarSeed = async () => {

    try {

        // Verificar las imagenes antes de eliminar datos
        verificarImagenes();

        // Cargar el modelo de pedidos
        const Pedido = require('./models/Pedido');

        // Conectar a MongoDB
        await conectarDB();

        const baseActual = mongoose.connection.name;

        // Validacion de seguridad
        if (!basesPermitidas.includes(baseActual)) {
            throw new Error(
                `No se permite ejecutar el seed en ${baseActual}`
            );
        }

        console.log(`Base de datos seleccionada: ${baseActual}`);

        // Confirmacion explicita para eliminar datos
        if (!process.argv.includes('--confirmar')) {
            throw new Error(
                'Debes ejecutar npm run seed -- --confirmar'
            );
        }

        // Preparar las contrasenas cifradas
        const passwordAdmin = await bcrypt.hash(
            'AdminTech2026',
            10
        );

        const passwordCliente = await bcrypt.hash(
            'ClienteTech2026',
            10
        );

        // Eliminar registros anteriores
        console.log('Eliminando registros anteriores...');

        await Pedido.deleteMany({});
        await Producto.deleteMany({});
        await Usuario.deleteMany({});

        console.log('Registros anteriores eliminados.');

        // Crear usuarios
        const usuarios = await Usuario.insertMany([
            {
                nombre: 'Administrador TechStore',
                email: 'admin@techstore.com',
                password: passwordAdmin,
                rol: 'admin'
            },
            {
                nombre: 'Cliente TechStore',
                email: 'cliente@techstore.com',
                password: passwordCliente,
                rol: 'cliente'
            }
        ]);

        // Crear productos
        const productosCreados = await Producto.insertMany(
            productos
        );

        // Mostrar resultados
        console.log('');
        console.log('====================================');
        console.log('SEED EJECUTADO CORRECTAMENTE');
        console.log('====================================');
        console.log(`Base de datos: ${baseActual}`);
        console.log(`Usuarios creados: ${usuarios.length}`);
        console.log(`Productos creados: ${productosCreados.length}`);
        console.log('Pedidos iniciales: 0');

        console.log('');
        console.log('CUENTA ADMINISTRADOR');
        console.log('Correo: admin@techstore.com');
        console.log('Contrasena: AdminTech2026');

        console.log('');
        console.log('CUENTA CLIENTE');
        console.log('Correo: cliente@techstore.com');
        console.log('Contrasena: ClienteTech2026');
        console.log('====================================');

    } catch (error) {

        console.error('Error al ejecutar el seed:', error.message);

        process.exitCode = 1;

    } finally {

        await mongoose.disconnect();

        console.log('Conexion con MongoDB cerrada.');
    }
};

ejecutarSeed();
