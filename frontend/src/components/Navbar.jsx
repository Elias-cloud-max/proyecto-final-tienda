
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/navbar.css';

function Navbar() {

    const { usuario, logout } = useAuth();
    const navigate = useNavigate();

    const cerrarSesion = () => {
        logout();
        navigate('/login', { replace: true });
    };

    return (
        <nav className="navbar">

            <Link to="/" className="navbar-logo">
                TechStore
            </Link>

            <div className="navbar-links">

                <Link to="/">Inicio</Link>

                {(!usuario || usuario.rol === 'cliente') && (
                    <Link to="/carrito">Carrito</Link>
                )}

                {usuario?.rol === 'cliente' && (
                    <Link to="/mis-pedidos">
                        Mis pedidos
                    </Link>
                )}

                {usuario?.rol === 'admin' && (
                    <>
                        <Link to="/admin">Panel admin</Link>

                        <Link to="/admin/productos">
                            Productos
                        </Link>

                        <Link to="/admin/pedidos">
                            Pedidos
                        </Link>
                    </>
                )}

                {!usuario ? (
                    <>
                        <Link to="/login">
                            Iniciar sesión
                        </Link>

                        <Link
                            to="/registro"
                            className="navbar-register"
                        >
                            Registrarse
                        </Link>
                    </>
                ) : (
                    <>
                        <span className="navbar-user">
                            Hola, {usuario.nombre}
                        </span>

                        <button
                            className="navbar-logout"
                            onClick={cerrarSesion}
                        >
                            Cerrar sesión
                        </button>
                    </>
                )}

            </div>

        </nav>
    );
}

export default Navbar;
