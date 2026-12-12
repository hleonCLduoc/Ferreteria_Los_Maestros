import { useContext, useState } from "react";
import { useAut } from "../context/auth";
import { ContextoProductos } from "../context/productos";
import { AdminPedidos } from "./AdminPedidos";
import { consultarApi } from "../services/api";

export function VendedorHome() {
  const { usuario, cerrarSesion } = useAut();
  const { productos, cargarProductos } = useContext(ContextoProductos);
  const [vista, setVista] = useState("inventario");
  const [busqueda, setBusqueda] = useState("");
  const [edicion, setEdicion] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const guardar = async (e) => {
    e.preventDefault();
    setOcupado(true);
    setError("");
    setMensaje("");
    try {
      await consultarApi(
        `/api/v1/productos/${encodeURIComponent(edicion.id)}/inventario`,
        {
          metodo: "PUT",
          token: usuario.token,
          datos: {
            stock: Number(edicion.stock),
            disponible: edicion.disponible,
          },
        },
      );
      await cargarProductos();
      setEdicion(null);
      setMensaje("Inventario actualizado.");
    } catch (e) {
      setError(e.message);
      if (e.status === 401) cerrarSesion();
    } finally {
      setOcupado(false);
    }
  };
  if (!["ADMIN", "VENDEDOR"].includes(usuario?.rol))
    return <h2>Acceso restringido</h2>;
  return (
    <section className="extracto">
      <div className="cabecera-cuenta">
        <div>
          <span className="etiqueta-seccion">Mi cuenta · Vendedor</span>
          <h2>Ventas e inventario</h2>
        </div>
        <button className="boton-secundario" onClick={cerrarSesion}>
          Cerrar sesión
        </button>
      </div>
      <div className="cuenta-menu" aria-label="Secciones del vendedor">
        <button
          aria-pressed={vista === "inventario"}
          onClick={() => setVista("inventario")}
        >
          Inventario
        </button>
        <button
          aria-pressed={vista === "pedidos"}
          onClick={() => setVista("pedidos")}
        >
          Pedidos
        </button>
      </div>
      {vista === "pedidos" ? (
        <AdminPedidos />
      ) : (
        <>
          {error && (
            <p role="alert" className="mensaje error">
              {error}
            </p>
          )}
          {mensaje && (
            <p role="status" className="mensaje">
              {mensaje}
            </p>
          )}
          <div className="grupo-formulario">
            <label className="form-label" htmlFor="inventario-buscar">
              Buscar producto
            </label>
            <input
              className="form-control"
              id="inventario-buscar"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
          <div className="tabla-cuentas">
            <table>
              <caption>Inventario de productos</caption>
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Stock</th>
                  <th>Disponibilidad</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {productos
                  .filter((p) =>
                    `${p.nombre} ${p.id}`
                      .toLowerCase()
                      .includes(busqueda.toLowerCase()),
                  )
                  .map((p) => (
                    <tr key={p.id}>
                      <td>
                        {p.nombre}
                        <small>{p.id}</small>
                      </td>
                      <td>{p.stock}</td>
                      <td>{p.disponible ? "Disponible" : "No disponible"}</td>
                      <td>
                        <button
                          className="boton-secundario"
                          onClick={() => {
                            setEdicion({ ...p });
                            setError("");
                            setMensaje("");
                          }}
                        >
                          Actualizar inventario de {p.id}
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          {edicion && (
            <form className="panel-proceso" onSubmit={guardar}>
              <h3>Inventario de {edicion.nombre}</h3>
              <fieldset disabled={ocupado}>
                <div className="grupo-formulario">
                  <label className="form-label" htmlFor="inventario-stock">
                    Stock disponible
                  </label>
                  <input
                    className="form-control"
                    id="inventario-stock"
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={edicion.stock}
                    onChange={(e) =>
                      setEdicion({ ...edicion, stock: e.target.value })
                    }
                  />
                </div>
                <label className="opcion-check">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    checked={edicion.disponible}
                    onChange={(e) =>
                      setEdicion({ ...edicion, disponible: e.target.checked })
                    }
                  />{" "}
                  Disponible para la venta
                </label>
                <div className="acciones">
                  <button className="boton-enviar">
                    {ocupado ? "Guardando…" : "Guardar inventario"}
                  </button>
                  <button
                    type="button"
                    className="boton-secundario"
                    onClick={() => setEdicion(null)}
                  >
                    Cancelar
                  </button>
                </div>
              </fieldset>
            </form>
          )}
        </>
      )}
    </section>
  );
}
