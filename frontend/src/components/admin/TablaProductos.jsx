
import { API_URL } from '../../services/api';

export default function TablaProductos({
    productos,
    onEditar,
    onEliminar
}) {

    const obtenerImagen = (imagen) => {

        if (!imagen) return null;

        if (imagen.startsWith('http://') ||
            imagen.startsWith('https://')) {
            return imagen;
        }

        return `${API_URL}/${imagen.replace(/^\/+/, '')}`;
    };

    const formatearPrecio = (precio) => {
        return new Intl.NumberFormat('es-DO', {
            style: 'currency',
            currency: 'DOP'
        }).format(precio);
    };

    if (productos.length === 0) {
        return (
            <div className="admin-empty">
                <h3>No hay productos registrados</h3>
                <p>Agrega un producto para comenzar.</p>
            </div>
        );
    }

    return (
        <div className="admin-table-container">

            <table className="admin-table">

                <thead>
                    <tr>
                        <th>Imagen</th>
                        <th>Nombre</th>
                        <th>Categoria</th>
                        <th>Precio</th>
                        <th>Stock</th>
                        <th>Acciones</th>
                    </tr>
                </thead>

                <tbody>

                    {productos.map((producto) => (

                        <tr key={producto._id}>

                            <td>
                                {producto.imagen ? (
                                    <img
                                        src={obtenerImagen(producto.imagen)}
                                        alt={producto.nombre}
                                        className="admin-product-image"
                                    />
                                ) : (
                                    <div className="admin-no-image">
                                        Sin imagen
                                    </div>
                                )}
                            </td>

                            <td>
                                <strong>{producto.nombre}</strong>
                            </td>

                            <td>
                                <span className="admin-category">
                                    {producto.categoria}
                                </span>
                            </td>

                            <td>
                                {formatearPrecio(producto.precio)}
                            </td>

                            <td>
                                <span className={
                                    producto.stock === 0
                                        ? 'admin-stock agotado'
                                        : producto.stock <= 5
                                            ? 'admin-stock bajo'
                                            : 'admin-stock disponible'
                                }>
                                    {producto.stock} unidades
                                </span>
                            </td>

                            <td>
                                <div className="admin-table-actions">

                                    <button
                                        type="button"
                                        className="admin-btn admin-btn-edit"
                                        onClick={() => onEditar(producto)}
                                    >
                                        Editar
                                    </button>

                                    <button
                                        type="button"
                                        className="admin-btn admin-btn-danger"
                                        onClick={() => onEliminar(producto)}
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
    );
}
