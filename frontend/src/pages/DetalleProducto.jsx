import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatearPrecio, obtenerUrlImagen } from '../services/productos';
import { API_URL } from '../services/api';
import '../styles/catalogo.css';

function DetalleProducto() {
    const { id } = useParams();
    const { carrito, agregarAlCarrito } = useCart();

    const [producto, setProducto] = useState(null);
    const [cantidad, setCantidad] = useState(1);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');

    useEffect(() => {
        const controlador = new AbortController();

        setCargando(true);
        setError('');
        setMensaje('');
        setCantidad(1);

        fetch(`${API_URL}/productos/${id}`, { signal: controlador.signal })
            .then(async (respuesta) => {
                const datos = await respuesta.json();
                if (!respuesta.ok) {
                    throw new Error(datos.mensaje || 'No se pudo cargar el producto.');
                }
                return datos;
            })
            .then((datos) => {
                setProducto(datos);
                setCargando(false);
            })
            .catch((err) => {
                if (err.name === 'AbortError') return;
                setError(err.message || 'No se pudo cargar el producto.');
                setProducto(null);
                setCargando(false);
            });

        return () => controlador.abort();
    }, [id]);

    if (cargando) {
        return (
            <main className="detalle">
                <p className="catalogo__estado">Cargando producto...</p>
            </main>
        );
    }

    if (error || !producto) {
        return (
            <main className="detalle">
                <p className="catalogo__estado catalogo__estado--error">
                    {error || 'Producto no encontrado.'}
                </p>
                <Link to="/" className="detalle__volver">← Volver al catálogo</Link>
            </main>
        );
    }

    const enCarrito = carrito.find((item) => item._id === producto._id)?.cantidad || 0;
    const disponible = Math.max(producto.stock - enCarrito, 0);
    const agotado = producto.stock <= 0;
    const urlImagen = obtenerUrlImagen(producto.imagen);

    const cambiarCantidad = (valor) => {
        const numero = Number.parseInt(valor, 10);
        if (Number.isNaN(numero)) return setCantidad(1);
        setCantidad(Math.min(Math.max(numero, 1), Math.max(disponible, 1)));
    };

    const agregar = () => {
        if (disponible <= 0) return;

        const cantidadFinal = Math.min(cantidad, disponible);
        agregarAlCarrito(producto, cantidadFinal);
        setMensaje(`Se agregó ${cantidadFinal} al carrito.`);
        setCantidad(1);
    };

    return (
        <main className="detalle">
            <Link to="/" className="detalle__volver">← Volver al catálogo</Link>

            <section className="detalle__contenido">
                <div className="detalle__imagen">
                    {urlImagen ? (
                        <img src={urlImagen} alt={producto.nombre} />
                    ) : (
                        <span className="producto-card__sin-imagen">Sin imagen</span>
                    )}
                </div>

                <div className="detalle__info">
                    <span className="producto-categoria">{producto.categoria}</span>
                    <h1>{producto.nombre}</h1>
                    <p className="detalle__precio">{formatearPrecio(producto.precio)}</p>
                    <p className="detalle__descripcion">{producto.descripcion}</p>

                    <p className={agotado ? 'producto-stock producto-stock--agotado' : 'producto-stock'}>
                        {agotado ? 'Producto agotado' : `${producto.stock} unidades disponibles`}
                    </p>

                    {!agotado && (
                        <div className="detalle__compra">
                            <label htmlFor="cantidad">Cantidad</label>
                            <input
                                id="cantidad"
                                type="number"
                                min="1"
                                max={Math.max(disponible, 1)}
                                value={cantidad}
                                onChange={(e) => cambiarCantidad(e.target.value)}
                                disabled={disponible <= 0}
                            />
                            <button
                                type="button"
                                className="boton"
                                onClick={agregar}
                                disabled={disponible <= 0}
                            >
                                Agregar al carrito
                            </button>
                        </div>
                    )}

                    {!agotado && disponible <= 0 && (
                        <p className="detalle__aviso">
                            Ya tienes en el carrito todas las unidades disponibles.
                        </p>
                    )}

                    {mensaje && <p className="detalle__mensaje">{mensaje}</p>}
                </div>
            </section>
        </main>
    );
}

export default DetalleProducto;
