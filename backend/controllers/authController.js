
const Usuario = require('../models/Usuario');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const registro = async (req, res) => {
    try {
        const { nombre, email, password } = req.body;

        // Validar los campos obligatorios
        if (
            typeof nombre !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !nombre.trim() ||
            !email.trim() ||
            !password.trim()
        ) {
            return res.status(400).json({
                mensaje: 'Todos los campos son obligatorios'
            });
        }

        // Normalizar el correo electrónico
        const emailNormalizado = email.trim().toLowerCase();

        // Validar el formato del correo
        const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!formatoEmail.test(emailNormalizado)) {
            return res.status(400).json({
                mensaje: 'El correo electrónico no es válido'
            });
        }

        // Validar la contraseña
        if (password.length < 6 || Buffer.byteLength(password, 'utf8') > 72) {
            return res.status(400).json({
                mensaje: 'La contraseña debe tener al menos 6 caracteres y un máximo de 72 bytes'
            });
        }

        // Verificar si el usuario ya existe
        const usuarioExistente = await Usuario.findOne({
            email: emailNormalizado
        });

        if (usuarioExistente) {
            return res.status(409).json({
                mensaje: 'El correo electrónico ya está registrado'
            });
        }

        // Generar el hash de la contraseña
        const passwordHash = await bcrypt.hash(password, 10);

        // Crear el usuario
        const nuevoUsuario = new Usuario({
            nombre: nombre.trim(),
            email: emailNormalizado,
            password: passwordHash,
            rol: 'cliente'
        });

        // Guardar en MongoDB
        await nuevoUsuario.save();

        return res.status(201).json({
            mensaje: 'Usuario registrado correctamente'
        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                mensaje: 'El correo electrónico ya está registrado'
            });
        }

        console.error('Error en el registro:', error);

        return res.status(500).json({
            mensaje: 'Error interno del servidor'
        });
    }
};


const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validar los campos obligatorios
        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password.trim()
        ) {
            return res.status(400).json({
                mensaje: 'El correo y la contraseña son obligatorios'
            });
        }

        // Normalizar el correo
        const emailNormalizado = email.trim().toLowerCase();

        // Buscar el usuario incluyendo su contraseña
        const usuario = await Usuario.findOne({
            email: emailNormalizado
        }).select('+password');

        if (!usuario) {
            return res.status(401).json({
                mensaje: 'Correo o contraseña incorrectos'
            });
        }

        // Verificar la contraseña
        const passwordValido =
            Buffer.byteLength(password, 'utf8') <= 72 &&
            await bcrypt.compare(password, usuario.password);

        if (!passwordValido) {
            return res.status(401).json({
                mensaje: 'Correo o contraseña incorrectos'
            });
        }

        // Generar el token JWT
        const token = jwt.sign(
            {
                id: usuario._id.toString(),
                rol: usuario.rol
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '24h',
                algorithm: 'HS256'
            }
        );

        // Devolver el token y los datos del usuario
        return res.status(200).json({
            token,
            usuario: {
                _id: usuario._id,
                nombre: usuario.nombre,
                email: usuario.email,
                rol: usuario.rol
            }
        });

    } catch (error) {
        console.error('Error en el login:', error);

        return res.status(500).json({
            mensaje: 'Error interno del servidor'
        });
    }
};

module.exports = {
    registro,
    login
};

