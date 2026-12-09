
import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import '../../styles/admin.css';

export default function AdminLayout({ children }) {

    const { usuario } = useAuth();

    return (
        <div className="admin-layout">

            <aside className="admin-sidebar">

                <div className="admin-brand">
                    <h2>TechStore</h2>
                    <span>Administración</span>
                </div>

                <nav className="admin-nav">

                    <NavLink to="/admin" end>
                        Panel principal
                    </NavLink>

                    <NavLink to="/admin/productos">
                        Productos
                    </NavLink>

                    <NavLink to="/admin/pedidos">
                        Pedidos
                    </NavLink>

                    <Link to="/">
                        Volver a la tienda
                    </Link>

                </nav>

                <div className="admin-user">
                    <strong>{usuario?.nombre}</strong>
                    <span>Administrador</span>
                </div>

            </aside>

            <main className="admin-content">
                {children}
            </main>

        </div>
    );
}
