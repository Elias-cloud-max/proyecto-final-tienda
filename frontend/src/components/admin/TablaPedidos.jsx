
const estados = [
    'pendiente',
    'enviado',
    'entregado'
];

export default function TablaPedidos({
    pedidos,
    onCambiarEstado,
    actualizando
}) {

    const formatearPrecio = (precio) => {
        return new Intl.NumberFormat('es-DO', {
            style: 'currency',
            currency: 'DOP'
        }).format(precio);
    };

    const formatearFecha = (fecha) => {
        return new Date(fecha).toLocaleString('es-DO', {
            dateStyle: 'short',
            timeStyle: 'short'
        });
    };

    if (pedidos.length === 0) {
        return (
            <div className="admin-empty">
                <h3>No hay pedidos registrados</h3>
                <p>
                    Los pedidos de los clientes apareceran aqui.
                </p>
            </div>
        );
    }

    return (
        <div className="admin-table-container">

            <table className="admin-table">

                <thead>
                    <tr>
                        <th>Pedido</th>
                        <th>Cliente</th>
                        <th>Productos</th>
                        <th>Fecha</th>
                        <th>Total</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                    </tr>
                </thead>

                <tbody>

                    {pedidos.map((pedido) => (

                        <tr key={pedido._id}>

                            <td>
                                <strong>
                                    #{pedido._id.slice(-8).toUpperCase()}
                                </strong>
                            </td>

                            <td>
                                <div className="admin-order-client">

                                    <strong>
                                        {pedido.usuario?.nombre ||
                                            'Usuario no disponible'}
                                    </strong>

                                    <small>
                                        {pedido.usuario?.email || ''}
                                    </small>

                                </div>
                            </td>

                            <td>
                                <div className="admin-order-items">

                                    {pedido.items.map((item, index) => (

                                        <div
                                            key={index}
                                            className="admin-order-item"
                                        >
                                            <strong>
                                                {item.nombre}
                                            </strong>

                                            <small>
                                                {item.cantidad} x {
                                                    formatearPrecio(item.precio)
                                                }
                                            </small>
                                        </div>

                                    ))}

                                </div>
                            </td>

                            <td>
                                {formatearFecha(pedido.fecha)}
                            </td>

                            <td>
                                <strong>
                                    {formatearPrecio(pedido.total)}
                                </strong>
                            </td>

                            <td>
                                <span className={
                                    `admin-order-status ${pedido.estado}`
                                }>
                                    {pedido.estado}
                                </span>
                            </td>

                            <td>

                                <select
                                    className="admin-status-select"
                                    aria-label={`Estado del pedido ${pedido._id}`}
                                    value={pedido.estado}
                                    disabled={actualizando !== null}
                                    onChange={(e) =>
                                        onCambiarEstado(
                                            pedido._id,
                                            e.target.value
                                        )
                                    }
                                >

                                    {estados.map((estado) => (

                                        <option
                                            key={estado}
                                            value={estado}
                                        >
                                            {estado.charAt(0).toUpperCase() +
                                                estado.slice(1)}
                                        </option>

                                    ))}

                                </select>

                                {actualizando === pedido._id && (
                                    <small>Actualizando...</small>
                                )}

                            </td>

                        </tr>

                    ))}

                </tbody>

            </table>

        </div>
    );
}
