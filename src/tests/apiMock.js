import { productos as iniciales } from "../data/productos";
export function tokenPrueba(email, exp = Math.floor(Date.now() / 1000) + 3600) {
  return `e30.${btoa(JSON.stringify({ sub: email, exp }))}.firma`;
}

export function crearApiPrueba(mock) {
  const estado = {
    productos: iniciales.map((p) => ({ ...p, precio: p.precioNumero })),
    mensajes: [],
    pedidos: [],
    usuarios: [
      {
        id: 1,
        nombre: "Administrador",
        apellido: "Los Maestros",
        email: "admin@losmaestros.cl",
        password: "Admin1234",
        rol: "ADMIN",
        activo: true,
        rut: "",
        lineaCredito: 100000,
        saldoUtilizado: 0,
      },
      {
        id: 2,
        nombre: "Juan",
        apellido: "Pérez",
        email: "cliente@losmaestros.cl",
        password: "Demo1234",
        rol: "USER",
        activo: true,
        rut: "11111111-1",
        lineaCredito: 100000,
        saldoUtilizado: 0,
      },
    ],
    siguiente: 3,
    falloEdicion: false,
    sesionRechazada: false,
  };
  const salida = (u) => {
    const copia = { ...u };
    delete copia.password;
    return copia;
  };
  const error = (mensaje, status) => {
    throw Object.assign(new Error(mensaje), { status });
  };
  mock.mockImplementation(
    async (ruta, { metodo = "GET", datos, token } = {}) => {
      if (ruta === "/api/v1/imagenes")
        return { url: "https://imagenes.example/productos/foto.png" };
      if (ruta === "/api/v1/productos/importar") return estado.productos;
      if (ruta.startsWith("/api/v1/productos")) {
        const id = decodeURIComponent(ruta.split("/").at(-1));
        if (metodo === "GET") return estado.productos.map((p) => ({ ...p }));
        if (metodo === "POST") {
          estado.productos.push({ ...datos });
          return { ...datos };
        }
        if (metodo === "PUT") {
          estado.productos = estado.productos.map((p) =>
            p.id === id ? { ...datos } : p,
          );
          return { ...datos };
        }
        if (metodo === "DELETE") {
          estado.productos = estado.productos.filter((p) => p.id !== id);
          return null;
        }
      }
      if (ruta === "/api/v1/mensajes") {
        if (metodo === "GET") return estado.mensajes;
        const mensaje = { ...datos, id: estado.mensajes.length + 1 };
        estado.mensajes.push(mensaje);
        return mensaje;
      }
      if (ruta.endsWith("/iniciar-sesion")) {
        const u = estado.usuarios.find(
          (c) => c.email === datos.email && c.password === datos.password,
        );
        if (!u || !u.activo) error("Credenciales inválidas", 401);
        return { datos: { ...salida(u), token: tokenPrueba(u.email) } };
      }
      let sesion;
      if (token) {
        const email = JSON.parse(atob(token.split(".")[1])).sub;
        sesion = estado.usuarios.find((c) => c.email === email);
      }
      if (ruta.startsWith("/api/v1/pedidos")) {
        if (!sesion) error("Sesi�n inv�lida", 401);
        if (ruta === "/api/v1/pedidos" && metodo === "GET") {
          if (sesion.rol !== "ADMIN") error("Sin permiso", 403);
          return estado.pedidos.map((p) => ({ ...p }));
        }
        if (ruta.endsWith("/mios"))
          return estado.pedidos
            .filter((p) => String(p.clienteId) === String(sesion.id))
            .map((p) => ({ ...p }));
        if (ruta === "/api/v1/pedidos" && metodo === "POST") {
          const previo = estado.pedidos.find((p) => p.id === datos.id);
          if (previo) return { ...previo };
          const pedido = {
            ...datos,
            numero: `PED-${datos.id.slice(0, 8)}`,
            clienteId: sesion.id,
            clienteNombre: `${sesion.nombre} ${sesion.apellido}`,
            clienteEmail: sesion.email,
          };
          estado.pedidos.push(pedido);
          return { ...pedido };
        }
        if (ruta.endsWith("/abonos")) return estado.pedidos;
        const pedido = estado.pedidos.find((p) => p.id === ruta.split("/")[4]);
        if (!pedido) error("Pedido no encontrado", 404);
        if (ruta.endsWith("/pago")) pedido.estadoPago = "PAGADO";
        if (ruta.endsWith("/cancelacion")) {
          pedido.estado = "CANCELADO";
          pedido.saldoPendiente = 0;
        }
        return { ...pedido };
      }
      if (ruta.endsWith("/mi-cuenta")) {
        if (!sesion || estado.sesionRechazada) error("Sesión inválida", 401);
        return salida(sesion);
      }
      if (metodo === "POST") {
        if (estado.usuarios.some((c) => c.email === datos.email))
          error("El correo ya está registrado", 409);
        const u = {
          ...datos,
          id: estado.siguiente++,
          rol: "USER",
          activo: datos.activo ?? true,
          lineaCredito: datos.lineaCredito ?? 100000,
          saldoUtilizado: 0,
        };
        estado.usuarios.push(u);
        return ruta.endsWith("/registrar") ? { datos: salida(u) } : salida(u);
      }
      if (metodo === "GET" && ruta === "/api/v1/usuarios")
        return estado.usuarios.map(salida);
      const id = Number(ruta.split("/").at(-1));
      const u = estado.usuarios.find((c) => c.id === id);
      if (!u) error("Cliente no encontrado", 404);
      if (metodo === "PUT") {
        if (estado.falloEdicion) error("No se pudo guardar", 503);
        Object.assign(u, datos);
        return salida(u);
      }
      if (metodo === "DELETE") {
        estado.usuarios = estado.usuarios.filter((c) => c.id !== id);
        return null;
      }
      error("Ruta no encontrada", 404);
    },
  );
  return estado;
}

export function guardarSesionPrueba(u, recordar = false) {
  const sesion = {
    ...u,
    id: String(u.id),
    token: tokenPrueba(u.email),
    razonSocial: `${u.nombre} ${u.apellido}`,
  };
  delete sesion.password;
  (recordar ? localStorage : sessionStorage).setItem(
    "sesion_api_los_maestros_v1",
    JSON.stringify(sesion),
  );
}
