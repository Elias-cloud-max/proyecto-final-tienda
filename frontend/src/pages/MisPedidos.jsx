import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { peticionAPI } from '../services/api';
import '../styles/pedidos.css';

const formatoPrecio = (valor) =>
    Number(valor || 0).toLocaleString('es-DO', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

const formatoFecha = (fecha) => {
    const fechaValida = new Date(fecha);

    if (Number.isNaN(fechaValida.getTime())) {
        return 'Fecha no disponible';
    }

    return fechaValida.toLocaleDateString('es-DO', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
    });
};

const obtenerEstado = (estado) => {
    const estadoNormalizado = String(estado || '').toLowerCase();

    if (estadoNormalizado === 'pendiente') {
        return { clase: 'pendiente', texto: 'Pendiente', icono: '◷' };
    }

    if (estadoNormalizado === 'enviado') {
        return { clase: 'enviado', texto: 'Enviado', icono: '➜' };
    }

    if (estadoNormalizado === 'entregado') {
        return { clase: 'entregado', texto: 'Entregado', icono: '✓' };
    }

    return {
        clase: 'default',
        texto: estado || 'Sin estado',
        icono: '•'
    };
};

function MisPedidos() {
    const [pedidos, setPedidos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const obtenerPedidos = async () => {
            try {
                const datos = await peticionAPI('/pedidos/mis-pedidos');
                setPedidos(Array.isArray(datos) ? datos : []);
            } catch (error) {
                setError(error.message);
            } finally {
                setCargando(false);
            }
        };

        obtenerPedidos();
    }, []);

    if (cargando) {
        return (
            <main className="pagina-pedidos">
                <header className="pedidos__encabezado">
                    <span className="pedidos__eyebrow">TECHSTORE / TU CUENTA</span>
                    <h1>Mis pedidos<span className="pedidos__punto">.</span></h1>
                    <p>Estamos preparando tu historial de compras.</p>
                </header>

                <div className="pedidos__cargando">
                    <div className="pedidos__esqueleto" />
                    <div className="pedidos__esqueleto" />
                </div>
            </main>
        );
    }

    return (
        <main className="pagina-pedidos">
            <header className="pedidos__encabezado">
                <span className="pedidos__eyebrow">TECHSTORE / TU CUENTA</span>
                <h1>Mis pedidos<span className="pedidos__punto">.</span></h1>
                <p>Consulta tus compras y mantente al tanto de cada pedido.</p>

                <div className="pedidos__contador">
                    <span>▤</span>
                    {pedidos.length} {pedidos.length === 1 ? 'pedido realizado' : 'pedidos realizados'}
                </div>
            </header>

            {error && (
                <div className="pedidos__alerta">
                    No pudimos cargar tus pedidos: {error}
                </div>
            )}

            {!error && pedidos.length === 0 && (
                <section className="pedidos__vacio">
                    <div className="pedidos__vacio-icono">📦</div>
                    <h2>Aún no tienes pedidos</h2>
                    <p>
                        Cuando realices tu primera compra, podrás consultar aquí
                        todos sus detalles y su estado.
                    </p>
                    <Link to="/" className="pedidos__boton">
                        Explorar catálogo <span>→</span>
                    </Link>
                </section>
            )}

            {!error && pedidos.length > 0 && (
                <section className="pedidos__lista">
                    {pedidos.map((pedido) => {
                        const estado = obtenerEstado(pedido.estado);

                        return (
                            <article className="pedidos__tarjeta" key={pedido._id}>
                                <header className="pedidos__tarjeta-cabecera">
                                    <div>
                                        <span className="pedidos__referencia">
                                            REFERENCIA DEL PEDIDO
                                        </span>
                                        <h2>Pedido #{pedido._id.slice(-6)}</h2>
                                        <p className="pedidos__fecha">
                                            Realizado el {formatoFecha(pedido.fecha)}
                                        </p>
                                    </div>

                                    <span className={`pedidos__estado pedidos__estado--${estado.clase}`}>
                                        {estado.icono} {estado.texto}
                                    </span>
                                </header>

                                <div className="pedidos__productos">
                                    <p className="pedidos__productos-titulo">
                                        DETALLE DE PRODUCTOS
                                    </p>

                                    {pedido.items.map((item, index) => (
                                        <div
                                            className="pedidos__producto"
                                            key={item._id || index}
                                        >
                                            <div className="pedidos__producto-info">
                                                <div className="pedidos__producto-icono">
                                                    ◈
                                                </div>

                                                <div>
                                                    <h3>{item.nombre}</h3>
                                                    <p>
                                                        {item.cantidad} × RD$ {formatoPrecio(item.precio)}
                                                    </p>
                                                </div>
                                            </div>

                                            <strong className="pedidos__producto-subtotal">
                                                RD$ {formatoPrecio(item.precio * item.cantidad)}
                                            </strong>
                                        </div>
                                    ))}
                                </div>

                                <footer className="pedidos__pie">
                                    <span>Total del pedido</span>
                                    <strong className="pedidos__total">
                                        RD$ {formatoPrecio(pedido.total)}
                                    </strong>
                                </footer>
                            </article>
                        );
                    })}
                </section>
            )}
        </main>
    );
}

export default MisPedidos;
