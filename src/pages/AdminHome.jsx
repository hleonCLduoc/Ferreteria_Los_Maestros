import { AdminPedidos } from "./AdminPedidos";
import { AdminProductos } from "./AdminProductos";
import { AdminMensajes } from "./AdminMensajes";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAut } from "../context/auth";
import { useCompras } from "../context/compras";
import { moneda, fechaHora } from "../services/almacenamiento";

const vacio = {
  nombre: "",
  apellido: "",
  email: "",
  rut: "",
  password: "",
  lineaCredito: 100000,
  activo: true,
};

export const AdminHome = () => {
  const {
    usuario,
    clientes,
    cargandoClientes,
    errorClientes,
    cargarClientes,
    crearCliente,
    actualizarCuenta,
    eliminarCliente,
    cerrarSesion,
  } = useAut();
  const { consultarCliente } = useCompras();
  const [vista, setVista] = useState("cuentas");
  const [busqueda, setBusqueda] = useState("");
  const [edicion, setEdicion] = useState(null);
  const [confirmar, setConfirmar] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  if (usuario?.rol !== "ADMIN")
    return (
      <section className="extracto">
        <h2>Acceso restringido</h2>
        <Link to="/cuentas">Volver a mi cuenta</Link>
      </section>
    );

  const cuentas = clientes.map((c) => {
    const actividad = consultarCliente(c.id);
    return {
      ...c,
      ...actividad,
      saldo: Math.max(c.saldoUtilizado || 0, actividad.saldo),
    };
  });
  const seleccionado = cuentas.find((c) => c.id === edicion?.id);
  const filtradas = cuentas.filter((c) =>
    `${c.razonSocial} ${c.email} ${c.rut}`
      .toLowerCase()
      .includes(busqueda.toLowerCase()),
  );
  const elegir = (cliente = null) => {
    setEdicion(cliente ? { ...cliente, password: "" } : { ...vacio });
    setConfirmar(null);
    setError("");
    setMensaje("");
  };
  const cambiar = (e) =>
    setEdicion({ ...edicion, [e.target.name]: e.target.value });
  const guardar = async (e) => {
    e.preventDefault();
    setError("");
    setMensaje("");
    setEnviando(true);
    try {
      if (edicion.id) await actualizarCuenta(edicion.id, edicion);
      else await crearCliente(edicion);
      setMensaje(edicion.id ? "Cuenta actualizada." : "Cliente creado.");
      setEdicion(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setEnviando(false);
    }
  };
  const eliminar = async () => {
    setError("");
    setMensaje("");
    setEnviando(true);
    try {
      await eliminarCliente(confirmar.id);
      setConfirmar(null);
      setEdicion(null);
      setMensaje("Cliente eliminado.");
    } catch (e) {
      setError(e.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section>
      <div className="encabezado-pagina cabecera-cuenta">
        <div>
          <span className="etiqueta-seccion">Mi cuenta · Administrador</span>
          <h2>Administrar cuentas</h2>
        </div>
        <div className="acciones-cuenta">
          <Link className="boton-secundario" to="/productos">
            Ver tienda
          </Link>
          <button className="boton-secundario" onClick={cerrarSesion}>
            Cerrar sesión
          </button>
        </div>
      </div>
      <div className="acciones" aria-label="Secciones de administración">
        {[
          ["cuentas", "Clientes"],
          ["productos", "Productos"],
          ["pedidos", "Pedidos"],
          ["mensajes", "Mensajes"],
        ].map(([id, texto]) => (
          <button
            key={id}
            className="boton-secundario"
            aria-pressed={vista === id}
            onClick={() => setVista(id)}
          >
            {texto}
          </button>
        ))}
      </div>
      {vista === "cuentas" ? (
        <>
          <div className="indicadores-cuenta">
            <div>
              <span>Clientes registrados</span>
              <strong>{cuentas.length}</strong>
            </div>
            <div>
              <span>Cupos activos</span>
              <strong>
                {moneda(
                  cuentas
                    .filter((c) => c.activo)
                    .reduce((s, c) => s + c.lineaCredito, 0),
                )}
              </strong>
            </div>
            <div>
              <span>Saldo total utilizado</span>
              <strong>
                {moneda(cuentas.reduce((s, c) => s + c.saldo, 0))}
              </strong>
            </div>
          </div>
          {mensaje && (
            <p className="mensaje" role="status">
              {mensaje}
            </p>
          )}
          {(error || errorClientes) && (
            <p className="mensaje error" role="alert">
              {error || errorClientes}
            </p>
          )}
          <section className="panel-proceso">
            <div className="acciones-cuenta">
              <button
                className="boton-reserva"
                onClick={() => elegir()}
                disabled={enviando}
              >
                Crear cliente
              </button>
              <button
                className="boton-secundario"
                disabled={cargandoClientes || enviando}
                onClick={() => cargarClientes().catch(() => {})}
              >
                Actualizar lista
              </button>
            </div>
            <div className="grupo-formulario">
              <label htmlFor="buscar-cuentas">
                Buscar cliente por nombre, correo o RUT
              </label>
              <input
                id="buscar-cuentas"
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar cliente…"
              />
            </div>
            {cargandoClientes && <p role="status">Cargando clientes…</p>}
            <div className="tabla-cuentas">
              <table>
                <caption>Clientes</caption>
                <thead>
                  <tr>
                    <th>Cliente</th>
                    <th>Cupo aprobado</th>
                    <th>Saldo utilizado</th>
                    <th>Disponible</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filtradas.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <strong>{c.razonSocial}</strong>
                        <small>{c.email}</small>
                        <small>{c.rut}</small>
                      </td>
                      <td>{moneda(c.lineaCredito)}</td>
                      <td>{moneda(c.saldo)}</td>
                      <td>{moneda(c.lineaCredito - c.saldo)}</td>
                      <td>
                        <span
                          className={`estado ${c.activo ? "positivo" : "neutro"}`}
                        >
                          {c.activo ? "Activa" : "Desactivada"}
                        </span>
                      </td>
                      <td>
                        <div className="acciones">
                          <button
                            className="boton-secundario"
                            aria-label={`Gestionar cuenta de ${c.razonSocial}`}
                            disabled={enviando}
                            onClick={() => elegir(c)}
                          >
                            Gestionar
                          </button>
                          <button
                            className="boton-secundario"
                            aria-label={`Eliminar cliente ${c.razonSocial}`}
                            disabled={enviando}
                            onClick={() => {
                              setConfirmar(c);
                              setError("");
                              setMensaje("");
                            }}
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!cargandoClientes && !filtradas.length && (
              <p>No hay clientes que coincidan con la búsqueda.</p>
            )}
          </section>
          {confirmar && (
            <div
              className="mensaje"
              role="alertdialog"
              aria-modal="false"
              aria-label="Confirmar eliminación"
            >
              <p>¿Eliminar la cuenta de {confirmar.razonSocial}?</p>
              <div className="acciones">
                <button
                  className="boton-peligro"
                  disabled={enviando}
                  onClick={eliminar}
                >
                  Confirmar eliminación
                </button>
                <button
                  className="boton-secundario"
                  disabled={enviando}
                  onClick={() => setConfirmar(null)}
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
          {edicion && (
            <div className="cuenta-resumen">
              <form className="panel-proceso" onSubmit={guardar}>
                <h3>
                  {edicion.id
                    ? `Cuenta de ${seleccionado?.razonSocial || ""}`
                    : "Crear cliente"}
                </h3>
                <fieldset disabled={enviando}>
                  {[
                    ["nombre", "Nombre", "text"],
                    ["apellido", "Apellido", "text"],
                    ["email", "Correo electrónico", "email"],
                    ["rut", "RUT", "text"],
                    [
                      "password",
                      edicion.id ? "Nueva contraseña (opcional)" : "Contraseña",
                      "password",
                    ],
                  ].map(([campo, label, tipo]) => (
                    <div className="grupo-formulario" key={campo}>
                      <label htmlFor={`cliente-${campo}`}>{label}</label>
                      <input
                        id={`cliente-${campo}`}
                        name={campo}
                        type={tipo}
                        value={edicion[campo] || ""}
                        onChange={cambiar}
                        required={
                          campo === "password"
                            ? !edicion.id
                            : campo === "rut"
                              ? !edicion.id
                              : true
                        }
                        minLength={campo === "password" ? 8 : undefined}
                        maxLength={
                          campo === "password" ? 72 : campo === "rut" ? 12 : 200
                        }
                        autoComplete={
                          campo === "password" ? "new-password" : undefined
                        }
                      />
                    </div>
                  ))}
                  <div className="grupo-formulario">
                    <label htmlFor="cupo-cliente">Cupo de crédito (CLP)</label>
                    <input
                      id="cupo-cliente"
                      name="lineaCredito"
                      type="number"
                      min={seleccionado?.saldo || 0}
                      max={100000000}
                      step={1}
                      required
                      value={edicion.lineaCredito}
                      onChange={cambiar}
                    />
                    {seleccionado && (
                      <small>
                        Saldo utilizado: {moneda(seleccionado.saldo)}.
                      </small>
                    )}
                  </div>
                  <label className="opcion-check">
                    <input
                      type="checkbox"
                      checked={edicion.activo}
                      onChange={(e) =>
                        setEdicion({ ...edicion, activo: e.target.checked })
                      }
                    />{" "}
                    Cuenta activa
                  </label>
                  <button className="boton-enviar">
                    {enviando
                      ? "Guardando…"
                      : edicion.id
                        ? "Guardar cambios"
                        : "Crear cliente"}
                  </button>
                  <button
                    className="enlace-boton"
                    type="button"
                    onClick={() => setEdicion(null)}
                  >
                    Cancelar
                  </button>
                </fieldset>
              </form>
              {seleccionado && (
                <section className="panel-proceso">
                  <h3>Actividad del cliente</h3>
                  <h4>Compras</h4>
                  {seleccionado.pedidos.length ? (
                    <ul className="lista-movimientos">
                      {seleccionado.pedidos.map((p) => (
                        <li key={p.id}>
                          <span>
                            {p.numero} · {fechaHora(p.fecha)}
                          </span>
                          <strong>{moneda(p.total)}</strong>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>Este cliente aún no tiene compras.</p>
                  )}
                  <h4>Reservas</h4>
                  {seleccionado.reservas.length ? (
                    <ul className="lista-movimientos">
                      {seleccionado.reservas.map((r) => (
                        <li key={r.id}>
                          <span>
                            {r.numero} · {r.estado}
                          </span>
                          <strong>{moneda(r.total)}</strong>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>No tiene reservas registradas.</p>
                  )}
                </section>
              )}
            </div>
          )}
        </>
      ) : vista === "pedidos" ? (
        <AdminPedidos />
      ) : vista === "productos" ? (
        <AdminProductos />
      ) : (
        <AdminMensajes />
      )}
    </section>
  );
};
