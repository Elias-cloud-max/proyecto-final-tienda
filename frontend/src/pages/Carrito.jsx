import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { API_URL } from '../services/api';

function Carrito() {
    const {
        carrito,
        total,
        cantidadTotal,
        quitarDelCarrito,
        actualizarCantidad,
        vaciarCarrito
    } = useCart();

    const [procesando, setProcesando] = useState(false);
    const [mensaje, setMensaje] = useState('');
    const [error, setError] = useState('');

    const finalizarCompra = async () => {
        setMensaje('');
        setError('');

        const token = localStorage.getItem('techstore_token');

        if (!token) {
            setError('Debes iniciar sesión para realizar una compra.');
            return;
        }

        setProcesando(true);

        try {
            const respuesta = await fetch(`${API_URL}/pedidos`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    items: carrito.map((producto) => ({
                        producto: producto._id,
                        cantidad: producto.cantidad
                    }))
                })
            });

            const datos = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(datos.mensaje || 'No se pudo realizar el pedido.');
            }

            vaciarCarrito();
            setMensaje('¡Compra realizada correctamente! Tu pedido ha sido registrado.');
        } catch (error) {
            setError(error.message);
        } finally {
            setProcesando(false);
        }
    };

    if (carrito.length === 0) {
        return (
            <main>
                <h1>Mi carrito</h1>
                <p>Tu carrito está vacío.</p>
                <p>Agrega productos para comenzar tu compra.</p>

                {mensaje && <p>{mensaje}</p>}
            </main>
        );
    }

    return (
        <main>
            <h1>Mi carrito</h1>

            <p>Productos en el carrito: {cantidadTotal}</p>

            {carrito.map((producto) => (
                <article key={producto._id}>
                    {producto.imagen && (
                        <img
                            src={producto.imagen}
                            alt={producto.nombre}
                            width="100"
                        />
                    )}

                    <h2>{producto.nombre}</h2>

                    <p>Precio: RD$ {producto.precio.toFixed(2)}</p>

                    <label>
                        Cantidad:
                        <input
                            type="number"
                            min="1"
                            max={producto.stock}
                            value={producto.cantidad}
                            onChange={(e) =>
                                actualizarCantidad(
                                    producto._id,
                                    Number(e.target.value)
                                )
                            }
                        />
                    </label>

                    <p>
                        Subtotal: RD$ {(producto.precio * producto.cantidad).toFixed(2)}
                    </p>

                    <button onClick={() => quitarDelCarrito(producto._id)}>
                        Eliminar
                    </button>
                </article>
            ))}

            <h2>Total: RD$ {total.toFixed(2)}</h2>

            {error && <p>{error}</p>}
            {mensaje && <p>{mensaje}</p>}

            <button onClick={vaciarCarrito} disabled={procesando}>
                Vaciar carrito
            </button>

            <button onClick={finalizarCompra} disabled={procesando}>
                {procesando ? 'Procesando compra...' : 'Finalizar compra'}
            </button>
        </main>
    );
}

export default Carrito;
