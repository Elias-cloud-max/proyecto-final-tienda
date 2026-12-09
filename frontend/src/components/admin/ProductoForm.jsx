
import { useState, useEffect } from 'react';
import { API_URL } from '../../services/api';

const valoresIniciales = {
    nombre: '',
    descripcion: '',
    precio: '',
    categoria: '',
    stock: ''
};

export default function ProductoForm({
    producto,
    onGuardar,
    onCancelar,
    guardando
}) {

    const [datos, setDatos] = useState(valoresIniciales);
    const [imagen, setImagen] = useState(null);
    const [vistaPrevia, setVistaPrevia] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {

        if (producto) {
            setDatos({
                nombre: producto.nombre,
                descripcion: producto.descripcion,
                precio: producto.precio,
                categoria: producto.categoria,
                stock: producto.stock
            });
        } else {
            setDatos(valoresIniciales);
        }

        setImagen(null);
        setError('');

    }, [producto]);

    useEffect(() => {

        if (imagen) {
            const url = URL.createObjectURL(imagen);

            setVistaPrevia(url);

            return () => URL.revokeObjectURL(url);
        }

        if (producto?.imagen) {

            const ruta = producto.imagen;

            setVistaPrevia(
                ruta.startsWith('http://') ||
                ruta.startsWith('https://')
                    ? ruta
                    : `${API_URL}/${ruta.replace(/^\/+/, '')}`
            );

        } else {
            setVistaPrevia('');
        }

    }, [imagen, producto]);

    const manejarCambio = (e) => {

        const { name, value } = e.target;

        setDatos((anterior) => ({
            ...anterior,
            [name]: value
        }));
    };

    const manejarImagen = (e) => {

        const archivo = e.target.files[0];

        if (!archivo) return;

        const tiposPermitidos = [
            'image/jpeg',
            'image/png',
            'image/webp'
        ];

        if (!tiposPermitidos.includes(archivo.type)) {

            setError('Selecciona una imagen JPG, PNG o WEBP.');
            setImagen(null);
            e.target.value = '';
            return;
        }

        setError('');
        setImagen(archivo);
    };

    const manejarEnvio = async (e) => {

        e.preventDefault();
        setError('');

        if (
            !datos.nombre.trim() ||
            !datos.descripcion.trim() ||
            !datos.categoria.trim()
        ) {
            setError('Completa todos los campos obligatorios.');
            return;
        }

        if (
            !Number.isFinite(Number(datos.precio)) ||
            Number(datos.precio) <= 0
        ) {
            setError('El precio debe ser mayor que cero.');
            return;
        }

        if (
            datos.stock === '' ||
            !Number.isInteger(Number(datos.stock)) ||
            Number(datos.stock) < 0
        ) {
            setError('El stock debe ser un numero entero no negativo.');
            return;
        }

        if (!imagen && !producto?.imagen) {
            setError('Debes seleccionar una imagen del producto.');
            return;
        }

        const formulario = new FormData();

        formulario.append('nombre', datos.nombre.trim());
        formulario.append('descripcion', datos.descripcion.trim());
        formulario.append('precio', datos.precio);
        formulario.append('categoria', datos.categoria.trim());
        formulario.append('stock', datos.stock);

        if (imagen) {
            formulario.append('imagen', imagen);
        }

        try {

            await onGuardar(formulario);

        } catch (error) {

            setError(error.message);
        }
    };

    return (
        <section className="admin-section">

            <h2>
                {producto ? 'Editar producto' : 'Nuevo producto'}
            </h2>

            {error && (
                <div className="admin-message error">
                    {error}
                </div>
            )}

            <form
                className="admin-form"
                onSubmit={manejarEnvio}
            >

                <div className="admin-form-grid">

                    <div className="admin-field">

                        <label htmlFor="nombre">
                            Nombre del producto
                        </label>

                        <input
                            id="nombre"
                            name="nombre"
                            value={datos.nombre}
                            onChange={manejarCambio}
                            placeholder="Ej. Mouse Gamer"
                            required
                        />

                    </div>

                    <div className="admin-field">

                        <label htmlFor="categoria">
                            Categoria
                        </label>

                        <input
                            id="categoria"
                            name="categoria"
                            value={datos.categoria}
                            onChange={manejarCambio}
                            placeholder="Ej. accesorios"
                            required
                        />

                    </div>

                    <div className="admin-field">

                        <label htmlFor="precio">
                            Precio (RD$)
                        </label>

                        <input
                            id="precio"
                            name="precio"
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={datos.precio}
                            onChange={manejarCambio}
                            required
                        />

                    </div>

                    <div className="admin-field">

                        <label htmlFor="stock">
                            Stock disponible
                        </label>

                        <input
                            id="stock"
                            name="stock"
                            type="number"
                            min="0"
                            step="1"
                            value={datos.stock}
                            onChange={manejarCambio}
                            required
                        />

                    </div>

                    <div className="admin-field admin-field-full">

                        <label htmlFor="descripcion">
                            Descripcion
                        </label>

                        <textarea
                            id="descripcion"
                            name="descripcion"
                            rows="4"
                            value={datos.descripcion}
                            onChange={manejarCambio}
                            placeholder="Describe las caracteristicas del producto"
                            required
                        />

                    </div>

                    <div className="admin-field admin-field-full">

                        <label htmlFor="imagen">
                            Fotografia del producto
                        </label>

                        <input
                            id="imagen"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={manejarImagen}
                        />

                        {producto?.imagen && (
                            <small>
                                Deja este campo sin seleccionar para
                                conservar la imagen actual.
                            </small>
                        )}

                        {vistaPrevia && (
                            <img
                                src={vistaPrevia}
                                alt="Vista previa del producto"
                                className="admin-image-preview"
                            />
                        )}

                    </div>

                </div>

                <div className="admin-actions">

                    <button
                        type="submit"
                        className="admin-btn"
                        disabled={guardando}
                    >
                        {guardando
                            ? 'Guardando...'
                            : producto
                                ? 'Guardar cambios'
                                : 'Crear producto'}
                    </button>

                    <button
                        type="button"
                        className="admin-btn admin-btn-secondary"
                        onClick={onCancelar}
                        disabled={guardando}
                    >
                        Cancelar
                    </button>

                </div>

            </form>

        </section>
    );
}
