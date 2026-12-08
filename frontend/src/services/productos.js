import { API_URL } from './api';

const formatoPrecio = new Intl.NumberFormat('es-DO', {
    style: 'currency',
    currency: 'DOP'
});

// Formato en pesos dominicanos, ej.: RD$1,500.00
export const formatearPrecio = (precio) => formatoPrecio.format(precio);

// El backend guarda rutas como /uploads/archivo.jpg
export const obtenerUrlImagen = (imagen) =>
    imagen ? `${API_URL}${imagen}` : '';

// Mostrar la categoría con la primera letra en mayúscula
export const formatearCategoria = (categoria = '') =>
    categoria.charAt(0).toUpperCase() + categoria.slice(1);
