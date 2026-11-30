const API_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, "");

export async function consultarApi(
  ruta,
  { metodo = "GET", datos, token } = {},
) {
  if (!API_URL) {
    throw new Error("Falta configurar VITE_API_URL");
  }

  const headers = {
    Accept: "application/json",
  };

  const esArchivo = datos instanceof FormData;

  if (datos !== undefined && !esArchivo) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const respuesta = await fetch(`${API_URL}${ruta}`, {
    method: metodo,
    headers,
    body: esArchivo
      ? datos
      : datos !== undefined
        ? JSON.stringify(datos)
        : undefined,
  });

  if (respuesta.status === 204) {
    return null;
  }

  const resultado = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    const error = new Error(
      resultado?.mensaje ||
        resultado?.detail ||
        resultado?.message ||
        `Error en la solicitud (${respuesta.status})`,
    );
    error.status = respuesta.status;
    throw error;
  }

  if (resultado === null) {
    throw new Error("El servidor no devolvió una respuesta válida");
  }

  return resultado;
}
