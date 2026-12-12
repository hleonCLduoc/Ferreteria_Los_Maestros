import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAut } from '../context/auth';
export const Login = ({
  integrado = false,
  correoInicial = '',
  mensajeExito = '',
}) => {
  const { usuario, iniciarSesion } = useAut(); //Viene desde AccesoCuenta.jsx y aqui se comienza iniciar sesion usamos auth, por que esta protegido 
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState(correoInicial),
    [password, setPassword] = useState(''),
    [recordar, setRecordar] = useState(true),
    [error, setError] = useState(''),
    [enviando, setEnviando] = useState(false),
    [mensaje] = useState('');
  const desde = location.state?.desde;
  const destino =
    desde?.startsWith('/') &&
    !desde.startsWith('//') &&
    !['/login', '/registro', '/cuentas'].includes(desde.split('?')[0])
      ? desde
      : '/cuentas';
  const entrar = async (correo, clave) => {
    setError('');
    setEnviando(true);
    try {
      await iniciarSesion(correo, clave, recordar); // funcion del contexto y se va a contextoAutenticacion.jsx
      navigate(destino, { replace: true });
    } catch (e) {
      setError(e.message);
    } finally {
      setEnviando(false);
    }
  };
  const enviar = (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('El correo electrónico es obligatorio.');
      return;
    }
    if (!password) {
      setError('Ingresa tu contraseña.');
      return;
    }
    entrar(email, password);
  };
  if (usuario && !integrado) return <Navigate to={destino} replace />;
  return (
    <section className="panel-acceso" aria-label="Ingresar a mi cuenta">
      <h3>Iniciar sesión</h3>
      {(mensaje || mensajeExito || location.state?.mensaje) && (
        <p role="status" className="mensaje">
          {mensaje || mensajeExito || location.state?.mensaje}
        </p>
      )}
      {error && (
        <p role="alert" className="mensaje error">
          {error}
        </p>
      )}
      <>
        <form onSubmit={enviar}>
          <fieldset disabled={enviando}>
            <div className="grupo-formulario">
              <label className="form-label" htmlFor="email">Correo electrónico:</label>
              <input className="form-control"
                id="email"
                type="email"
                autoComplete="username"
                autoFocus={!!correoInicial}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.cl"
              />
            </div>
            <div className="grupo-formulario">
              <label className="form-label" htmlFor="password">Contraseña:</label>
              <input className="form-control"
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <label className="opcion-check">
              <input className="form-check-input"
                type="checkbox"
                checked={recordar}
                onChange={(e) => setRecordar(e.target.checked)}
              />{' '}
              Mantener sesión iniciada
            </label>
            <button className="boton-enviar">
              {enviando ? 'Ingresando…' : 'Ingresar'}
            </button>
            <button
              type="button"
              className="enlace-boton"
              onClick={() => {
                setError(
                  'Para recuperar el acceso, contacta al administrador.',
                );
              }}
            >
              ¿Olvidaste tu contraseña?
            </button>
          </fieldset>
        </form>
        {!integrado && (
          <Link className="enlace-volver" to="/cuentas" state={{ desde }}>
            Crear una cuenta
          </Link>
        )}
      </>
    </section>
  );
};
