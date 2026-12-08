
export const API_URL = 'http://localhost:3000';

export const peticionAPI = async (ruta, opciones = {}) => {

    const token = localStorage.getItem('techstore_token');

    const headers = new Headers(opciones.headers || {});

    if (
        opciones.body &&
        !(opciones.body instanceof FormData) &&
        !headers.has('Content-Type')
    ) {
        headers.set('Content-Type', 'application/json');
    }

    if (token) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    const respuesta = await fetch(`${API_URL}${ruta}`, {
        ...opciones,
        headers
    });

    const datos = await respuesta.json().catch(() => null);

    // Manejar sesiones invalidas o expiradas
    if (
        respuesta.status === 401 &&
        token &&
        token === localStorage.getItem('techstore_token') &&
        ruta !== '/auth/login' &&
        ruta !== '/auth/registro'
    ) {
        localStorage.removeItem('techstore_token');
        localStorage.removeItem('techstore_usuario');

        window.dispatchEvent(
            new Event('techstore:sesion-expirada')
        );
    }

    if (!respuesta.ok) {
        const error = new Error(
            datos?.mensaje || 'Error al realizar la peticion'
        );

        error.status = respuesta.status;

        throw error;
    }

    return datos;
};
