
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const conectarDB = require('./config/db');

const app = express();

// Middlewares generales
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Archivos estáticos de productos
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Ruta principal de prueba
app.get('/', (req, res) => {
    res.status(200).json({
        mensaje: 'API de TechStore funcionando correctamente'
    });
});

// Rutas de autenticación - Integrante 1

// Rutas de productos - Integrante 2
app.use('/productos', require('./routes/productoRoutes'));

// Rutas de pedidos - Integrante 3

// Rutas administrativas de pedidos - Integrante 4

// Manejo de rutas inexistentes
app.use((req, res) => {
    res.status(404).json({
        mensaje: 'Ruta no encontrada'
    });
});

// Manejo general de errores
app.use((err, req, res, next) => {
    console.error(err);

    res.status(500).json({
        mensaje: 'Error interno del servidor'
    });
});

// Configuración del puerto
const PORT = process.env.PORT || 3000;

// Conectar a MongoDB e iniciar servidor
const iniciarServidor = async () => {
    await conectarDB();

    app.listen(PORT, () => {
        console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
    });
};

iniciarServidor();
