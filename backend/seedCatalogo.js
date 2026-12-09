require('dotenv').config();

const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const conectarDB = require('./config/db');
const Producto = require('./models/Producto');

// Catálogo de productos con fotografías incluidas en el repositorio
// (backend/uploads/catalogo). Créditos en CREDITOS_IMAGENES.md.
//
// Uso: npm run seed:catalogo
//
// No borra datos: crea los productos que no existen (buscando por nombre)
// y actualiza su descripción, precio, categoría e imagen si ya existen.
// El stock solo se asigna al crear el producto, para no reiniciar el
// inventario de una base que ya tiene pedidos.
const productos = [
    {
        nombre: 'Smartwatch Deportivo',
        descripcion: 'Reloj inteligente con monitor de ritmo cardíaco, GPS, resistencia al agua y batería de hasta 7 días.',
        precio: 4500,
        categoria: 'wearables',
        stock: 15,
        imagen: '/uploads/catalogo/smartwatch.jpg'
    },
    {
        nombre: 'Webcam Full HD 1080p',
        descripcion: 'Cámara web Full HD 1080p con micrófono integrado, enfoque automático y soporte ajustable para monitor.',
        precio: 2800,
        categoria: 'accesorios',
        stock: 20,
        imagen: '/uploads/catalogo/webcam.jpg'
    },
    {
        nombre: 'SSD Externo 1 TB',
        descripcion: 'Disco de estado sólido portátil de 1 TB, conexión USB-C y velocidades de hasta 1050 MB/s.',
        precio: 5200,
        categoria: 'almacenamiento',
        stock: 12,
        imagen: '/uploads/catalogo/ssd-externo.jpg'
    },
    {
        nombre: 'Tablet 10 pulgadas 128 GB',
        descripcion: 'Tablet con pantalla de 10 pulgadas Full HD, 128 GB de almacenamiento, 6 GB de RAM y batería de larga duración.',
        precio: 14900,
        categoria: 'tablets',
        stock: 7,
        imagen: '/uploads/catalogo/tablet.jpg'
    },
    {
        nombre: 'Router WiFi 6 Dual Band',
        descripcion: 'Router WiFi 6 de doble banda con tres antenas de alta ganancia, velocidades de hasta 3000 Mbps y control parental.',
        precio: 4300,
        categoria: 'redes',
        stock: 10,
        imagen: '/uploads/catalogo/router-wifi.jpg'
    },
    {
        nombre: 'Control Inalámbrico Gamer',
        descripcion: 'Control inalámbrico compatible con PC y consolas, vibración dual, conexión Bluetooth y batería recargable.',
        precio: 3100,
        categoria: 'gaming',
        stock: 18,
        imagen: '/uploads/catalogo/control-inalambrico.jpg'
    },
    {
        nombre: 'Laptop Gamer 15.6 pulgadas',
        descripcion: 'Laptop gamer con pantalla de 15.6 pulgadas a 144 Hz, procesador Core i7, 16 GB de RAM, SSD de 1 TB y teclado RGB.',
        precio: 58900,
        categoria: 'computadoras',
        stock: 5,
        imagen: '/uploads/catalogo/laptop-gamer.jpg'
    },
    {
        nombre: 'Monitor Curvo 27 pulgadas',
        descripcion: 'Monitor curvo de 27 pulgadas con resolución QHD, 165 Hz, 1 ms de respuesta y entradas HDMI y DisplayPort.',
        precio: 15500,
        categoria: 'monitores',
        stock: 9,
        imagen: '/uploads/catalogo/monitor-curvo.jpg'
    },
    {
        nombre: 'Audífonos Inalámbricos ANC',
        descripcion: 'Audífonos over-ear con cancelación activa de ruido, Bluetooth 5.3, micrófono integrado y hasta 40 horas de batería.',
        precio: 6200,
        categoria: 'audio',
        stock: 14,
        imagen: '/uploads/catalogo/audifonos-anc.jpg'
    },
    {
        nombre: 'Teclado Mecánico Compacto 75%',
        descripcion: 'Teclado mecánico compacto al 75% con switches intercambiables, conexión USB-C y Bluetooth, y teclas PBT.',
        precio: 3600,
        categoria: 'accesorios',
        stock: 16,
        imagen: '/uploads/catalogo/teclado-compacto.jpg'
    },
    {
        nombre: 'Bocina Inteligente con Asistente',
        descripcion: 'Bocina inteligente con asistente de voz, sonido 360°, conexión WiFi y Bluetooth, y control del hogar inteligente.',
        precio: 3900,
        categoria: 'audio',
        stock: 11,
        imagen: '/uploads/catalogo/bocina-inteligente.jpg'
    },
    {
        nombre: 'Memoria USB 128 GB',
        descripcion: 'Memoria USB 3.2 de 128 GB con carcasa resistente, transferencia rápida y compatibilidad con Windows, macOS y Linux.',
        precio: 950,
        categoria: 'almacenamiento',
        stock: 40,
        imagen: '/uploads/catalogo/memoria-usb.jpg'
    },
    {
        nombre: 'Mouse Inalámbrico Ergonómico',
        descripcion: 'Mouse inalámbrico ergonómico con receptor USB, clic silencioso, 1600 DPI ajustables y batería de hasta 12 meses.',
        precio: 1250,
        categoria: 'accesorios',
        stock: 30,
        imagen: '/uploads/catalogo/mouse-inalambrico.jpg'
    },
    {
        nombre: 'Cargador Inalámbrico 15W',
        descripcion: 'Base de carga inalámbrica de 15 W compatible con Qi, indicador LED, protección contra sobrecalentamiento y cable USB-C.',
        precio: 1400,
        categoria: 'accesorios',
        stock: 25,
        imagen: '/uploads/catalogo/cargador-inalambrico.jpg'
    }
];

// Comprobar que todas las fotografías existen antes de tocar la base
const verificarImagenes = () => {
    const faltantes = productos.filter((producto) =>
        !fs.existsSync(path.join(__dirname, producto.imagen))
    );

    if (faltantes.length > 0) {
        throw new Error(
            'Faltan imágenes: ' + faltantes.map((p) => p.imagen).join(', ')
        );
    }
};

const sembrarCatalogo = async () => {
    verificarImagenes();

    await conectarDB();

    let creados = 0;
    let actualizados = 0;

    for (const { stock, ...datos } of productos) {
        const resultado = await Producto.updateOne(
            { nombre: datos.nombre },
            {
                $set: datos,
                $setOnInsert: { stock }
            },
            { upsert: true, runValidators: true }
        );

        if (resultado.upsertedCount === 1) {
            creados++;
        } else {
            actualizados++;
        }
    }

    console.log(`Catálogo listo: ${creados} creados, ${actualizados} actualizados.`);
};

sembrarCatalogo()
    .catch((error) => {
        console.error('Error al sembrar el catálogo:', error.message);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
