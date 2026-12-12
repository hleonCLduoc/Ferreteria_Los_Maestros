import { useContext, useState } from "react";
import { ContextoProductos } from "../context/productos";
import { moneda } from "../services/almacenamiento";

const vacio = {
  id: "",
  nombre: "",
  categoria: "",
  subcategoria: "",
  marca: "",
  precio: 0,
  stock: 0,
  imagen: "",
  disponible: true,
};

export function AdminProductos() {
  const {
    productos,
    listo,
    error: errorCarga,
    cargarProductos,
    guardarProducto,
    subirImagen,
    eliminarProducto,
    importarCatalogo,
  } = useContext(ContextoProductos);
  const [form, setForm] = useState(null);
  const [editando, setEditando] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [confirmar, setConfirmar] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [subiendo, setSubiendo] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const ejecutar = async (accion, exito) => {
    setError("");
    setMensaje("");
    setOcupado(true);
    try {
      await accion();
      setMensaje(exito);
      setForm(null);
      setConfirmar(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  };
  const editar = (p = null) => {
    setForm(p ? { ...p, precio: p.precioNumero } : { ...vacio });
    setEditando(!!p);
    setError("");
    setMensaje("");
  };
  const cargarImagen = async (e) => {
    const archivo = e.target.files?.[0];
    e.target.value = "";
    if (!archivo) return;
    setError("");
    setMensaje("");
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(archivo.type) ||
      archivo.size > 3 * 1024 * 1024 ||
      archivo.size === 0
    ) {
      setError("Selecciona una imagen JPG, PNG o WebP de hasta 3 MB.");
      return;
    }
    setSubiendo(true);
    try {
      const { url } = await subirImagen(archivo);
      setForm((actual) => ({ ...actual, imagen: url }));
      setMensaje("Imagen cargada. Guarda el producto para aplicar el cambio.");
    } catch (e) {
      setError(e.message);
    } finally {
      setSubiendo(false);
    }
  };
  const filtrados = productos.filter((p) =>
    `${p.id} ${p.nombre} ${p.categoria}`
      .toLowerCase()
      .includes(busqueda.toLowerCase()),
  );
  return (
    <section className="panel-proceso">
      <h3>Productos</h3>
      <div className="acciones">
        <button
          className="boton-reserva"
          disabled={ocupado || subiendo}
          onClick={() => editar()}
        >
          Crear producto
        </button>
        <button
          className="boton-secundario"
          disabled={ocupado || subiendo}
          onClick={() =>
            ejecutar(
              importarCatalogo,
              "Catálogo importado. Los productos existentes se conservaron.",
            )
          }
        >
          Cargar catálogo inicial
        </button>
        <button
          className="boton-secundario"
          disabled={ocupado || subiendo}
          onClick={() => ejecutar(cargarProductos, "Catálogo actualizado.")}
        >
          Actualizar catálogo
        </button>
      </div>
      {(error || errorCarga) && (
        <p role="alert" className="mensaje error">
          {error || errorCarga}
        </p>
      )}
      {mensaje && (
        <p role="status" className="mensaje">
          {mensaje}
        </p>
      )}
      {!listo && !errorCarga && <p role="status">Cargando productos…</p>}
      <div className="grupo-formulario">
        <label className="form-label" htmlFor="buscar-productos-admin">Buscar producto</label>
        <input className="form-control"
          id="buscar-productos-admin"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>
      <div className="tabla-cuentas">
        <table>
          <thead>
            <tr>
              <th>Código</th>
              <th>Producto</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.nombre}</td>
                <td>{moneda(p.precioNumero)}</td>
                <td>{p.stock}</td>
                <td>{p.disponible ? "Disponible" : "No disponible"}</td>
                <td>
                  <div className="acciones">
                    <button
                      className="boton-secundario"
                      onClick={() => editar(p)}
                      disabled={ocupado || subiendo}
                      aria-label={`Editar producto ${p.id}`}
                    >
                      Editar
                    </button>
                    <button
                      className="boton-secundario"
                      onClick={() => setConfirmar(p)}
                      disabled={ocupado || subiendo}
                      aria-label={`Eliminar producto ${p.id}`}
                    >
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {listo && !filtrados.length && (
        <p>No hay productos que coincidan con la búsqueda.</p>
      )}
      {confirmar && (
        <div
          role="alertdialog"
          aria-label="Confirmar eliminación de producto"
          className="mensaje"
        >
          <p>¿Eliminar {confirmar.nombre}?</p>
          <div className="acciones">
            <button
              className="boton-peligro"
              disabled={ocupado || subiendo}
              onClick={() =>
                ejecutar(
                  () => eliminarProducto(confirmar.id),
                  "Producto eliminado.",
                )
              }
            >
              Confirmar eliminación
            </button>
            <button
              className="boton-secundario"
              onClick={() => setConfirmar(null)}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
      {form && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ejecutar(
              () => guardarProducto(form, editando), // SE USA ContextoProductos.JSX
              editando ? "Producto actualizado." : "Producto creado.",
            );
          }}
          className="panel-proceso"
        >
          <h3>{editando ? "Editar producto" : "Nuevo producto"}</h3>
          <fieldset disabled={ocupado || subiendo}>
            {[
              ["id", "Código", "text"],
              ["nombre", "Nombre del producto", "text"],
              ["categoria", "Categoría", "text"],
              ["subcategoria", "Subcategoría", "text"],
              ["marca", "Marca", "text"],
              ["precio", "Precio (CLP)", "number"],
              ["stock", "Stock", "number"],
              ["imagen", "Ruta o URL de imagen", "text"],
            ].map(([campo, label, tipo]) => (
              <div className="grupo-formulario" key={campo}>
                <label className="form-label" htmlFor={`producto-${campo}`}>{label}</label>
                <input className="form-control"
                  id={`producto-${campo}`}
                  type={tipo}
                  value={form[campo] || (tipo === "number" ? 0 : "")}
                  min={tipo === "number" ? 0 : undefined}
                  max={tipo === "number" ? 2147483647 : undefined}
                  step={tipo === "number" ? 1 : undefined}
                  maxLength={
                    campo === "id" ? 30 : campo === "imagen" ? 255 : 200
                  }
                  readOnly={editando && campo === "id"}
                  required={[
                    "id",
                    "nombre",
                    "categoria",
                    "precio",
                    "stock",
                  ].includes(campo)}
                  onChange={(e) =>
                    setForm({ ...form, [campo]: e.target.value })
                  }
                />
              </div>
            ))}
            <div className="grupo-formulario">
              <label className="form-label" htmlFor="producto-archivo">Seleccionar imagen</label>
              <input className="form-control"
                id="producto-archivo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={cargarImagen}
              />
              {subiendo && <p role="status">Subiendo imagen…</p>}
              {form.imagen && (
                <img
                  src={form.imagen}
                  alt="Vista previa del producto"
                  style={{
                    maxWidth: "180px",
                    maxHeight: "160px",
                    objectFit: "contain",
                  }}
                />
              )}
            </div>
            <label className="opcion-check">
              <input className="form-check-input"
                type="checkbox"
                checked={form.disponible}
                onChange={(e) =>
                  setForm({ ...form, disponible: e.target.checked })
                }
              />{" "}
              Disponible
            </label>
            <button className="boton-enviar">
              {ocupado ? "Guardando…" : "Guardar producto"}
            </button>
            <button
              type="button"
              className="enlace-boton"
              onClick={() => setForm(null)}
            >
              Cancelar
            </button>
          </fieldset>
        </form>
      )}
    </section>
  );
}
