import { useEffect, useState } from 'react';
import { useAut } from '../context/auth';
import { consultarApi } from '../services/api';

export function AdminMensajes() {
  const { usuario, cerrarSesion } = useAut();
  const [mensajes, setMensajes] = useState([]);
  const [estado, setEstado] = useState('cargando');
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let vigente = true;
    consultarApi('/api/v1/mensajes', { token: usuario.token })
      .then((lista) => {
        if (vigente) {
          setMensajes(lista);
          setEstado('listo');
          setError('');
        }
      })
      .catch((e) => {
        if (e.status === 401) cerrarSesion();
        if (vigente) {
          setError(e.message);
          setEstado('error');
        }
      });
    return () => {
      vigente = false;
    };
  }, [usuario.token, cerrarSesion, version]);
  return (
    <section className="panel-proceso">
      <h3>Mensajes de contacto</h3>
      <button
        className="boton-secundario"
        onClick={() => {
          setEstado('cargando');
          setVersion((v) => v + 1);
        }}
      >
        Actualizar mensajes
      </button>
      {estado === 'cargando' && <p role="status">Cargando mensajes…</p>}
      {error && (
        <p className="mensaje error" role="alert">
          {error}
        </p>
      )}
      {estado === 'listo' && !mensajes.length && (
        <p>No hay mensajes registrados.</p>
      )}
      {mensajes.map((m) => (
        <article className="mensaje" key={m.id}>
          <h4>{m.nombre}</h4>
          <p>
            <a href={`mailto:${m.email}`}>{m.email}</a>
          </p>
          <p style={{ whiteSpace: 'pre-wrap' }}>{m.mensaje}</p>
        </article>
      ))}
    </section>
  );
}
