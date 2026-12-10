
const jwt = require('jsonwebtoken');

const verificarToken = (req, res, next) => {

    const authorization = req.headers.authorization;

    // Verificar que se haya enviado un token
    if (!authorization || !authorization.startsWith('Bearer ')) {
        return res.status(401).json({
            mensaje: 'Token de autenticacion requerido'
        });
    }

    const token = authorization.split(' ')[1];

    try {

        // Verificar la firma y expiracion del token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ['HS256']
            }
        );

        // Guardar los datos del usuario autenticado
        req.usuario = {
            id: decoded.id,
            rol: decoded.rol
        };

        // Continuar con la siguiente funcion
        next();

    } catch (error) {

        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                mensaje: 'El token ha expirado'
            });
        }

        return res.status(401).json({
            mensaje: 'Token invalido'
        });
    }
};

module.exports = {
    verificarToken
};
