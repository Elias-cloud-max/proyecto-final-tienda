
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AdminLayout from '../../components/admin/AdminLayout';

export default function AdminPanel() {

    const { usuario } = useAuth();

    return (
        <AdminLayout>

            <header className="admin-header">
                <h1>Panel administrativo</h1>
                <p>
                    Bienvenido, {usuario?.nombre}.
                    Gestiona tu tienda desde este panel.
                </p>
            </header>

            <div className="admin-stats">

                <div className="admin-stat-card">
                    <h3>Total de productos</h3>
                    <strong>—</strong>
                </div>

                <div className="admin-stat-card purple">
                    <h3>Total de pedidos</h3>
                    <strong>—</strong>
                </div>

                <div className="admin-stat-card orange">
                    <h3>Pedidos pendientes</h3>
                    <strong>—</strong>
                </div>

                <div className="admin-stat-card green">
                    <h3>Total en pedidos</h3>
                    <strong>—</strong>
                </div>

            </div>

            <section className="admin-section">

                <h2>Acciones rápidas</h2>

                <div className="admin-actions">

                    <Link
                        to="/admin/productos"
                        className="admin-btn"
                    >
                        Gestionar productos
                    </Link>

                    <Link
                        to="/admin/pedidos"
                        className="admin-btn admin-btn-secondary"
                    >
                        Gestionar pedidos
                    </Link>

                </div>

            </section>

            <section className="admin-section">
                <h2>Pedidos recientes</h2>
                <p>
                    Los pedidos estarán disponibles cuando
                    se complete la integración con la API.
                </p>
            </section>

        </AdminLayout>
    );
}
