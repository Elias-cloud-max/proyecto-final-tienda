
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';

import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import Registro from './pages/Registro';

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

                {/* Integrante 3: integrar CartProvider aqui */}

                <Navbar />

                <Routes>

                    {/* Rutas publicas - Integrante 2 */}

                    <Route
                        path="/"
                        element={
                            <PaginaProvisional
                                titulo="Bienvenido a TechStore"
                                descripcion="Nuestro catalogo de productos estara disponible proximamente."
                            />
                        }
                    />

                    <Route
                        path="/productos/:id"
                        element={
                            <PaginaProvisional
                                titulo="Detalle del producto"
                                descripcion="Modulo en desarrollo."
                            />
                        }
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
                        element={
                            <PaginaProvisional
                                titulo="Carrito de compras"
                                descripcion="Modulo en desarrollo."
                            />
                        }
                    />

                    <Route
                        path="/mis-pedidos"
                        element={
                            <ProtectedRoute roles={['cliente']}>

                                <PaginaProvisional
                                    titulo="Mis pedidos"
                                    descripcion="Consulta el historial de tus compras."
                                />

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

                    {/* Ruta no encontrada */}

                    <Route
                        path="*"
                        element={<Navigate to="/" replace />}
                    />

                </Routes>

            </AuthProvider>

        </BrowserRouter>
    );
}

export default App;
