import {
  cleanup,
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { webcrypto } from "node:crypto";
import App from "../App";
import { consultarApi } from "../services/api";
import { crearApiPrueba, guardarSesionPrueba } from "./apiMock";
vi.mock("../services/api", () => ({ consultarApi: vi.fn() }));
import { CLAVE_COMPRAS } from "../services/compras";
import { productos } from "../data/productos";

beforeEach(() => {
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  localStorage.clear();
  sessionStorage.clear();
  vi.stubGlobal("crypto", webcrypto);
  const estado = crearApiPrueba(consultarApi);
  guardarSesionPrueba(estado.usuarios[1], true);
  localStorage.setItem(
    "carrito_ferreteria",
    JSON.stringify([{ ...productos[0], cantidad: 1 }]),
  );
  window.history.replaceState({}, "", "/pago");
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("un pago rechazado conserva el carrito y permite reintentar hasta obtener el comprobante", async () => {
  await act(async () => {
    render(<App />);
  });
  fireEvent.change(screen.getByLabelText("Teléfono de contacto"), {
    target: { value: "+56912345678" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Continuar al pago" }));
  fireEvent.click(screen.getByLabelText("Rechazar pago"));
  fireEvent.click(screen.getByRole("button", { name: /Pagar/ }));
  await waitFor(
    () => expect(screen.getByRole("alert").textContent).toMatch(/rechazado/),
    { timeout: 2500 },
  );
  expect(
    JSON.parse(localStorage.getItem(CLAVE_COMPRAS))?.pedidos || [],
  ).toHaveLength(0);
  expect(JSON.parse(localStorage.getItem("carrito_ferreteria"))).toHaveLength(
    1,
  );
  fireEvent.click(screen.getByLabelText("Aprobar pago"));
  fireEvent.click(screen.getByRole("button", { name: /Pagar/ }));
  await waitFor(
    () =>
      expect(
        screen.getByRole("heading", { name: "¡Compra completada!" }),
      ).toBeTruthy(),
    { timeout: 2500 },
  );
  const datos = JSON.parse(localStorage.getItem(CLAVE_COMPRAS));
  expect(datos.pedidos).toHaveLength(1);
  expect(datos.pedidos[0].estadoPago).toBe("PAGADO");
  expect(
    consultarApi.mock.calls.some(
      ([ruta, opciones]) =>
        ruta === "/api/v1/pedidos" &&
        opciones.metodo === "POST" &&
        opciones.token,
    ),
  ).toBe(true);
  expect(JSON.parse(localStorage.getItem("carrito_ferreteria"))).toEqual([]);
});

it('si Java rechaza el pedido conserva el carrito y no muestra una compra completada', async () => {
  await act(async () => { render(<App />); });
  const implementar = consultarApi.getMockImplementation();
  consultarApi.mockImplementation((ruta, opciones) => {
    if (ruta === '/api/v1/pedidos' && opciones?.metodo === 'POST')
      return Promise.reject(new Error('No se pudo registrar el pedido'));
    return implementar(ruta, opciones);
  });
  fireEvent.change(screen.getByLabelText('Teléfono de contacto'), { target: { value: '+56912345678' } });
  fireEvent.click(screen.getByRole('button', { name: 'Continuar al pago' }));
  fireEvent.click(screen.getByRole('button', { name: /Pagar/ }));
  await screen.findByText('No se pudo registrar el pedido', {}, { timeout: 2500 });
  expect(screen.queryByRole('heading', { name: '¡Compra completada!' })).toBeNull();
  expect(JSON.parse(localStorage.getItem('carrito_ferreteria'))).toHaveLength(1);
  expect(JSON.parse(localStorage.getItem(CLAVE_COMPRAS))?.pedidos || []).toHaveLength(0);
});
