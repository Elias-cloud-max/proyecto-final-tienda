import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { peticionAPI } from '../services/api';
import { formatearPrecio } from '../services/productos';
import '../styles/admin.css';

function AdminDashboard() {
    const [productos, setProductos] = useState([]);
    const [pedidos, setPedidos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const cargarResumen = async () => {
            try {
                const [datosProductos, datosPedidos] = await Promise.all([
                    peticionAPI('/productos'),
                    peticionAPI('/pedidos/admin')
                ]);

                setProductos(
                    Array.isArray(datosProductos)
                        ? datosProductos
                        : datosProductos.productos || datosProductos.data || []
                );

                setPedidos(
                    Array.isArray(datosPedidos)
                        ? datosPedidos
                        : datosPedidos.pedidos || []
                );
            } catch (err) {
                setError(err.message || 'No se pudo cargar el resumen administrativo.');
            } finally {
                setCargando(false);
            }
        };

        cargarResumen();
    }, []);

    const pendientes = pedidos.filter(p => p.estado === 'pendiente').length;
    const pocoInventario = productos.filter(p => Number(p.stock) <= 5).length;
    const totalVendido = pedidos.reduce((total, pedido) => total + Number(pedido.total || 0), 0);

    const estadisticas = [
        {
            titulo: 'Productos registrados',
            valor: productos.length,
            icono: '📦',
            descripcion: 'Productos en la tienda',
            enlace: '/admin/productos'
        },
        {
            titulo: 'Pedidos recibidos',
            valor: pedidos.length,
            icono: '🛍️',
            descripcion: 'Pedidos de los clientes',
            enlace: '/admin/pedidos'
        },
        {
            titulo: 'Pedidos pendientes',
            valor: pendientes,
            icono: '⏳',
            descripcion: 'Pendientes de gestionar',
            enlace: '/admin/pedidos'
        },
        {
            titulo: 'Inventario bajo',
            valor: pocoInventario,
            icono: '⚠️',
            descripcion: 'Productos con 5 unidades o menos',
            enlace: '/admin/productos'
        }
    ];

    return (
<main className="admin-contenedor admin-dashboard">
            <section className="admin-dashboard-encabezado">
                <div>
                    <span className="admin-dashboard-etiqueta">TECHSTORE / ADMINISTRACIÓN</span>
                    <h1>Panel administrativo</h1>
                    <p>Bienvenido al centro de control de TechStore. Desde aquí puedes supervisar tu tienda.</p>
                </div>
                <div className="admin-dashboard-icono">⚡</div>
            </section>

            {error && <div className="admin-alerta-error">{error}</div>}

            <section className="admin-dashboard-seccion">
                <div className="admin-dashboard-titulo">
                    <div>
                        <h2>Resumen general</h2>
                        <p>Estado actual de tu tienda</p>
                    </div>
                </div>

                <div className="admin-dashboard-grid">
                    {estadisticas.map((dato) => (
                        <Link to={dato.enlace} className="admin-dashboard-card" key={dato.titulo}>
                            <div className="admin-dashboard-card-arriba">
                                <span className="admin-dashboard-card-icono">{dato.icono}</span>
                                <span className="admin-dashboard-card-flecha">↗</span>
                            </div>
                            <span className="admin-dashboard-card-valor">
                                {cargando ? '...' : dato.valor}
                            </span>
                            <h3>{dato.titulo}</h3>
                            <p>{dato.descripcion}</p>
                        </Link>
                    ))}
                </div>
            </section>

            <section className="admin-dashboard-ventas">
                <div>
                    <span>VOLUMEN TOTAL DE PEDIDOS</span>
                    <h2>{cargando ? '...' : formatearPrecio(totalVendido)}</h2>
                    <p>Suma de los importes de todos los pedidos registrados.</p>
                </div>
                <span className="admin-dashboard-ventas-icono">💰</span>
            </section>

            <section className="admin-dashboard-seccion">
                <div className="admin-dashboard-titulo">
                    <div>
                        <h2>Accesos rápidos</h2>
                        <p>Gestiona las áreas principales de tu tienda</p>
                    </div>
                </div>

                <div className="admin-dashboard-accesos">
                    <Link to="/admin/productos" className="admin-dashboard-acceso">
                        <span>📦</span>
                        <div>
                            <h3>Administrar productos</h3>
                            <p>Agregar, editar y eliminar productos del catálogo.</p>
                        </div>
                        <strong>→</strong>
                    </Link>

                    <Link to="/admin/pedidos" className="admin-dashboard-acceso">
                        <span>🛒</span>
                        <div>
                            <h3>Administrar pedidos</h3>
                            <p>Consultar pedidos y actualizar sus estados.</p>
                        </div>
                        <strong>→</strong>
                    </Link>
                </div>
            </section>
        </main>
    );
}

export default AdminDashboard;
