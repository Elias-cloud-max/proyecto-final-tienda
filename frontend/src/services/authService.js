
import { peticionAPI } from './api';

export const registrarUsuario = async (nombre, email, password) => {

    return await peticionAPI('/auth/registro', {
        method: 'POST',
        body: JSON.stringify({
            nombre,
            email,
            password
        })
    });

};

export const iniciarSesion = async (email, password) => {

    return await peticionAPI('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
            email,
            password
        })
    });

};
