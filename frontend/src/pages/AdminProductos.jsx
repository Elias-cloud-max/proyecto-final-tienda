import { useEffect, useState } from 'react';
import { peticionAPI } from '../services/api';
import {
    formatearPrecio,
    obtenerUrlImagen,
    formatearCategoria
} from '../services/productos';
import '../styles/admin.css';

const formularioInicial = {
    nombre: '',
    descripcion: '',
    categoria: '',
    precio: '',
    stock: '',
    imagen: null
};

function AdminProductos() {
    const [productos, setProductos] = useState([]);
    const [formulario, setFormulario] = useState(formularioInicial);
    const [productoEditando, setProductoEditando] = useState(null);
    const [busqueda, setBusqueda] = useState('');
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');

    const cargarProductos = async () => {
        try {
            setCargando(true);
            setError('');

            const datos = await peticionAPI('/productos');
            const lista = Array.isArray(datos)
                ? datos
                : datos.productos || datos.data || [];

            setProductos(lista);
        } catch (err) {
            setError(err.message || 'No se pudieron cargar los productos.');
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarProductos();
    }, []);

    const cambiarCampo = (e) => {
        const { name, value, files } = e.target;

        setFormulario((actual) => ({
            ...actual,
            [name]: name === 'imagen' ? files[0] : value
        }));
    };

    const limpiarFormulario = () => {
        setFormulario(formularioInicial);
        setProductoEditando(null);

        const archivo = document.getElementById('admin-imagen');
        if (archivo) archivo.value = '';
    };

    const editarProducto = (producto) => {
        setProductoEditando(producto._id);
        setFormulario({
            nombre: producto.nombre || '',
            descripcion: producto.descripcion || '',
            categoria: producto.categoria || '',
            precio: producto.precio ?? '',
            stock: producto.stock ?? '',
            imagen: null
        });

        setMensaje('');
        setError('');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const guardarProducto = async (e) => {
        e.preventDefault();

        try {
            setGuardando(true);
            setError('');
            setMensaje('');

            const datos = new FormData();

            datos.append('nombre', formulario.nombre);
            datos.append('descripcion', formulario.descripcion);
            datos.append('categoria', formulario.categoria);
            datos.append('precio', formulario.precio);
            datos.append('stock', formulario.stock);

            if (formulario.imagen) {
                datos.append('imagen', formulario.imagen);
            }

            const editando = Boolean(productoEditando);

            await peticionAPI(
                editando ? `/productos/${productoEditando}` : '/productos',
                {
                    method: editando ? 'PUT' : 'POST',
                    body: datos
                }
            );

            setMensaje(
                editando
                    ? 'Producto actualizado correctamente.'
                    : 'Producto creado correctamente.'
            );

            limpiarFormulario();
            await cargarProductos();
        } catch (err) {
            setError(err.message || 'No se pudo guardar el producto.');
        } finally {
            setGuardando(false);
        }
    };

    const eliminarProducto = async (id) => {
        const confirmar = window.confirm(
            '¿Seguro que deseas eliminar este producto? Esta acción no se puede deshacer.'
        );

        if (!confirmar) return;

        try {
            setError('');
            setMensaje('');

            await peticionAPI(`/productos/${id}`, {
                method: 'DELETE'
            });

            setMensaje('Producto eliminado correctamente.');
            await cargarProductos();

            if (productoEditando === id) {
                limpiarFormulario();
            }
        } catch (err) {
            setError(err.message || 'No se pudo eliminar el producto.');
        }
    };

    const productosFiltrados = productos.filter((producto) => {
        const texto = busqueda.toLowerCase();

        return (
            producto.nombre?.toLowerCase().includes(texto) ||
            producto.categoria?.toLowerCase().includes(texto) ||
            producto.descripcion?.toLowerCase().includes(texto)
        );
    });

    return (
        <main className="admin-productos">
            <header className="admin-productos__encabezado">
                <div>
                    <span className="admin-productos__etiqueta">
                        ADMINISTRACIÓN / INVENTARIO
                    </span>
                    <h1>Administrar productos</h1>
                    <p>Gestiona el catálogo y el inventario de TechStore.</p>
                </div>

                <div className="admin-productos__contador">
                    <span>Productos registrados</span>
                    <strong>{productos.length}</strong>
                </div>
            </header>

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
                            {productoEditando ? 'MODIFICAR' : 'NUEVO REGISTRO'}
                        </span>
                        <h2>
                            {productoEditando
                                ? 'Editar producto'
                                : 'Agregar producto'}
                        </h2>
                    </div>

                    {productoEditando && (
                        <button
                            type="button"
                            className="admin-boton admin-boton--secundario"
                            onClick={limpiarFormulario}
                        >
                            Cancelar edición
                        </button>
                    )}
                </div>

                <form className="admin-formulario" onSubmit={guardarProducto}>
                    <div className="admin-formulario__rejilla">
                        <label>
                            Nombre del producto
                            <input
                                name="nombre"
                                value={formulario.nombre}
                                onChange={cambiarCampo}
                                placeholder="Ej. Laptop Lenovo"
                                required
                            />
                        </label>

                        <label>
                            Categoría
                            <input
                                name="categoria"
                                value={formulario.categoria}
                                onChange={cambiarCampo}
                                placeholder="Ej. laptops"
                                required
                            />
                        </label>

                        <label>
                            Precio (RD$)
                            <input
                                type="number"
                                name="precio"
                                value={formulario.precio}
                                onChange={cambiarCampo}
                                min="0.01"
                                step="0.01"
                                placeholder="15000"
                                required
                            />
                        </label>

                        <label>
                            Existencias
                            <input
                                type="number"
                                name="stock"
                                value={formulario.stock}
                                onChange={cambiarCampo}
                                min="0"
                                step="1"
                                placeholder="10"
                                required
                            />
                        </label>

                        <label className="admin-formulario__completo">
                            Descripción
                            <textarea
                                name="descripcion"
                                value={formulario.descripcion}
                                onChange={cambiarCampo}
                                placeholder="Describe las características del producto..."
                                rows="3"
                                required
                            />
                        </label>

                        <label className="admin-formulario__completo">
                            Imagen del producto
                            <input
                                id="admin-imagen"
                                type="file"
                                name="imagen"
                                accept="image/png,image/jpeg,image/webp,image/gif"
                                onChange={cambiarCampo}
                            />
                            <small>
                                Formatos JPG, PNG, WEBP o GIF. Máximo 5 MB.
                                {productoEditando && ' Si no seleccionas otra imagen, se conserva la actual.'}
                            </small>
                        </label>
                    </div>

                    <button
                        type="submit"
                        className="admin-boton admin-boton--principal"
                        disabled={guardando}
                    >
                        {guardando
                            ? 'Guardando...'
                            : productoEditando
                                ? 'Guardar cambios'
                                : 'Crear producto'}
                    </button>
                </form>
            </section>

            <section className="admin-panel">
                <div className="admin-panel__encabezado">
                    <div>
                        <span className="admin-panel__subtitulo">
                            CATÁLOGO
                        </span>
                        <h2>Productos registrados</h2>
                    </div>

                    <input
                        className="admin-busqueda"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        placeholder="Buscar producto..."
                    />
                </div>

                {cargando ? (
                    <p className="admin-estado">Cargando productos...</p>
                ) : productosFiltrados.length === 0 ? (
                    <p className="admin-estado">
                        No se encontraron productos.
                    </p>
                ) : (
                    <div className="admin-tabla-contenedor">
                        <table className="admin-tabla">
                            <thead>
                                <tr>
                                    <th>Producto</th>
                                    <th>Categoría</th>
                                    <th>Precio</th>
                                    <th>Stock</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>

                            <tbody>
                                {productosFiltrados.map((producto) => (
                                    <tr key={producto._id}>
                                        <td>
                                            <div className="admin-producto-info">
                                                {producto.imagen ? (
                                                    <img
                                                        src={obtenerUrlImagen(producto.imagen)}
                                                        alt={producto.nombre}
                                                    />
                                                ) : (
                                                    <div className="admin-producto-info__sin-imagen">
                                                        IMG
                                                    </div>
                                                )}

                                                <strong>{producto.nombre}</strong>
                                            </div>
                                        </td>

                                        <td>
                                            {formatearCategoria(producto.categoria)}
                                        </td>

                                        <td>
                                            {formatearPrecio(producto.precio)}
                                        </td>

                                        <td>
                                            <span className={
                                                producto.stock > 0
                                                    ? 'admin-stock'
                                                    : 'admin-stock admin-stock--agotado'
                                            }>
                                                {producto.stock}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="admin-acciones">
                                                <button
                                                    type="button"
                                                    className="admin-boton admin-boton--editar"
                                                    onClick={() => editarProducto(producto)}
                                                >
                                                    Editar
                                                </button>

                                                <button
                                                    type="button"
                                                    className="admin-boton admin-boton--eliminar"
                                                    onClick={() => eliminarProducto(producto._id)}
                                                >
                                                    Eliminar
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </main>
    );
}

export default AdminProductos;
