import { useEffect, useState } from 'react';
import { peticionAPI } from '../services/api';
import { formatearPrecio } from '../services/productos';
import '../styles/admin.css';

const estados = ['pendiente', 'enviado', 'entregado'];

function AdminPedidos() {
    const [pedidos, setPedidos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');
    const [actualizando, setActualizando] = useState('');

    const cargarPedidos = async () => {
        try {
            setCargando(true);
            setError('');

            const datos = await peticionAPI('/pedidos/admin');
            setPedidos(Array.isArray(datos) ? datos : datos.pedidos || []);
        } catch (err) {
            setError(err.message || 'No se pudieron cargar los pedidos.');
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarPedidos();
    }, []);

    const cambiarEstado = async (pedidoId, nuevoEstado) => {
        try {
            setActualizando(pedidoId);
            setError('');
            setMensaje('');

            const respuesta = await peticionAPI(
                `/pedidos/admin/${pedidoId}/estado`,
                {
                    method: 'PATCH',
                    body: JSON.stringify({ estado: nuevoEstado })
                }
            );

            setPedidos((actuales) =>
                actuales.map((pedido) =>
                    pedido._id === pedidoId
                        ? respuesta.pedido
                        : pedido
                )
            );

            setMensaje('El estado del pedido fue actualizado correctamente.');
        } catch (err) {
            setError(err.message || 'No se pudo actualizar el pedido.');
        } finally {
            setActualizando('');
        }
    };

    const contarEstado = (estado) =>
        pedidos.filter((pedido) => pedido.estado === estado).length;

    const fechaFormato = (fecha) =>
        new Date(fecha).toLocaleString('es-DO', {
            dateStyle: 'medium',
            timeStyle: 'short'
        });

    const numeroPedido = (id) =>
        id ? `#${id.slice(-8).toUpperCase()}` : 'Sin número';

    return (
        <main className="admin-productos admin-pedidos">
            <header className="admin-productos__encabezado">
                <div>
                    <span className="admin-productos__etiqueta">
                        ADMINISTRACIÓN / VENTAS
                    </span>
                    <h1>Administrar pedidos</h1>
                    <p>Consulta las compras de tus clientes y gestiona sus entregas.</p>
                </div>

                <div className="admin-productos__contador">
                    <span>Total de pedidos</span>
                    <strong>{pedidos.length}</strong>
                </div>
            </header>

            <section className="admin-resumen-pedidos">
                <article className="admin-resumen-pedidos__tarjeta">
                    <span>Pendientes</span>
                    <strong>{contarEstado('pendiente')}</strong>
                    <small>Esperando procesamiento</small>
                </article>

                <article className="admin-resumen-pedidos__tarjeta">
                    <span>Enviados</span>
                    <strong>{contarEstado('enviado')}</strong>
                    <small>Pedidos en camino</small>
                </article>

                <article className="admin-resumen-pedidos__tarjeta">
                    <span>Entregados</span>
                    <strong>{contarEstado('entregado')}</strong>
                    <small>Compras completadas</small>
                </article>
            </section>

            {error && (
                <div className="admin-alerta admin-alerta--error">
                    {error}
                </div>
            )}

            {mensaje && (
                <div className="admin-alerta admin-alerta--exito">
                    {mensaje}
                </div>
            )}

            <section className="admin-panel">
                <div className="admin-panel__encabezado">
                    <div>
                        <span className="admin-panel__subtitulo">
                            OPERACIONES
                        </span>
                        <h2>Pedidos de clientes</h2>
                    </div>

                    <button
                        type="button"
                        className="admin-boton admin-boton--secundario"
                        onClick={cargarPedidos}
                        disabled={cargando}
                    >
                        Actualizar lista
                    </button>
                </div>

                {cargando ? (
                    <p className="admin-estado">Cargando pedidos...</p>
                ) : pedidos.length === 0 ? (
                    <div className="admin-estado">
                        <h3>Todavía no hay pedidos</h3>
                        <p>Cuando un cliente realice una compra, aparecerá aquí.</p>
                    </div>
                ) : (
                    <div className="admin-lista-pedidos">
                        {pedidos.map((pedido) => (
                            <article
                                className="admin-pedido"
                                key={pedido._id}
                            >
                                <div className="admin-pedido__encabezado">
                                    <div>
                                        <span className="admin-panel__subtitulo">
                                            ORDEN DE COMPRA
                                        </span>
                                        <h3>{numeroPedido(pedido._id)}</h3>
                                        <small>{fechaFormato(pedido.fecha)}</small>
                                    </div>

                                    <span className={`admin-pedido__estado admin-pedido__estado--${pedido.estado}`}>
                                        {pedido.estado}
                                    </span>
                                </div>

                                <div className="admin-pedido__cliente">
                                    <div>
                                        <span>Cliente</span>
                                        <strong>
                                            {pedido.usuario?.nombre || 'Usuario no disponible'}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Correo electrónico</span>
                                        <strong>
                                            {pedido.usuario?.email || 'No disponible'}
                                        </strong>
                                    </div>
                                </div>

                                <div className="admin-pedido__productos">
                                    <h4>Productos comprados</h4>

                                    {pedido.items?.map((item, indice) => (
                                        <div
                                            className="admin-pedido__producto"
                                            key={`${pedido._id}-${indice}`}
                                        >
                                            <div>
                                                <strong>{item.nombre}</strong>
                                                <small>
                                                    {item.cantidad} unidad(es) x {formatearPrecio(item.precio)}
                                                </small>
                                            </div>

                                            <strong>
                                                {formatearPrecio(item.precio * item.cantidad)}
                                            </strong>
                                        </div>
                                    ))}
                                </div>

                                <div className="admin-pedido__pie">
                                    <div>
                                        <span>Total de la compra</span>
                                        <strong>{formatearPrecio(pedido.total)}</strong>
                                    </div>

                                    <label className="admin-pedido__control">
                                        Actualizar estado
                                        <select
                                            value={pedido.estado}
                                            disabled={actualizando === pedido._id}
                                            onChange={(e) =>
                                                cambiarEstado(pedido._id, e.target.value)
                                            }
                                        >
                                            {estados.map((estado) => (
                                                <option key={estado} value={estado}>
                                                    {estado.charAt(0).toUpperCase() + estado.slice(1)}
                                                </option>
                                            ))}
                                        </select>

                                        {actualizando === pedido._id && (
                                            <small>Actualizando...</small>
                                        )}
                                    </label>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
}

export default AdminPedidos;
