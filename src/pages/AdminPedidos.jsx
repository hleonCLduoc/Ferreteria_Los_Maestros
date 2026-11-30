import { useEffect, useState } from "react";
import { useAut } from "../context/auth";
import { consultarApi } from "../services/api";
import { moneda, fechaHora } from "../services/almacenamiento";
const estados = {
  CONFIRMADO: "Confirmado",
  CANCELADO: "Cancelado",
  PAGADO: "Pagado",
  PENDIENTE: "Pendiente",
};
const metodos = {
  TARJETA: "Tarjeta",
  TRANSFERENCIA: "Transferencia",
  CUENTA_CORRIENTE: "Cuenta corriente",
};
export function AdminPedidos() {
  const { usuario, cerrarSesion } = useAut();
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [busqueda, setBusqueda] = useState("");
  const [estado, setEstado] = useState("");
  useEffect(() => {
    let vigente = true;
    consultarApi("/api/v1/pedidos", { token: usuario.token })
      .then((lista) => {
        if (vigente) {
          setPedidos(lista);
          setError("");
        }
      })
      .catch((e) => {
        if (vigente) {
          setError(e.message);
          if (e.status === 401) cerrarSesion();
        }
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => {
      vigente = false;
    };
  }, [usuario.token, cerrarSesion, version]);
  const filtrados = pedidos.filter(
    (p) =>
      `${p.numero} ${p.clienteNombre} ${p.clienteEmail}`
        .toLowerCase()
        .includes(busqueda.toLowerCase()) &&
      (!estado || p.estado === estado || p.estadoPago === estado),
  );
  return (
    <section className="panel-proceso">
      <h3>Pedidos de clientes</h3>
      <button
        className="boton-secundario"
        disabled={cargando}
        onClick={() => {
          setCargando(true);
          setVersion((v) => v + 1);
        }}
      >
        Actualizar pedidos
      </button>
      <div className="grupo-formulario">
        <label htmlFor="buscar-pedido">
          Buscar por pedido, cliente o correo
        </label>
        <input
          id="buscar-pedido"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>
      <div className="grupo-formulario">
        <label htmlFor="estado-pedido">Filtrar por estado</label>
        <select
          id="estado-pedido"
          value={estado}
          onChange={(e) => setEstado(e.target.value)}
        >
          <option value="">Todos</option>
          {Object.entries(estados).map(([id, texto]) => (
            <option key={id} value={id}>
              {texto}
            </option>
          ))}
        </select>
      </div>
      {cargando && <p role="status">Cargando pedidos…</p>}
      {error && (
        <p className="mensaje error" role="alert">
          {error}
        </p>
      )}
      {!cargando && !error && !filtrados.length && (
        <p>No hay pedidos que coincidan con la búsqueda.</p>
      )}
      {filtrados.map((p) => (
        <article className="panel-proceso" key={p.id}>
          <h4>{p.numero}</h4>
          <p>
            <strong>{p.clienteNombre}</strong> · {p.clienteEmail}
          </p>
          <p>
            {fechaHora(p.fecha)} ·{" "}
            {p.entrega === "RETIRO"
              ? "Retiro en tienda"
              : "Despacho a domicilio"}
          </p>
          <p>
            Estado: <strong>{estados[p.estado] || p.estado}</strong> · Pago:{" "}
            <strong>{estados[p.estadoPago] || p.estadoPago}</strong> ·{" "}
            {metodos[p.metodo]}
          </p>
          <ul className="lista-movimientos">
            {p.productos.map((producto) => (
              <li key={producto.id}>
                <span>
                  {producto.cantidad} × {producto.nombre}
                </span>
                <strong>
                  {moneda(producto.precioNumero * producto.cantidad)}
                </strong>
              </li>
            ))}
          </ul>
          <p>
            <strong>Total: {moneda(p.total)}</strong>
            {p.saldoPendiente > 0 &&
              ` · Saldo pendiente: ${moneda(p.saldoPendiente)}`}
          </p>
          <p>
            {p.direccion}, {p.comuna} · Teléfono: {p.telefono}
          </p>
        </article>
      ))}
    </section>
  );
}
