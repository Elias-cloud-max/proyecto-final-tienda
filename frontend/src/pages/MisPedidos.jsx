import { useEffect, useState } from 'react';
import { API_URL } from '../services/api';

function MisPedidos() {
    const [pedidos, setPedidos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const obtenerPedidos = async () => {
            try {
                const token = localStorage.getItem('techstore_token');

                const respuesta = await fetch(`${API_URL}/pedidos/mis-pedidos`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const datos = await respuesta.json();

                if (!respuesta.ok) {
                    throw new Error(datos.mensaje || 'No se pudieron cargar los pedidos');
                }

                setPedidos(datos);
            } catch (error) {
                setError(error.message);
            } finally {
                setCargando(false);
            }
        };

        obtenerPedidos();
    }, []);

    if (cargando) {
        return <main><p>Cargando pedidos...</p></main>;
    }

    if (error) {
        return <main><h1>Mis pedidos</h1><p>{error}</p></main>;
    }

    return (
        <main>
            <h1>Mis pedidos</h1>

            {pedidos.length === 0 ? (
                <p>Todavía no tienes pedidos realizados.</p>
            ) : (
                pedidos.map((pedido) => (
                    <article key={pedido._id}>
                        <h2>Pedido #{pedido._id.slice(-6)}</h2>
                        <p>Fecha: {new Date(pedido.fecha).toLocaleDateString()}</p>
                        <p>Estado: {pedido.estado}</p>

                        {pedido.items.map((item, index) => (
                            <p key={index}>
                                {item.nombre} - Cantidad: {item.cantidad}
                                - RD$ {item.precio.toFixed(2)}
                            </p>
                        ))}

                        <h3>Total: RD$ {pedido.total.toFixed(2)}</h3>
                    </article>
                ))
            )}
        </main>
    );
}

export default MisPedidos;
