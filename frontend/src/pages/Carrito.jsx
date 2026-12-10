import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { peticionAPI } from '../services/api';
import '../styles/carrito.css';

const formatoPrecio = (valor) =>
    Number(valor || 0).toLocaleString('es-DO', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

function Carrito() {
    const {
        carrito,
        total,
        cantidadTotal,
        quitarDelCarrito,
        actualizarCantidad,
        vaciarCarrito
    } = useCart();

    const { usuario } = useAuth();

    const [procesando, setProcesando] = useState(false);
    const [mensaje, setMensaje] = useState('');
    const [error, setError] = useState('');

    const finalizarCompra = async () => {
        setMensaje('');
        setError('');

        if (!usuario) {
            setError('Debes iniciar sesión para realizar una compra.');
            return;
        }

        if (carrito.length === 0) {
            setError('Tu carrito está vacío.');
            return;
        }

        setProcesando(true);

        try {
            await peticionAPI('/pedidos', {
                method: 'POST',
                body: JSON.stringify({
                    items: carrito.map((producto) => ({
                        producto: producto._id,
                        cantidad: producto.cantidad
                    }))
                })
            });

            vaciarCarrito();
            setMensaje('¡Compra realizada correctamente! Tu pedido ha sido registrado.');
        } catch (error) {
            setError(error.message);
        } finally {
            setProcesando(false);
        }
    };

    const cambiarCantidad = (producto, cantidad) => {
        const nuevaCantidad = Math.max(
            1,
            Math.min(producto.stock, cantidad)
        );

        actualizarCantidad(producto._id, nuevaCantidad);
    };

    const confirmarVaciar = () => {
        if (window.confirm('¿Seguro que deseas eliminar todos los productos del carrito?')) {
            vaciarCarrito();
            setError('');
        }
    };

    if (carrito.length === 0) {
        return (
            <main className="carrito pagina-carrito">
                <header className="carrito__encabezado">
                    <span className="carrito__eyebrow">TECHSTORE / TU COMPRA</span>
                    <h1>Mi carrito</h1>
                    <p>Todos tus productos favoritos, en un solo lugar.</p>
                </header>

                {mensaje && <div className="carrito__alerta carrito__alerta--exito">{mensaje}</div>}
                {error && <div className="carrito__alerta carrito__alerta--error">{error}</div>}

                <section className="carrito__vacio">
                    <div className="carrito__vacio-icono">🛍️</div>
                    <h2>Tu carrito está esperando</h2>
                    <p>Aún no has agregado productos. Explora nuestro catálogo y encuentra algo que te guste.</p>
                    <Link to="/" className="carrito__boton carrito__boton--principal">
                        Explorar productos
                        <span>→</span>
                    </Link>
                </section>
            </main>
        );
    }

    return (
        <main className="carrito pagina-carrito">
            <header className="carrito__encabezado">
                <span className="carrito__eyebrow">TECHSTORE / TU COMPRA</span>
                <h1>Mi carrito<span className="carrito__punto">.</span></h1>
                <p>Revisa tus productos antes de completar tu pedido.</p>
                <div className="carrito__contador">
                    <span>🛒</span>
                    {cantidadTotal} {cantidadTotal === 1 ? 'producto' : 'productos'}
                </div>
            </header>

            {error && <div className="carrito__alerta carrito__alerta--error">{error}</div>}
            {mensaje && <div className="carrito__alerta carrito__alerta--exito">{mensaje}</div>}

            <div className="carrito__contenido">
                <section className="carrito__lista">
                    <div className="carrito__lista-titulo">
                        <h2>Productos seleccionados</h2>
                        <span>{carrito.length} artículos</span>
                    </div>

                    {carrito.map((producto) => (
                        <article className="carrito__producto" key={producto._id}>
                            <div className="carrito__imagen">
                                {producto.imagen ? (
                                    <img src={producto.imagen} alt={producto.nombre} />
                                ) : (
                                    <span>📦</span>
                                )}
                            </div>

                            <div className="carrito__producto-info">
                                <span className="carrito__producto-etiqueta">TECHSTORE</span>
                                <h3>{producto.nombre}</h3>
                                <p className="carrito__precio-unitario">
                                    RD$ {formatoPrecio(producto.precio)} <span>/ unidad</span>
                                </p>
                                <span className="carrito__stock">
                                    {producto.stock} unidades disponibles
                                </span>
                            </div>

                            <div className="carrito__producto-acciones">
                                <span className="carrito__subtotal-label">Subtotal</span>
                                <strong className="carrito__subtotal">
                                    RD$ {formatoPrecio(producto.precio * producto.cantidad)}
                                </strong>

                                <div className="carrito__cantidad">
                                    <button
                                        type="button"
                                        aria-label={`Reducir cantidad de ${producto.nombre}`}
                                        disabled={producto.cantidad <= 1}
                                        onClick={() => cambiarCantidad(producto, producto.cantidad - 1)}
                                    >
                                        −
                                    </button>
                                    <span>{producto.cantidad}</span>
                                    <button
                                        type="button"
                                        aria-label={`Aumentar cantidad de ${producto.nombre}`}
                                        disabled={producto.cantidad >= producto.stock}
                                        onClick={() => cambiarCantidad(producto, producto.cantidad + 1)}
                                    >
                                        +
                                    </button>
                                </div>

                                <button
                                    type="button"
                                    className="carrito__eliminar"
                                    onClick={() => quitarDelCarrito(producto._id)}
                                >
                                    <span>✕</span> Eliminar
                                </button>
                            </div>
                        </article>
                    ))}

                    <Link to="/" className="carrito__seguir-comprando">
                        <span>←</span> Seguir comprando
                    </Link>
                </section>

                <aside className="carrito__resumen">
                    <div className="carrito__resumen-cabecera">
                        <span>RESUMEN DE COMPRA</span>
                        <div>✦</div>
                    </div>

                    <h2>Tu pedido</h2>

                    <div className="carrito__resumen-linea">
                        <span>Productos ({cantidadTotal})</span>
                        <strong>RD$ {formatoPrecio(total)}</strong>
                    </div>

                    <div className="carrito__resumen-linea">
                        <span>Envío</span>
                        <strong className="carrito__envio">Por confirmar</strong>
                    </div>

                    <div className="carrito__resumen-separador" />

                    <div className="carrito__total">
                        <span>Total de productos</span>
                        <strong>RD$ {formatoPrecio(total)}</strong>
                    </div>

                    <p className="carrito__nota">
                        El costo de envío, si aplica, se confirmará al coordinar tu pedido.
                    </p>

                    <button
                        type="button"
                        className="carrito__boton carrito__boton--principal carrito__finalizar"
                        onClick={finalizarCompra}
                        disabled={procesando}
                    >
                        {procesando ? 'Procesando compra...' : 'Finalizar compra'}
                        {!procesando && <span>→</span>}
                    </button>

                    <div className="carrito__seguridad">
                        <span>🔒</span>
                        Tu compra está protegida
                    </div>

                    <button
                        type="button"
                        className="carrito__vaciar"
                        onClick={confirmarVaciar}
                        disabled={procesando}
                    >
                        Vaciar carrito
                    </button>
                </aside>
            </div>
        </main>
    );
}

export default Carrito;
