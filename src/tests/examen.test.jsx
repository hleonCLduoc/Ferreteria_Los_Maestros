import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import "@testing-library/jest-dom/vitest";
import { ContextoAut, useAut } from "../context/auth";
import { ProveedorAut } from "../context/ContextoAutenticacion";
import { ContextoProductos } from "../context/productos";
import { VendedorHome } from "../pages/VendedorHome";
import { Blog } from "../pages/Blog";
import { consultarApi } from "../services/api";

vi.mock("../services/api", () => ({ consultarApi: vi.fn() }));
vi.mock("../pages/AdminPedidos", () => ({
  AdminPedidos: () => <h3>Pedidos de clientes</h3>,
}));

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  sessionStorage.clear();
});
afterEach(cleanup);

function vendedor(rol = "VENDEDOR") {
  const cargarProductos = vi.fn().mockResolvedValue(undefined);
  render(
    <ContextoAut.Provider
      value={{
        usuario: { rol, token: "token-vendedor" },
        cerrarSesion: vi.fn(),
      }}
    >
      <ContextoProductos.Provider
        value={{
          productos: [
            { id: "MC001", nombre: "Cemento", stock: 8, disponible: true },
          ],
          cargarProductos,
        }}
      >
        <VendedorHome />
      </ContextoProductos.Provider>
    </ContextoAut.Provider>,
  );
  return cargarProductos;
}

it("el vendedor actualiza solamente stock y disponibilidad mediante la API", async () => {
  consultarApi.mockResolvedValue({});
  const recargar = vendedor();
  fireEvent.click(
    screen.getByRole("button", { name: "Actualizar inventario de MC001" }),
  );
  fireEvent.change(screen.getByLabelText("Stock disponible"), {
    target: { value: "12" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Guardar inventario" }));
  await waitFor(() => expect(recargar).toHaveBeenCalledOnce());
  expect(consultarApi).toHaveBeenCalledWith(
    "/api/v1/productos/MC001/inventario",
    {
      metodo: "PUT",
      token: "token-vendedor",
      datos: { stock: 12, disponible: true },
    },
  );
  expect(
    screen.queryByRole("button", { name: "Clientes" }),
  ).not.toBeInTheDocument();
});

it("un cliente no puede abrir las herramientas del vendedor", () => {
  vendedor("USER");
  expect(screen.getByText("Acceso restringido")).toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: "Guardar inventario" }),
  ).not.toBeInTheDocument();
  expect(consultarApi).not.toHaveBeenCalled();
});

it("el blog contiene el video solicitado sin reproducción automática", () => {
  render(<Blog />);
  const video = screen.getByTitle(
    "Cómo usar una pala, una pica y una carreta sin salir lastimado",
  );
  expect(video).toHaveAttribute(
    "src",
    "https://www.youtube-nocookie.com/embed/qtSMdss1csQ",
  );
  expect(video.getAttribute("src")).not.toContain("autoplay");
});

it("renueva una sesión vencida y guarda el nuevo par de tokens", async () => {
  const token = (exp) => `cabecera.${btoa(JSON.stringify({ exp }))}.firma`;
  const anterior = token(Math.floor(Date.now() / 1000) - 10);
  const nuevo = token(Math.floor(Date.now() / 1000) + 900);
  localStorage.setItem(
    "sesion_api_los_maestros_v1",
    JSON.stringify({
      id: "2",
      email: "cliente@ejemplo.cl",
      rol: "USER",
      token: anterior,
      refreshToken: "anterior",
    }),
  );
  consultarApi.mockImplementation(async (ruta) =>
    ruta.endsWith("/renovar")
      ? {
          datos: {
            id: 2,
            nombre: "Ana",
            apellido: "Soto",
            rol: "USER",
            token: nuevo,
            refreshToken: "siguiente",
          },
        }
      : { id: 2, nombre: "Ana", apellido: "Soto", rol: "USER" },
  );
  function Sesion() {
    const { usuario } = useAut();
    return <output>{usuario?.token}</output>;
  }
  render(
    <ProveedorAut>
      <Sesion />
    </ProveedorAut>,
  );
  await waitFor(() => expect(screen.getByText(nuevo)).toBeInTheDocument());
  expect(consultarApi).toHaveBeenCalledWith("/api/v1/auth/renovar", {
    metodo: "POST",
    datos: { refreshToken: "anterior" },
  });
  const guardada = JSON.parse(
    localStorage.getItem("sesion_api_los_maestros_v1"),
  );
  expect(guardada.refreshToken).toBe("siguiente");
  expect(guardada.token).toBe(nuevo);
});
