import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
    const [carrito, setCarrito] = useState(() => {
        try {
            const carritoGuardado = localStorage.getItem('techstore_carrito');
            return carritoGuardado ? JSON.parse(carritoGuardado) : [];
        } catch {
            return [];
        }
    });

useEffect(() => {
    try {
        localStorage.setItem('techstore_carrito', JSON.stringify(carrito));
    } catch (error) {
        console.error('No se pudo guardar el carrito:', error);
    }
}, [carrito]);
    
const agregarAlCarrito = (producto, cantidad = 1) => {
    if (
        !producto?._id ||
        !Number.isInteger(cantidad) ||
        cantidad <= 0 ||
        !Number.isInteger(producto.stock) ||
        producto.stock <= 0
    ) {
        return;
    }

    setCarrito((actual) => {
        const existente = actual.find(
            (item) => item._id === producto._id
        );

        const cantidadActual = existente?.cantidad || 0;

        const nuevaCantidad = Math.min(
            cantidadActual + cantidad,
            producto.stock
        );

        if (existente) {
            return actual.map((item) =>
                item._id === producto._id
                    ? {
                        ...item,
                        stock: producto.stock,
                        cantidad: nuevaCantidad
                    }
                    : item
            );
        }

        return [
            ...actual,
            {
                _id: producto._id,
                nombre: producto.nombre,
                precio: producto.precio,
                imagen: producto.imagen,
                stock: producto.stock,
                cantidad: Math.min(cantidad, producto.stock)
            }
        ];
    });
};


    const quitarDelCarrito = (id) => {
        setCarrito((actual) =>
            actual.filter((item) => item._id !== id)
        );
    };

   
const actualizarCantidad = (id, cantidad) => {
    if (!Number.isInteger(cantidad) || cantidad <= 0) return;

    setCarrito((actual) =>
        actual.map((item) => {
            if (item._id !== id) return item;

            return {
                ...item,
                cantidad: Math.min(cantidad, item.stock)
            };
        })
    );
};

    const vaciarCarrito = () => {
        setCarrito([]);
    };

    const total = useMemo(
        () => carrito.reduce(
            (acumulado, item) => acumulado + item.precio * item.cantidad,
            0
        ),
        [carrito]
    );

    const cantidadTotal = useMemo(
        () => carrito.reduce(
            (acumulado, item) => acumulado + item.cantidad,
            0
        ),
        [carrito]
    );

    return (
        <CartContext.Provider
            value={{
                carrito,
                total,
                cantidadTotal,
                agregarAlCarrito,
                quitarDelCarrito,
                actualizarCantidad,
                vaciarCarrito
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);

    if (!context) {
        throw new Error('useCart debe utilizarse dentro de CartProvider');
    }

    return context;
}
