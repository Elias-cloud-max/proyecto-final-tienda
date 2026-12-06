
import { useEffect, useState } from 'react';
import { API_URL } from './services/api';

function App() {
    const [mensaje, setMensaje] = useState('Conectando con el backend...');

    useEffect(() => {
        fetch(API_URL)
            .then(respuesta => {
                if (!respuesta.ok) {
                    throw new Error('Error en la respuesta');
                }

                return respuesta.json();
            })
            .then(datos => setMensaje(datos.mensaje))
            .catch(() => {
                setMensaje('Error al conectar con el backend');
            });
    }, []);

    return (
        <div style={{ textAlign: 'center', padding: '50px' }}>
            <h1>TechStore</h1>
            <h2>Proyecto Final - Tienda en Línea</h2>
            <p>{mensaje}</p>
        </div>
    );
}

export default App;
