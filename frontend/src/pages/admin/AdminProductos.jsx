
import { useState, useEffect } from 'react';

import AdminLayout from '../../components/admin/AdminLayout';
import TablaProductos from '../../components/admin/TablaProductos';
import ProductoForm from '../../components/admin/ProductoForm';

import {
    obtenerProductos,
    crearProducto,
    actualizarProducto,
    eliminarProducto
} from '../../services/adminService';

export default function AdminProductos() {

    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);

    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [productoSeleccionado, setProductoSeleccionado] = useState(null);

    const [mensaje, setMensaje] = useState('');
    const [error, setError] = useState('');
    const [busqueda, setBusqueda] = useState('');

    const cargarProductos = async () => {

        try {

            setCargando(true);
            setError('');

            const datos = await obtenerProductos();

            setProductos(datos);

        } catch (error) {

            setError(error.message);

        } finally {

            setCargando(false);
        }
    };

    useEffect(() => {

        cargarProductos();

    }, []);

    const abrirNuevoProducto = () => {

        setProductoSeleccionado(null);
        setMostrarFormulario(true);
        setMensaje('');
        setError('');
    };

    const editarProducto = (producto) => {

        setProductoSeleccionado(producto);
        setMostrarFormulario(true);
        setMensaje('');
        setError('');

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    const cancelarFormulario = () => {

        setMostrarFormulario(false);
        setProductoSeleccionado(null);
    };

    const guardarProducto = async (datos) => {

        setGuardando(true);
        setMensaje('');
        setError('');

        try {

            if (productoSeleccionado) {

                await actualizarProducto(
                    productoSeleccionado._id,
                    datos
                );

                setMensaje('Producto actualizado correctamente.');

            } else {

                await crearProducto(datos);

                setMensaje('Producto creado correctamente.');
            }

            cancelarFormulario();

            await cargarProductos();

        } finally {

            setGuardando(false);
        }
    };

    const borrarProducto = async (producto) => {

        const confirmar = window.confirm(
            `¿Estas seguro de eliminar "${producto.nombre}"?`
        );

        if (!confirmar) return;

        try {

            setError('');
            setMensaje('');

            await eliminarProducto(producto._id);

            setMensaje('Producto eliminado correctamente.');

            if (productoSeleccionado?._id === producto._id) {
                cancelarFormulario();
            }

            await cargarProductos();

        } catch (error) {

            setError(error.message);
        }
    };

    const productosFiltrados = productos.filter((producto) => {

        const texto = busqueda.trim().toLowerCase();

        return (
            producto.nombre.toLowerCase().includes(texto) ||
            producto.categoria.toLowerCase().includes(texto)
        );
    });

    return (
        <AdminLayout>

            <header className="admin-header admin-header-actions">

                <div>
                    <h1>Gestion de productos</h1>
                    <p>
                        Administra el catalogo de TechStore.
                    </p>
                </div>

                <button
                    className="admin-btn"
                    onClick={abrirNuevoProducto}
                    disabled={guardando}
                >
                    + Nuevo producto
                </button>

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

            {mostrarFormulario && (

                <ProductoForm
                    producto={productoSeleccionado}
                    onGuardar={guardarProducto}
                    onCancelar={cancelarFormulario}
                    guardando={guardando}
                />

            )}

            <section className="admin-section">

                <div className="admin-header-actions">

                    <h2>Productos registrados ({productos.length})</h2>

                    <input
                        className="admin-search"
                        type="search"
                        placeholder="Buscar producto..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                    />

                </div>

                {cargando ? (

                    <p>Cargando productos...</p>

                ) : error ? (

                    <button
                        className="admin-btn"
                        onClick={cargarProductos}
                    >
                        Reintentar
                    </button>

                ) : (

                    <TablaProductos
                        productos={productosFiltrados}
                        onEditar={editarProducto}
                        onEliminar={borrarProducto}
                    />

                )}

            </section>

        </AdminLayout>
    );
}
