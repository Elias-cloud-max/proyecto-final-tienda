
const mongoose = require('mongoose');
const dns = require('node:dns');

// Configurar servidores DNS de Google
dns.setServers(['8.8.8.8', '8.8.4.4']);

const conectarDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log('Conectado a MongoDB correctamente');
        console.log(`Base de datos: ${mongoose.connection.name}`);

    } catch (error) {
        console.error('Error al conectar con MongoDB:', error.message);
        process.exit(1);
    }
};

module.exports = conectarDB;
