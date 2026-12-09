
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

import AdminLayout from '../../components/admin/AdminLayout';

import {
    obtenerProductos,
    obtenerPedidos
} from '../../services/adminService';

export default function AdminPanel() {

    const [productos, setProductos] = useState([]);
    const [pedidos, setPedidos] = useState([]);

    const [cargando, setCargando] = useState(true);
    const [errorProductos, setErrorProductos] = useState('');
    const [errorPedidos, setErrorPedidos] = useState('');

    useEffect(() => {

        const cargarEstadisticas = async () => {

            setCargando(true);

            const resultados = await Promise.allSettled([
                obtenerProductos(),
                obtenerPedidos()
            ]);

            if (resultados[0].status === 'fulfilled') {
                setProductos(resultados[0].value);
            } else {
                setErrorProductos(resultados[0].reason.message);
            }

            if (resultados[1].status === 'fulfilled') {
                setPedidos(resultados[1].value);
            } else {
                setErrorPedidos(resultados[1].reason.message);
            }

            setCargando(false);
        };

        cargarEstadisticas();

    }, []);

    const pedidosPendientes = pedidos.filter(
        pedido => pedido.estado === 'pendiente'
    ).length;

    const totalPedidos = pedidos.reduce(
        (total, pedido) => total + pedido.total,
        0
    );

    const formatearPrecio = (precio) => {
        return new Intl.NumberFormat('es-DO', {
            style: 'currency',
            currency: 'DOP'
        }).format(precio);
    };

    const formatearFecha = (fecha) => {
        return new Date(fecha).toLocaleDateString('es-DO');
    };

    const pedidosRecientes = [...pedidos]
        .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
        .slice(0, 5);

    return (
        <AdminLayout>

            <header className="admin-header">

                <h1>Panel administrativo</h1>

                <p>
                    Bienvenido al centro de administracion de TechStore.
                </p>

            </header>

            {errorProductos && (
                <div className="admin-message error">
                    No se pudieron cargar los productos: {errorProductos}
                </div>
            )}

            <div className="admin-stats">

                <div className="admin-stat-card">

                    <h3>Productos registrados</h3>

                    <strong>
                        {cargando || errorProductos
                            ? '-'
                            : productos.length}
                    </strong>

                </div>

                <div className="admin-stat-card purple">

                    <h3>Pedidos registrados</h3>

                    <strong>
                        {cargando || errorPedidos
                            ? '-'
                            : pedidos.length}
                    </strong>

                </div>

                <div className="admin-stat-card orange">

                    <h3>Pedidos pendientes</h3>

                    <strong>
                        {cargando || errorPedidos
                            ? '-'
                            : pedidosPendientes}
                    </strong>

                </div>

                <div className="admin-stat-card green">

                    <h3>Importe total de pedidos</h3>

                    <strong>
                        {cargando || errorPedidos
                            ? '-'
                            : formatearPrecio(totalPedidos)}
                    </strong>

                </div>

            </div>

            <section className="admin-section">

                <h2>Acciones rapidas</h2>

                <p>
                    Accede directamente a las principales
                    funciones administrativas.
                </p>

                <div className="admin-actions">

                    <Link
                        to="/admin/productos"
                        className="admin-btn"
                    >
                        Gestionar productos
                    </Link>

                    <Link
                        to="/admin/pedidos"
                        className="admin-btn admin-btn-secondary"
                    >
                        Gestionar pedidos
                    </Link>

                </div>

            </section>

            <section className="admin-section">

                <div className="admin-header-actions">

                    <h2>Pedidos recientes</h2>

                    <Link
                        to="/admin/pedidos"
                        className="admin-btn admin-btn-secondary"
                    >
                        Ver todos
                    </Link>

                </div>

                {cargando ? (

                    <p>Cargando pedidos...</p>

                ) : errorPedidos ? (

                    <div className="admin-empty">

                        <h3>Pedidos no disponibles</h3>

                        <p>
                            No se pudo consultar el servicio de pedidos.
                        </p>

                    </div>

                ) : pedidosRecientes.length === 0 ? (

                    <div className="admin-empty">

                        <h3>No hay pedidos recientes</h3>

                        <p>
                            Los pedidos de los clientes apareceran aqui.
                        </p>

                    </div>

                ) : (

                    <div className="admin-table-container">

                        <table className="admin-table">

                            <thead>

                                <tr>
                                    <th>Pedido</th>
                                    <th>Cliente</th>
                                    <th>Fecha</th>
                                    <th>Total</th>
                                    <th>Estado</th>
                                </tr>

                            </thead>

                            <tbody>

                                {pedidosRecientes.map(pedido => (

                                    <tr key={pedido._id}>

                                        <td>
                                            #{pedido._id
                                                .slice(-8)
                                                .toUpperCase()}
                                        </td>

                                        <td>
                                            {pedido.usuario?.nombre ||
                                                'Usuario no disponible'}
                                        </td>

                                        <td>
                                            {formatearFecha(pedido.fecha)}
                                        </td>

                                        <td>
                                            {formatearPrecio(pedido.total)}
                                        </td>

                                        <td>

                                            <span className={
                                                `admin-order-status ${pedido.estado}`
                                            }>
                                                {pedido.estado}
                                            </span>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </section>

        </AdminLayout>
    );
}
