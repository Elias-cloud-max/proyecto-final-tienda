require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const readline = require('readline');
const Usuario = require('./models/Usuario');
const conectarDB = require('./config/db');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const preguntar = (texto) => new Promise((resolve) => {
    rl.question(texto, resolve);
});

async function crearAdmin() {
    try {
        const nombre = (await preguntar('Nombre del administrador: ')).trim();
        const email = (await preguntar('Correo del administrador: ')).trim().toLowerCase();
        const password = await preguntar('Contraseña (mínimo 6 caracteres): ');

        if (!nombre || !email || password.length < 6 || Buffer.byteLength(password, 'utf8') > 72) {
            throw new Error('Datos inválidos. Revisa el nombre, correo y contraseña.');
        }

        await conectarDB();

        const existente = await Usuario.findOne({ email });

        if (existente) {
            throw new Error('Ese correo ya está registrado. No se modificó ninguna cuenta.');
        }

        const passwordHash = await bcrypt.hash(password, 10);

        await Usuario.create({
            nombre,
            email,
            password: passwordHash,
            rol: 'admin'
        });

        console.log('\nAdministrador creado correctamente.');
        console.log(`Correo: ${email}`);
        console.log('Rol: admin');

    } catch (error) {
        console.error('\nNo se pudo crear el administrador:', error.message);
    } finally {
        rl.close();
        await mongoose.disconnect().catch(() => {});
    }
}

crearAdmin();
