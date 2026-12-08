
import {
    createContext,
    useContext,
    useState,
    useEffect
} from 'react';

import {
    registrarUsuario,
    iniciarSesion
} from '../services/authService';

const AuthContext = createContext(null);

// Recuperar la sesion almacenada
const recuperarSesion = () => {
    try {
        const token = localStorage.getItem('techstore_token');
        const usuario = JSON.parse(
            localStorage.getItem('techstore_usuario')
        );

        if (!token || !usuario) {
            return { token: null, usuario: null };
        }

        // Comprobar la expiracion del token
        const payload = JSON.parse(
            atob(token.split('.')[1]
                .replace(/-/g, '+')
                .replace(/_/g, '/'))
        );

        if (!payload.exp || payload.exp * 1000 <= Date.now()) {
            return { token: null, usuario: null };
        }

        return { token, usuario };

    } catch {
        return { token: null, usuario: null };
    }
};

export const AuthProvider = ({ children }) => {

    const [sesion, setSesion] = useState(recuperarSesion);
    const [cargando, setCargando] = useState(false);

    const { usuario, token } = sesion;

    useEffect(() => {

    const manejarSesionExpirada = () => {
        setSesion({
            token: null,
            usuario: null
        });
    };

    window.addEventListener(
        'techstore:sesion-expirada',
        manejarSesionExpirada
    );

    return () => {
        window.removeEventListener(
            'techstore:sesion-expirada',
            manejarSesionExpirada
        );
    };

}, []);

useEffect(() => {

    if (!token) {
        localStorage.removeItem('techstore_token');
        localStorage.removeItem('techstore_usuario');
    }

}, [token]);

    // Registrar usuario
    const registro = async (nombre, email, password) => {
        setCargando(true);

        try {
            return await registrarUsuario(
                nombre,
                email,
                password
            );
        } finally {
            setCargando(false);
        }
    };

    // Iniciar sesion
    const login = async (email, password) => {
        setCargando(true);

        try {
            const datos = await iniciarSesion(email, password);

            localStorage.setItem(
                'techstore_token',
                datos.token
            );

            localStorage.setItem(
                'techstore_usuario',
                JSON.stringify(datos.usuario)
            );

            setSesion({
                token: datos.token,
                usuario: datos.usuario
            });

            return datos.usuario;

        } finally {
            setCargando(false);
        }
    };

    // Cerrar sesion
    const logout = () => {
        localStorage.removeItem('techstore_token');
        localStorage.removeItem('techstore_usuario');

        setSesion({
            token: null,
            usuario: null
        });
    };

    return (
        <AuthContext.Provider
            value={{
                usuario,
                token,
                cargando,
                login,
                logout,
                registro
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const contexto = useContext(AuthContext);

    if (!contexto) {
        throw new Error(
            'useAuth debe utilizarse dentro de AuthProvider'
        );
    }

    return contexto;
};
