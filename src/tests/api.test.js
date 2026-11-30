import { afterEach, beforeEach, expect, it, vi } from "vitest";
let consultarApi;
beforeEach(async () => {
  vi.resetModules();
  vi.stubEnv("VITE_API_URL", "https://api.example.com");
  vi.stubGlobal("fetch", vi.fn());
  ({ consultarApi } = await import("../services/api"));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
it("envía JSON y el Bearer recibido a la API", async () => {
  fetch.mockResolvedValue({
    status: 201,
    ok: true,
    json: async () => ({ id: 4 }),
  });
  expect(
    await consultarApi("/api/v1/usuarios", {
      metodo: "POST",
      datos: { nombre: "Ana" },
      token: "jwt",
    }),
  ).toEqual({ id: 4 });
  const [url, opciones] = fetch.mock.calls[0];
  expect(url).toMatch(/\/api\/v1\/usuarios$/);
  expect(opciones.headers.Authorization).toBe("Bearer jwt");
  expect(opciones.headers["Content-Type"]).toBe("application/json");
  expect(JSON.parse(opciones.body)).toEqual({ nombre: "Ana" });
});
it("conserva el estado 401 para que el contexto cierre la sesión", async () => {
  fetch.mockResolvedValue({
    status: 401,
    ok: false,
    json: async () => ({ message: "Sesión inválida" }),
  });
  await expect(consultarApi("/api/v1/usuarios")).rejects.toMatchObject({
    status: 401,
    message: "Sesión inválida",
  });
});
it("entiende los errores detail de Spring", async () => {
  fetch.mockResolvedValue({
    status: 409,
    ok: false,
    json: async () => ({ detail: "El RUT ya está registrado" }),
  });
  await expect(consultarApi("/api/v1/usuarios")).rejects.toMatchObject({
    status: 409,
    message: "El RUT ya está registrado",
  });
});
it("acepta DELETE con 204 sin intentar leer JSON", async () => {
  const json = vi.fn();
  fetch.mockResolvedValue({ status: 204, ok: true, json });
  expect(
    await consultarApi("/api/v1/usuarios/4", {
      metodo: "DELETE",
      token: "jwt",
    }),
  ).toBeNull();
  expect(json).not.toHaveBeenCalled();
});
it("envía FormData sin forzar Content-Type para conservar el boundary", async () => {
  fetch.mockResolvedValue({
    status: 201,
    ok: true,
    json: async () => ({ url: "https://imagenes.example/foto.png" }),
  });
  const datos = new FormData();
  datos.append(
    "archivo",
    new File(["imagen"], "foto.png", { type: "image/png" }),
  );
  await consultarApi("/api/v1/imagenes", {
    metodo: "POST",
    datos,
    token: "jwt",
  });
  const opciones = fetch.mock.calls[0][1];
  expect(opciones.body).toBe(datos);
  expect(opciones.headers["Content-Type"]).toBeUndefined();
  expect(opciones.headers.Authorization).toBe("Bearer jwt");
});
