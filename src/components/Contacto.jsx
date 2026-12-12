import { useState } from "react";
import { useAut } from "../context/auth";
import { consultarApi } from "../services/api";

export function Contacto() {
  const { usuario } = useAut();
  const [datos, setDatos] = useState({
    nombre: usuario?.razonSocial || "",
    email: usuario?.email || "",
    mensaje: "",
  });
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [enviado, setEnviado] = useState(false);
  const enviar = async (e) => {
    e.preventDefault();
    setError("");
    setEnviado(false);
    setEnviando(true);
    try {
      await consultarApi("/api/v1/mensajes", { metodo: "POST", datos });
      setDatos({ nombre: "", email: "", mensaje: "" });
      setEnviado(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setEnviando(false);
    }
  };
  return (
    <section id="contacto" className="panel-proceso">
      <h2>Contáctanos</h2>
      {enviado && (
        <p role="status" className="mensaje">
          Mensaje enviado.
        </p>
      )}
      {error && (
        <p role="alert" className="mensaje error">
          {error}
        </p>
      )}
      <form onSubmit={enviar}>
        <fieldset disabled={enviando}>
          <div className="grupo-formulario">
            <label className="form-label" htmlFor="contacto-nombre">Nombre</label>
            <input className="form-control"
              id="contacto-nombre"
              required
              maxLength={200}
              autoComplete="name"
              value={datos.nombre}
              onChange={(e) => setDatos({ ...datos, nombre: e.target.value })}
            />
          </div>
          <div className="grupo-formulario">
            <label className="form-label" htmlFor="contacto-email">Correo electrónico</label>
            <input className="form-control"
              id="contacto-email"
              type="email"
              required
              maxLength={254}
              autoComplete="email"
              value={datos.email}
              onChange={(e) => setDatos({ ...datos, email: e.target.value })}
            />
          </div>
          <div className="grupo-formulario">
            <label className="form-label" htmlFor="contacto-mensaje">Mensaje</label>
            <textarea className="form-control"
              id="contacto-mensaje"
              required
              maxLength={2000}
              rows={5}
              value={datos.mensaje}
              onChange={(e) => setDatos({ ...datos, mensaje: e.target.value })}
            />
          </div>
          <button className="boton-enviar">
            {enviando ? "Enviando…" : "Enviar mensaje"}
          </button>
        </fieldset>
      </form>
    </section>
  );
}
