import { useContext, useEffect, useRef, useState } from "react";
import { ContextoProductos } from "./productos";
import { ContextoCompras } from "./compras";
import { useAut } from "./auth";
import { leerJSON, guardarJSON } from "../services/almacenamiento";
import { consultarApi } from "../services/api";
import * as operaciones from "../services/compras";
export const ProveedorCompras = ({ children }) => {
  const { usuario } = useAut();
  const { productos, cargarProductos } = useContext(ContextoProductos);
  const [datos, setDatos] = useState(() =>
    operaciones.validarDatos(
      leerJSON(operaciones.CLAVE_COMPRAS, operaciones.vacio()),
    ),
  );
  const actual = useRef(datos);
  const [errorPedidos, setErrorPedidos] = useState("");
  const [ahora, setAhora] = useState(Date.now);
  useEffect(() => {
    const reloj = setInterval(() => setAhora(Date.now()), 60000);
    return () => clearInterval(reloj);
  }, []);
  const guardar = (siguiente) => {
    guardarJSON(operaciones.CLAVE_COMPRAS, siguiente);
    actual.current = siguiente;
    setDatos(siguiente);
  };
  const adaptarPedido = (pedido) => ({
    ...pedido,
    stockAplicado: pedido.stockAplicado === true,
    clienteId: String(pedido.clienteId),
  });
  useEffect(() => {
    if (!usuario?.token || usuario.rol !== "USER") return;
    let vigente = true;
    consultarApi("/api/v1/pedidos/mios", { token: usuario.token })
      .then((lista) => {
        if (!vigente) return;
        const remotos = lista.map((p) => ({
          ...p,
          stockAplicado: p.stockAplicado === true,
          clienteId: String(p.clienteId),
        }));
        const ids = new Set(remotos.map((p) => p.id));
        const siguiente = {
          ...actual.current,
          pedidos: [
            ...actual.current.pedidos.filter((p) => !ids.has(p.id)),
            ...remotos,
          ],
        };
        guardarJSON(operaciones.CLAVE_COMPRAS, siguiente);
        actual.current = siguiente;
        setDatos(siguiente);
        setErrorPedidos("");
      })
      .catch((e) => {
        if (vigente) setErrorPedidos(e.message);
      });
    return () => {
      vigente = false;
    };
  }, [usuario?.token, usuario?.rol]);
  const crearPedido = async (entrada) => {
    const resultado = operaciones.crearPedido(
      actual.current,
      usuario,
      entrada,
      productos,
    );
    const idOriginal = resultado.registro.id;
    const id = entrada.clave || idOriginal;
    const creado = adaptarPedido(
      await consultarApi("/api/v1/pedidos", {
        metodo: "POST",
        token: usuario.token,
        datos: { ...resultado.registro, id, latitud: entrada.latitud, longitud: entrada.longitud },
      }),
    );
    guardar({
      ...resultado.datos,
      pedidos: resultado.datos.pedidos.map((p) =>
        p.id === idOriginal ? { ...p, ...creado } : p,
      ),
      reservas: resultado.datos.reservas.map((r) =>
        r.pedidoId === idOriginal ? { ...r, pedidoId: creado.id } : r,
      ),
    });
    await cargarProductos?.().catch(() => {});
    return creado;
  };
  const crearReserva = (entrada) => {
    const resultado = operaciones.crearReserva(
      actual.current,
      usuario,
      entrada,
      productos,
    );
    guardar(resultado.datos);
    return resultado.registro;
  };
  const cancelarReserva = (id) =>
    guardar(operaciones.cancelarReserva(actual.current, usuario, id));
  const cancelarPedido = async (id) => {
    const siguiente = operaciones.cancelarPedido(actual.current, usuario, id);
    const cancelado = adaptarPedido(
      await consultarApi(`/api/v1/pedidos/${id}/cancelacion`, {
        metodo: "PUT",
        token: usuario.token,
      }),
    );
    guardar({
      ...siguiente,
      pedidos: siguiente.pedidos.map((p) =>
        p.id === id ? { ...p, ...cancelado } : p,
      ),
    });
    await cargarProductos?.().catch(() => {});
  };
  const pagarPedido = async (id) => {
    const siguiente = operaciones.pagarPedido(actual.current, usuario, id);
    const pagado = adaptarPedido(
      await consultarApi(`/api/v1/pedidos/${id}/pago`, {
        metodo: "PUT",
        token: usuario.token,
      }),
    );
    guardar({
      ...siguiente,
      pedidos: siguiente.pedidos.map((p) =>
        p.id === id ? { ...p, ...pagado } : p,
      ),
    });
  };
  const abonar = async (monto, clave) => {
    const siguiente = operaciones.registrarAbono(
      actual.current,
      usuario,
      monto,
      clave,
    );
    const lista = await consultarApi("/api/v1/pedidos/abonos", {
      metodo: "POST",
      token: usuario.token,
      datos: { id: clave, monto },
    });
    const porId = new Map(lista.map((p) => [p.id, adaptarPedido(p)]));
    guardar({
      ...siguiente,
      pedidos: siguiente.pedidos.map((p) =>
        porId.has(p.id) ? { ...p, ...porId.get(p.id) } : p,
      ),
    });
  };
  const pedidos = datos.pedidos
    .filter((p) => p.clienteId === usuario?.id)
    .toReversed();
  const reservas = datos.reservas
    .filter((r) => r.clienteId === usuario?.id)
    .map((r) => ({ ...r, estado: operaciones.estadoReserva(r, ahora) }))
    .toReversed();
  const abonos = datos.abonos
    .filter((a) => a.clienteId === usuario?.id)
    .toReversed();
  const saldo = operaciones.saldoCuenta(datos, usuario?.id);
  const disponible = (id, reservaId) =>
    operaciones.stockDisponible(datos, id, reservaId, ahora, productos);
  const consultarCliente = (id) => {
    if (usuario?.rol !== "ADMIN")
      throw new Error("Acceso reservado al administrador.");
    return {
      pedidos: datos.pedidos.filter((p) => p.clienteId === id).toReversed(),
      reservas: datos.reservas
        .filter((r) => r.clienteId === id)
        .map((r) => ({ ...r, estado: operaciones.estadoReserva(r, ahora) }))
        .toReversed(),
      saldo: operaciones.saldoCuenta(datos, id),
    };
  };
  return (
    <ContextoCompras.Provider
      value={{
        pedidos,
        errorPedidos,
        reservas,
        abonos,
        saldo,
        disponible,
        crearPedido,
        crearReserva,
        cancelarReserva,
        cancelarPedido,
        pagarPedido,
        abonar,
        consultarCliente,
      }}
    >
      {children}
    </ContextoCompras.Provider>
  );
};
