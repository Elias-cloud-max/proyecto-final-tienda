
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute({ children, roles = [] }) {

    const { usuario, token } = useAuth();

    // Comprobar si existe una sesion
    if (!usuario || !token) {
        return <Navigate to="/login" replace />;
    }

    // Comprobar los permisos del usuario
    if (
        roles.length > 0 &&
        !roles.includes(usuario.rol)
    ) {
        return <Navigate to="/" replace />;
    }

    return children;
}

export default ProtectedRoute;
