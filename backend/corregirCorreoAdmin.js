require('dotenv').config();

const mongoose = require('mongoose');
const readline = require('readline');
const Usuario = require('./models/Usuario');
const conectarDB = require('./config/db');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const preguntar = (texto) => new Promise(resolve => rl.question(texto, resolve));

async function corregirCorreo() {
    try {
        const correoAnterior = (await preguntar('Correo que registraste por error: ')).trim().toLowerCase();
        const correoNuevo = (await preguntar('Correo correcto: ')).trim().toLowerCase();

        const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!formatoEmail.test(correoNuevo)) {
            throw new Error('El correo nuevo no tiene un formato válido.');
        }

        await conectarDB();

        const admin = await Usuario.findOne({ email: correoAnterior });

        if (!admin || admin.rol !== 'admin') {
            throw new Error('No se encontró un administrador con el correo anterior.');
        }

        const duplicado = await Usuario.findOne({ email: correoNuevo });

        if (duplicado) {
            throw new Error('El correo nuevo ya está registrado.');
        }

        admin.email = correoNuevo;
        await admin.save();

        console.log('\nCorreo del administrador corregido correctamente.');
    } catch (error) {
        console.error('\nError:', error.message);
    } finally {
        rl.close();
        await mongoose.disconnect().catch(() => {});
    }
}

corregirCorreo();
