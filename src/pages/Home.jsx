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

        {/* BANNER PROMOCIONAL */}
        <div className="banner-reserva">
          <div className="texto-promo">
            <h2>¡Herramientas profesionales para tus proyectos!</h2>
            <p>
              Asegura tus materiales reservando online y retira sin hacer filas
              en el mesón.
            </p>
          </div>
          <Link to="/reservar">
            <img
              src="/assets/img/reservar.gif"
              alt="reservar-ahora"
              className="boton-reservar"
            />
          </Link>
        </div>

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

      {/* BANNER DE LIQUIDACIÓN */}
      <section className="inicio-oferta" aria-labelledby="titulo-oferta">
        <div className="inicio-oferta-texto">
          <span className="inicio-etiqueta">Ofertas en tienda</span>
          <h2 id="titulo-oferta">Herramientas para tu próximo proyecto</h2>
          <p>
            Alicates, destornilladores y herramientas manuales para equipar tu
            trabajo. Consulta las promociones disponibles con retiro en local,
            hasta agotar stock.
          </p>
          <Link to="/productos" className="boton-reserva boton-compra">
            Explorar herramientas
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
