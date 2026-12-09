import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import Registro from './pages/Registro';
import Catalogo from './pages/Catalogo';
import DetalleProducto from './pages/DetalleProducto';
import Carrito from './pages/Carrito';
import MisPedidos from './pages/MisPedidos';

// Componente provisional para las pantallas
// que estan desarrollando los demas integrantes
function PaginaProvisional({ titulo, descripcion }) {
    return (
        <main style={{
            padding: '60px 20px',
            textAlign: 'center'
        }}>
            <h1>{titulo}</h1>
            <p>{descripcion}</p>
        </main>
    );
}

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <CartProvider>
                    <Navbar />

                    <Routes>
                        {/* Catalogo - Integrante 2 */}
                        <Route
                            path="/"
                            element={<Catalogo />}
                        />

                        <Route
                            path="/productos/:id"
                            element={<DetalleProducto />}
                        />

                        {/* Autenticacion - Integrante 1 */}
                        <Route
                            path="/login"
                            element={<Login />}
                        />

                        <Route
                            path="/registro"
                            element={<Registro />}
                        />

                        {/* Carrito y pedidos - Integrante 3 */}
                        <Route
                            path="/carrito"
                            element={<Carrito />}
                        />

                        <Route
                            path="/mis-pedidos"
                            element={
                                <ProtectedRoute roles={['cliente']}>
                                    <MisPedidos />
                                </ProtectedRoute>
                            }
                        />

                        {/* Administracion - Integrante 4 */}
                        <Route
                            path="/admin"
                            element={
                                <ProtectedRoute roles={['admin']}>
                                    <PaginaProvisional
                                        titulo="Panel administrativo"
                                        descripcion="Bienvenido al panel de administracion de TechStore."
                                    />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/admin/productos"
                            element={
                                <ProtectedRoute roles={['admin']}>
                                    <PaginaProvisional
                                        titulo="Administrar productos"
                                        descripcion="Modulo en desarrollo."
                                    />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/admin/pedidos"
                            element={
                                <ProtectedRoute roles={['admin']}>
                                    <PaginaProvisional
                                        titulo="Administrar pedidos"
                                        descripcion="Modulo en desarrollo."
                                    />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="*"
                            element={<Navigate to="/" replace />}
                        />
                    </Routes>
                </CartProvider>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
