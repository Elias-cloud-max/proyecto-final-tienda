
import { peticionAPI } from './api';

// Obtener todos los productos
export const obtenerProductos = async () => {
    return await peticionAPI('/productos');
};

// Obtener un producto por ID
export const obtenerProducto = async (id) => {
    return await peticionAPI(`/productos/${id}`);
};

// Crear un producto
export const crearProducto = async (datos) => {
    return await peticionAPI('/productos', {
        method: 'POST',
        body: datos
    });
};

// Actualizar un producto
export const actualizarProducto = async (id, datos) => {
    return await peticionAPI(`/productos/${id}`, {
        method: 'PUT',
        body: datos
    });
};

// Eliminar un producto
export const eliminarProducto = async (id) => {
    return await peticionAPI(`/productos/${id}`, {
        method: 'DELETE'
    });
};

// Obtener todos los pedidos
export const obtenerPedidos = async () => {
    return await peticionAPI('/pedidos');
};

// Actualizar el estado de un pedido
export const actualizarEstadoPedido = async (id, estado) => {
    return await peticionAPI(`/pedidos/${id}/estado`, {
        method: 'PUT',
        body: JSON.stringify({ estado })
    });
};
