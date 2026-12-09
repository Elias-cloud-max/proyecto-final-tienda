
import { useState, useEffect } from 'react';

import AdminLayout from '../../components/admin/AdminLayout';
import TablaPedidos from '../../components/admin/TablaPedidos';

import {
    obtenerPedidos,
    actualizarEstadoPedido
} from '../../services/adminService';

export default function AdminPedidos() {

    const [pedidos, setPedidos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [actualizando, setActualizando] = useState(null);

    const [mensaje, setMensaje] = useState('');
    const [error, setError] = useState('');

    const [busqueda, setBusqueda] = useState('');
    const [filtroEstado, setFiltroEstado] = useState('todos');

    const cargarPedidos = async () => {

        try {

            setCargando(true);
            setError('');

            const datos = await obtenerPedidos();

            setPedidos(datos);

        } catch (error) {

            setError(error.message);

        } finally {

            setCargando(false);
        }
    };

    useEffect(() => {

        cargarPedidos();

    }, []);

    const cambiarEstado = async (id, estado) => {

        const confirmar = window.confirm(
            `¿Deseas cambiar el estado del pedido a "${estado}"?`
        );

        if (!confirmar) return;

        try {

            setActualizando(id);
            setMensaje('');
            setError('');

            await actualizarEstadoPedido(id, estado);

            setMensaje(
                'Estado del pedido actualizado correctamente.'
            );

            await cargarPedidos();

        } catch (error) {

            setError(error.message);

        } finally {

            setActualizando(null);
        }
    };

    const pendientes = pedidos.filter(
        pedido => pedido.estado === 'pendiente'
    ).length;

    const enviados = pedidos.filter(
        pedido => pedido.estado === 'enviado'
    ).length;

    const entregados = pedidos.filter(
        pedido => pedido.estado === 'entregado'
    ).length;

    const pedidosFiltrados = pedidos.filter((pedido) => {

        const texto = busqueda.trim().toLowerCase();

        const coincideBusqueda =
            pedido._id.toLowerCase().includes(texto) ||
            (pedido.usuario?.nombre || '')
                .toLowerCase().includes(texto) ||
            (pedido.usuario?.email || '')
                .toLowerCase().includes(texto);

        const coincideEstado =
            filtroEstado === 'todos' ||
            pedido.estado === filtroEstado;

        return coincideBusqueda && coincideEstado;
    });

    return (
        <AdminLayout>

            <header className="admin-header">

                <h1>Gestion de pedidos</h1>

                <p>
                    Consulta y administra los pedidos de TechStore.
                </p>

            </header>

            {mensaje && (
                <div className="admin-message success">
                    {mensaje}
                </div>
            )}

            {error && (
                <div className="admin-message error">
                    {error}
                </div>
            )}

            <div className="admin-stats admin-order-stats">

                <div className="admin-stat-card orange">
                    <h3>Pedidos pendientes</h3>
                    <strong>
                        {cargando || error ? '-' : pendientes}
                    </strong>
                </div>

                <div className="admin-stat-card">
                    <h3>Pedidos enviados</h3>
                    <strong>
                        {cargando || error ? '-' : enviados}
                    </strong>
                </div>

                <div className="admin-stat-card green">
                    <h3>Pedidos entregados</h3>
                    <strong>
                        {cargando || error ? '-' : entregados}
                    </strong>
                </div>

            </div>

            <section className="admin-section">

                <div className="admin-header-actions">

                    <h2>
                        Pedidos registrados ({pedidos.length})
                    </h2>

                    <div className="admin-filters">

                        <input
                            type="search"
                            className="admin-search"
                            placeholder="Buscar cliente o pedido..."
                            value={busqueda}
                            onChange={(e) =>
                                setBusqueda(e.target.value)
                            }
                        />

                        <select
                            className="admin-status-select"
                            aria-label="Filtrar por estado"
                            value={filtroEstado}
                            onChange={(e) =>
                                setFiltroEstado(e.target.value)
                            }
                        >

                            <option value="todos">
                                Todos los estados
                            </option>

                            <option value="pendiente">
                                Pendientes
                            </option>

                            <option value="enviado">
                                Enviados
                            </option>

                            <option value="entregado">
                                Entregados
                            </option>

                        </select>

                    </div>

                </div>

                {cargando ? (

                    <p>Cargando pedidos...</p>

                ) : error ? (

                    <button
                        className="admin-btn"
                        onClick={cargarPedidos}
                    >
                        Reintentar
                    </button>

                ) : (

                    <TablaPedidos
                        pedidos={pedidosFiltrados}
                        onCambiarEstado={cambiarEstado}
                        actualizando={actualizando}
                    />

                )}

            </section>

        </AdminLayout>
    );
}
