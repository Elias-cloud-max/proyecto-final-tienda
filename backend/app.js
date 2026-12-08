//const adminPedidoRoutes = require('./routes/adminPedidoRoutes');

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const conectarDB = require('./config/db');

// Importar rutas
const authRoutes = require('./routes/authRoutes');
const productoRoutes = require('./routes/productoRoutes');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Archivos estáticos
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Ruta principal
app.get('/', (req, res) => {
    res.status(200).json({
        mensaje: 'API de TechStore funcionando correctamente'
    });
});

// Rutas de autenticación - Integrante 1
app.use('/auth', authRoutes);

// Rutas de productos - Integrante 2
app.use('/productos', productoRoutes);

// Rutas de pedidos - Integrante 3

// Rutas administrativas de pedidos - Integrante 4
//app.use('/pedidos', adminPedidoRoutes);

// Manejo de rutas no encontradas
app.use((req, res) => {
    res.status(404).json({
        mensaje: 'Ruta no encontrada'
    });
});

// Manejo de errores
app.use((err, req, res, next) => {
    console.error(err);

    res.status(500).json({
        mensaje: 'Error interno del servidor'
    });
});

const PORT = process.env.PORT || 3000;

const iniciarServidor = async () => {
    await conectarDB();

    app.listen(PORT, () => {
        console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
    });
};

iniciarServidor();
