import { Link } from 'react-router-dom';
import { formatearPrecio, obtenerUrlImagen } from '../services/productos';
import '../styles/catalogo.css';

function ProductoCard({ producto }) {
    const urlImagen = obtenerUrlImagen(producto.imagen);
    const agotado = producto.stock <= 0;

    return (
        <article className="producto-card">
            <Link to={`/productos/${producto._id}`} className="producto-card__enlace">
                <div className="producto-card__imagen">
                    {urlImagen ? (
                        <img src={urlImagen} alt={producto.nombre} loading="lazy" />
                    ) : (
                        <span className="producto-card__sin-imagen">Sin imagen</span>
                    )}
                </div>

                <div className="producto-card__contenido">
                    <span className="producto-categoria">{producto.categoria}</span>
                    <h3 className="producto-card__nombre">{producto.nombre}</h3>
                    <p className="producto-card__precio">{formatearPrecio(producto.precio)}</p>
                    <p className={agotado ? 'producto-stock producto-stock--agotado' : 'producto-stock'}>
                        {agotado ? 'Agotado' : `${producto.stock} disponibles`}
                    </p>
                </div>
            </Link>
        </article>
    );
}

export default ProductoCard;
