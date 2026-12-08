import { useEffect, useMemo, useState } from 'react';
import ProductoCard from '../components/ProductoCard';
import { API_URL } from '../services/api';
import { formatearCategoria } from '../services/productos';
import '../styles/catalogo.css';

function Catalogo() {
    const [productos, setProductos] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [buscar, setBuscar] = useState('');
    const [busquedaAplicada, setBusquedaAplicada] = useState('');
    const [categoria, setCategoria] = useState('');
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    // Cargar las categorías disponibles una sola vez
    useEffect(() => {
        fetch(`${API_URL}/productos`)
            .then((respuesta) => (respuesta.ok ? respuesta.json() : []))
            .then((datos) => {
                const unicas = [...new Set(datos.map((p) => p.categoria))].sort();
                setCategorias(unicas);
            })
            .catch(() => setCategorias([]));
    }, []);

    // Esperar a que el usuario deje de escribir antes de buscar
    useEffect(() => {
        const temporizador = setTimeout(() => setBusquedaAplicada(buscar.trim()), 350);
        return () => clearTimeout(temporizador);
    }, [buscar]);

    const consulta = useMemo(() => {
        const parametros = new URLSearchParams();
        if (busquedaAplicada) parametros.set('buscar', busquedaAplicada);
        if (categoria) parametros.set('categoria', categoria);
        return parametros.toString();
    }, [busquedaAplicada, categoria]);

    // Consultar productos al cambiar la búsqueda o la categoría
    useEffect(() => {
        const controlador = new AbortController();

        setCargando(true);
        setError('');

        fetch(`${API_URL}/productos${consulta ? `?${consulta}` : ''}`, {
            signal: controlador.signal
        })
            .then(async (respuesta) => {
                const datos = await respuesta.json();
                if (!respuesta.ok) {
                    throw new Error(datos.mensaje || 'No se pudieron cargar los productos.');
                }
                return datos;
            })
            .then((datos) => {
                setProductos(datos);
                setCargando(false);
            })
            .catch((err) => {
                if (err.name === 'AbortError') return;
                setError(err.message || 'No se pudieron cargar los productos.');
                setCargando(false);
            });

        return () => controlador.abort();
    }, [consulta]);

    const limpiarFiltros = () => {
        setBuscar('');
        setBusquedaAplicada('');
        setCategoria('');
    };

    const hayFiltros = buscar || categoria;

    return (
        <main className="catalogo">
            <header className="catalogo__encabezado">
                <h1>Catálogo de productos</h1>
                <p>Encuentra la tecnología que necesitas.</p>
            </header>

            <section className="catalogo__filtros" aria-label="Filtros del catálogo">
                <input
                    type="search"
                    className="catalogo__buscar"
                    placeholder="Buscar productos..."
                    value={buscar}
                    onChange={(e) => setBuscar(e.target.value)}
                    aria-label="Buscar productos"
                />

                <select
                    className="catalogo__categoria"
                    value={categoria}
                    onChange={(e) => setCategoria(e.target.value)}
                    aria-label="Filtrar por categoría"
                >
                    <option value="">Todas las categorías</option>
                    {categorias.map((cat) => (
                        <option key={cat} value={cat}>{formatearCategoria(cat)}</option>
                    ))}
                </select>

                {hayFiltros && (
                    <button type="button" className="boton boton--secundario" onClick={limpiarFiltros}>
                        Limpiar
                    </button>
                )}
            </section>

            {cargando && <p className="catalogo__estado">Cargando productos...</p>}

            {!cargando && error && (
                <p className="catalogo__estado catalogo__estado--error">{error}</p>
            )}

            {!cargando && !error && productos.length === 0 && (
                <p className="catalogo__estado">No se encontraron productos.</p>
            )}

            {!cargando && !error && productos.length > 0 && (
                <>
                    <p className="catalogo__resultados">
                        {productos.length} {productos.length === 1 ? 'producto' : 'productos'}
                    </p>

                    <section className="catalogo__grid">
                        {productos.map((producto) => (
                            <ProductoCard key={producto._id} producto={producto} />
                        ))}
                    </section>
                </>
            )}
        </main>
    );
}

export default Catalogo;
