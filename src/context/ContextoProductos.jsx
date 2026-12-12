import { productos as iniciales } from "../data/productos";
import { useCallback, useEffect, useState } from "react";
import { ContextoProductos } from "./productos";
import { useAut } from "./auth";
import { consultarApi } from "../services/api";
import { moneda } from "../services/almacenamiento";

function adaptar(p) {
  return {
    ...p,
    codigo: p.id,
    precioNumero: p.precio,
    precio: moneda(p.precio),
  };
}

export const ProveedorProductos = ({ children }) => {
  const { usuario } = useAut();
  const [productos, setProductos] = useState([]);
  const [listo, setListo] = useState(false);
  const [error, setError] = useState("");

  
  const cargarProductos = useCallback(async () => {
    try {
      const datos = await consultarApi("/api/v1/productos"); 
      setProductos(datos.map(adaptar));
      setListo(true);
      setError("");
    } catch (e) {
      setError(e.message);
      throw e;
    }
  }, []);
  useEffect(() => { // no lleva auth ya que los productos son publicos, aqui comienza la consulta mediante GET luego se va a catalogo.jsx
    let vigente = true;
    consultarApi("/api/v1/productos")
      .then((datos) => {
        if (vigente) {
          setProductos(datos.map(adaptar));
          setListo(true);
        }
      })
      .catch((e) => {
        if (vigente) setError(e.message);
      });
    return () => {
      vigente = false;
    };
  }, []);


  const guardarProducto = async (datos, editando = false) => { // AQUI SE ADMINISTRAN LOS PRODUCTOS, SE VERIFICA CON TOKEN YA QUE SOLO EL ADMIN PUEDE, CREAR, EDITAR, ELIMINAR
    if (usuario?.rol !== "ADMIN")
      throw new Error("Acceso reservado al administrador.");
    const producto = {
      ...datos,
      precio: Number(datos.precio),
      stock: Number(datos.stock),
    };
    const guardado = adaptar(
      await consultarApi(
        `/api/v1/productos${editando ? `/${encodeURIComponent(producto.id)}` : ""}`,
        {
          metodo: editando ? "PUT" : "POST",
          datos: producto,
          token: usuario.token,
        },
      ),
    );
    setProductos((lista) =>
      editando
        ? lista.map((p) => (p.id === guardado.id ? guardado : p))
        : [...lista, guardado],
    );
  };
  const subirImagen = async (archivo) => {
    if (usuario?.rol !== "ADMIN")
      throw new Error("Acceso reservado al administrador.");
    const datos = new FormData();
    datos.append("archivo", archivo);
    return consultarApi("/api/v1/imagenes", {
      metodo: "POST",
      datos,
      token: usuario.token,
    });
  };
  const eliminarProducto = async (id) => {
    if (usuario?.rol !== "ADMIN")
      throw new Error("Acceso reservado al administrador.");
    await consultarApi(`/api/v1/productos/${encodeURIComponent(id)}`, {
      metodo: "DELETE",
      token: usuario.token,
    });
    setProductos((lista) => lista.filter((p) => p.id !== id));
  };
  const importarCatalogo = async () => {
    if (usuario?.rol !== "ADMIN")
      throw new Error("Acceso reservado al administrador.");
    const datos = iniciales.map((p) => ({
      id: p.id,
      nombre: p.nombre,
      categoria: p.categoria,
      subcategoria: p.subcategoria,
      marca: p.marca,
      precio: p.precioNumero,
      stock: p.stock,
      imagen: p.imagen,
      disponible: p.disponible,
    }));
    const lista = await consultarApi("/api/v1/productos/importar", {
      metodo: "POST",
      datos,
      token: usuario.token,
    });
    setProductos(lista.map(adaptar));
    setListo(true);
    setError("");
  };
  return (
    <ContextoProductos.Provider
      value={{
        productos,
        listo,
        error,
        cargarProductos,
        guardarProducto,
        subirImagen,
        eliminarProducto,
        importarCatalogo,
      }}
    >
      {children}
    </ContextoProductos.Provider>
  );
};
