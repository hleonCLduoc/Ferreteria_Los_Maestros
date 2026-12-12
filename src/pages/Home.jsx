import { Link } from "react-router-dom";
import { ProductCard } from "../components/ProductCard";
import { useProductos } from "../context/productos";

export const Home = () => {
  const { productos, listo, error, cargarProductos } = useProductos();
  const destacados = ["MC001", "HE001", "JA004"]
    .map((id) => productos.find((producto) => producto.id === id))
    .filter(Boolean);

  return (
    <>
      <section className="inicio-oferta" aria-labelledby="titulo-oferta">
        <div className="inicio-oferta-texto">
          <span className="inicio-etiqueta">Compra y retira en tienda</span>
          <h2 id="titulo-oferta">Todo para tu próximo proyecto</h2>
          <p>
            Encuentra herramientas y materiales para tu obra. Revisa el stock
            disponible y reserva tus productos para retirarlos en el mesón.
          </p>
          <Link to="/reservar" className="boton-reserva boton-compra">
            Reservar materiales
          </Link>
        </div>
        <div className="inicio-oferta-productos">
          <figure>
            <img
              src="/assets/img/martillo.jpg"
              alt="Martillo de carpintero"
              loading="lazy"
              width="180"
              height="180"
            />
            <figcaption>Martillos</figcaption>
          </figure>
          <figure>
            <img
              src="/assets/img/alicate.jpg"
              alt="Alicate universal"
              loading="lazy"
              width="180"
              height="180"
            />
            <figcaption>Alicates</figcaption>
          </figure>
          <figure>
            <img
              src="/assets/img/hm003.jpg"
              alt="Destornillador plano"
              loading="lazy"
              width="180"
              height="180"
            />
            <figcaption>Destornilladores</figcaption>
          </figure>
        </div>
      </section>

      {/* SECCIÓN CATÁLOGO Y DISPONIBILIDAD */}
      <section className="catalogo">
        <h2>Disponibilidad de Materiales</h2>
        {error ? (
          <p className="mensaje error" role="alert">
            {error}{" "}
            <button
              className="enlace-boton"
              onClick={() => cargarProductos().catch(() => {})}
            >
              Reintentar
            </button>
          </p>
        ) : (
          !listo && <p role="status">Cargando productos…</p>
        )}
        <p>
          Consulta nuestro stock disponible antes de dirigirte a nuestra tienda
          física:
        </p>

        {/* LISTADO DINÁMICO DE PRODUCTOS */}
        <div className="productos-contenedor">
          {destacados.map((producto) => (
            <ProductCard key={producto.id} {...producto} />
          ))}
        </div>
        <div className="acceso-catalogo">
          <Link to="/productos" className="boton-reserva">
            Ver catálogo completo
          </Link>
        </div>
      </section>

      {/* SECCIÓN SOBRE NOSOTROS */}
      <section className="inicio-historia">
        <div>
          <span className="inicio-etiqueta">Somos de La Serena</span>
          <h2>22 años construyendo contigo</h2>
          <p>
            Un negocio familiar al servicio de los maestros y sus proyectos en
            la Región de Coquimbo.
          </p>
        </div>
        <Link to="/nosotros" className="boton-secundario">
          Conoce nuestra historia
        </Link>
      </section>
    </>
  );
};
