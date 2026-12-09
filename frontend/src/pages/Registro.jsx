
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/auth.css';

function Registro() {

    const [nombre, setNombre] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmarPassword, setConfirmarPassword] = useState('');
    const [error, setError] = useState('');

    const { registro, cargando } = useAuth();
    const navigate = useNavigate();

    const manejarRegistro = async (e) => {
        e.preventDefault();
        setError('');

        if (password.length < 6) {
            setError(
                'La contraseña debe tener al menos 6 caracteres'
            );
            return;
        }

        if (password !== confirmarPassword) {
            setError('Las contraseñas no coinciden');
            return;
        }

        try {
            await registro(nombre, email, password);

            navigate('/login', { replace: true });

        } catch (error) {
            setError(error.message);
        }
    };

    return (
        <div className="auth-container">

            <div className="auth-card">

                <h1>TechStore</h1>
                <h2>Crear cuenta</h2>

                <p className="auth-description">
                    Regístrate para comenzar a comprar.
                </p>

                {error && (
                    <div className="auth-error">
                        {error}
                    </div>
                )}

                <form onSubmit={manejarRegistro}>

                    <div className="auth-group">
                        <label htmlFor="nombre">
                            Nombre completo
                        </label>

                        <input
                            id="nombre"
                            type="text"
                            placeholder="Ingresa tu nombre"
                            value={nombre}
                            onChange={(e) =>
                                setNombre(e.target.value)
                            }
                            autoComplete="name"
                            required
                        />
                    </div>

                    <div className="auth-group">
                        <label htmlFor="email">
                            Correo electrónico
                        </label>

                        <input
                            id="email"
                            type="email"
                            placeholder="correo@ejemplo.com"
                            value={email}
                            onChange={(e) =>
                                setEmail(e.target.value)
                            }
                            autoComplete="email"
                            required
                        />
                    </div>

                    <div className="auth-group">
                        <label htmlFor="password">
                            Contraseña
                        </label>

                        <input
                            id="password"
                            type="password"
                            placeholder="Mínimo 6 caracteres"
                            value={password}
                            onChange={(e) =>
                                setPassword(e.target.value)
                            }
                            autoComplete="new-password"
                            required
                        />
                    </div>

                    <div className="auth-group">
                        <label htmlFor="confirmarPassword">
                            Confirmar contraseña
                        </label>

                        <input
                            id="confirmarPassword"
                            type="password"
                            placeholder="Repite tu contraseña"
                            value={confirmarPassword}
                            onChange={(e) =>
                                setConfirmarPassword(e.target.value)
                            }
                            autoComplete="new-password"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="auth-button"
                        disabled={cargando}
                    >
                        {cargando
                            ? 'Registrando...'
                            : 'Crear cuenta'}
                    </button>

                </form>

                <p className="auth-footer">
                    ¿Ya tienes una cuenta?{' '}
                    <Link to="/login">
                        Inicia sesión
                    </Link>
                </p>

            </div>

        </div>
    );
}

export default Registro;
