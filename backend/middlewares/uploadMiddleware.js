const multer = require('multer');
const path = require('path');
const crypto = require('crypto');

const EXTENSIONES_PERMITIDAS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
const TAMANO_MAXIMO = 5 * 1024 * 1024; // 5 MB

// Guardar las imágenes en backend/uploads con un nombre único
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '..', 'uploads'));
    },

    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();
        const nombreUnico = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;

        cb(null, `${nombreUnico}${extension}`);
    }
});

// Aceptar únicamente imágenes
const fileFilter = (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if (
        file.mimetype.startsWith('image/') &&
        EXTENSIONES_PERMITIDAS.includes(extension)
    ) {
        return cb(null, true);
    }

    cb(new multer.MulterError('LIMIT_UNEXPECTED_FILE', 'imagen'));
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: TAMANO_MAXIMO }
});

// Middleware para el campo "imagen" con respuestas de error en el formato del contrato
const subirImagen = (req, res, next) => {
    upload.single('imagen')(req, res, (error) => {
        if (!error) {
            return next();
        }

        if (error instanceof multer.MulterError) {
            const mensaje = error.code === 'LIMIT_FILE_SIZE'
                ? 'La imagen no puede superar los 5 MB'
                : 'Solo se permiten imágenes JPG, PNG, WEBP o GIF en el campo imagen';

            return res.status(400).json({ mensaje });
        }

        next(error);
    });
};

module.exports = subirImagen;
