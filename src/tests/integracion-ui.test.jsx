import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { beforeEach, afterEach, expect, it, vi } from "vitest";
import App from "../App";
import { consultarApi } from "../services/api";
import { crearApiPrueba, guardarSesionPrueba } from "./apiMock";
vi.mock("../services/api", () => ({ consultarApi: vi.fn() }));
let estado;
beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  vi.clearAllMocks();
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  estado = crearApiPrueba(consultarApi);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it("el catálogo público usa precios y stock de la API sin necesitar login", async () => {
  estado.productos = [
    {
      id: "API001",
      nombre: "Producto de la API",
      categoria: "Herramientas",
      precio: 12345,
      stock: 7,
      disponible: true,
      imagen: "/foto.jpg",
    },
  ];
  window.history.replaceState({}, "", "/productos");
  render(<App />);
  await screen.findByText("Producto de la API");
  expect(screen.getByText("$12.345")).toBeTruthy();
  expect(screen.getByText("Stock: 7 unidades")).toBeTruthy();
  expect(screen.queryByText("Cemento Polpaico gris 25 kg")).toBeNull();
  expect(
    consultarApi.mock.calls.some(
      ([ruta, opciones]) => ruta === "/api/v1/productos" && !opciones?.token,
    ),
  ).toBe(true);
});

it("envía contacto público y ADMIN consulta el mismo mensaje", async () => {
  window.history.replaceState({}, "", "/nosotros");
  let vista = render(<App />);
  fireEvent.change(screen.getByLabelText("Nombre", { exact: true }), {
    target: { value: "Ana Soto" },
  });
  fireEvent.change(
    screen.getByLabelText("Correo electrónico", { exact: true }),
    { target: { value: "ana@example.com" } },
  );
  fireEvent.change(screen.getByLabelText("Mensaje", { exact: true }), {
    target: { value: "Consulta de materiales" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Enviar mensaje" }));
  await screen.findByText("Mensaje enviado.");
  expect(estado.mensajes).toHaveLength(1);
  expect(
    consultarApi.mock.calls.find(
      ([ruta, op]) => ruta === "/api/v1/mensajes" && op.metodo === "POST",
    )[1].token,
  ).toBeUndefined();
  vista.unmount();
  guardarSesionPrueba(estado.usuarios[0]);
  window.history.replaceState({}, "", "/cuentas");
  vista = render(<App />);
  fireEvent.click(
    screen.getByRole("button", { name: "Mensajes", exact: true }),
  );
  await screen.findByText("Consulta de materiales");
  expect(
    consultarApi.mock.calls.find(
      ([ruta, op]) => ruta === "/api/v1/mensajes" && !op.metodo,
    )[1].token,
  ).toBeTruthy();
  vista.unmount();
});

it("ADMIN completa el CRUD de productos desde su panel", async () => {
  estado.productos = estado.productos.slice(0, 2);
  guardarSesionPrueba(estado.usuarios[0]);
  window.history.replaceState({}, "", "/cuentas");
  render(<App />);
  fireEvent.click(
    screen.getByRole("button", { name: "Productos", exact: true }),
  );
  fireEvent.click(screen.getByRole("button", { name: "Crear producto" }));
  const form = within(
    screen.getByRole("heading", { name: "Nuevo producto" }).closest("form"),
  );
  for (const [campo, value] of [
    ["Código", "QA001"],
    ["Nombre del producto", "Taladro prueba"],
    ["Categoría", "Herramientas"],
    ["Precio (CLP)", "30000"],
    ["Stock", "5"],
  ]) {
    fireEvent.change(form.getByLabelText(campo, { exact: true }), {
      target: { value },
    });
  }
  fireEvent.click(form.getByRole("button", { name: "Guardar producto" }));
  await screen.findByText("Producto creado.");
  expect(estado.productos.find((p) => p.id === "QA001").precio).toBe(30000);
  fireEvent.click(
    screen.getByRole("button", { name: "Editar producto QA001" }),
  );
  fireEvent.change(screen.getByLabelText("Precio (CLP)"), {
    target: { value: "35000" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Guardar producto" }));
  await screen.findByText("Producto actualizado.");
  fireEvent.click(
    screen.getByRole("button", { name: "Eliminar producto QA001" }),
  );
  fireEvent.click(
    screen.getByRole("button", { name: "Confirmar eliminación" }),
  );
  await waitFor(() => expect(screen.queryByText("Taladro prueba")).toBeNull());
  expect(estado.productos.find((p) => p.id === "QA001")).toBeUndefined();
});

it("ADMIN sube una imagen y guarda su URL en el producto", async () => {
  guardarSesionPrueba(estado.usuarios[0]);
  window.history.replaceState({}, "", "/cuentas");
  render(<App />);
  fireEvent.click(
    screen.getByRole("button", { name: "Productos", exact: true }),
  );
  await screen.findByRole("button", { name: "Editar producto MC001" });
  fireEvent.click(
    screen.getByRole("button", { name: "Editar producto MC001" }),
  );
  const archivo = new File(["imagen"], "foto.png", { type: "image/png" });
  fireEvent.change(screen.getByLabelText("Seleccionar imagen"), {
    target: { files: [archivo] },
  });
  await screen.findByText(
    "Imagen cargada. Guarda el producto para aplicar el cambio.",
  );
  const llamada = consultarApi.mock.calls.find(
    ([ruta]) => ruta === "/api/v1/imagenes",
  );
  expect(llamada[1].datos.get("archivo")).toBe(archivo);
  expect(llamada[1].token).toBeTruthy();
  expect(screen.getByAltText("Vista previa del producto").src).toBe(
    "https://imagenes.example/productos/foto.png",
  );
  fireEvent.click(screen.getByRole("button", { name: "Guardar producto" }));
  await screen.findByText("Producto actualizado.");
  expect(estado.productos.find((p) => p.id === "MC001").imagen).toBe(
    "https://imagenes.example/productos/foto.png",
  );
});

it("rechaza una imagen no admitida antes de enviarla", async () => {
  guardarSesionPrueba(estado.usuarios[0]);
  window.history.replaceState({}, "", "/cuentas");
  render(<App />);
  fireEvent.click(
    screen.getByRole("button", { name: "Productos", exact: true }),
  );
  fireEvent.click(screen.getByRole("button", { name: "Crear producto" }));
  fireEvent.change(screen.getByLabelText("Seleccionar imagen"), {
    target: {
      files: [new File(["texto"], "archivo.svg", { type: "image/svg+xml" })],
    },
  });
  await screen.findByText(
    "Selecciona una imagen JPG, PNG o WebP de hasta 3 MB.",
  );
  expect(
    consultarApi.mock.calls.some(([ruta]) => ruta === "/api/v1/imagenes"),
  ).toBe(false);
});

it("el administrador consulta pedidos compartidos y filtra sus estados", async () => {
  estado.pedidos = [
    {
      id: "pedido-prueba",
      numero: "PED-PRUEBA",
      clienteId: 2,
      clienteNombre: "Juan Pérez",
      clienteEmail: "cliente@losmaestros.cl",
      fecha: "2026-11-30T12:00:00Z",
      estado: "CONFIRMADO",
      estadoPago: "PENDIENTE",
      metodo: "TRANSFERENCIA",
      entrega: "RETIRO",
      direccion: "Retiro en tienda",
      comuna: "La Serena",
      telefono: "+56912345678",
      total: 5000,
      saldoPendiente: 0,
      productos: [
        {
          id: "PR001",
          nombre: "Martillo del pedido",
          cantidad: 1,
          precioNumero: 5000,
        },
      ],
    },
  ];
  guardarSesionPrueba(estado.usuarios[0]);
  window.history.replaceState({}, "", "/cuentas");
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "Pedidos", exact: true }));
  await screen.findByText("PED-PRUEBA");
  expect(screen.getByText("1 × Martillo del pedido")).toBeTruthy();
  expect(
    consultarApi.mock.calls.find(([ruta]) => ruta === "/api/v1/pedidos")[1]
      .token,
  ).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Filtrar por estado"), {
    target: { value: "CANCELADO" },
  });
  expect(screen.queryByText("PED-PRUEBA")).toBeNull();
  fireEvent.change(screen.getByLabelText("Filtrar por estado"), {
    target: { value: "PENDIENTE" },
  });
  expect(screen.getByText("PED-PRUEBA")).toBeTruthy();
});

it("un cliente envía un mensaje desde Mi cuenta y el administrador lo recibe", async () => {
  guardarSesionPrueba(estado.usuarios[1]);
  window.history.replaceState({}, "", "/cuentas");
  const vista = render(<App />);
  fireEvent.click(
    screen.getByRole("button", { name: "Mensajes", exact: true }),
  );
  expect(
    screen.getByLabelText("Correo electrónico", { exact: true }).value,
  ).toBe("cliente@losmaestros.cl");
  fireEvent.change(screen.getByLabelText("Mensaje", { exact: true }), {
    target: { value: "Consulta sobre mi pedido" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Enviar mensaje" }));
  await screen.findByText("Mensaje enviado.");
  vista.unmount();
  guardarSesionPrueba(estado.usuarios[0]);
  render(<App />);
  fireEvent.click(
    screen.getByRole("button", { name: "Mensajes", exact: true }),
  );
  await screen.findByText("Consulta sobre mi pedido");
});
