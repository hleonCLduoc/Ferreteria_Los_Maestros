import { BlogCard } from '../components/BlogCard';

import { publicaciones } from '../data/publicaciones';



export const Blog = () => {

  return (

    <>

      <section className="catalogo">

        <h2>Blog y Consejos para Maestros</h2>

        <p>Guías técnicas, recomendaciones de uso de materiales y novedades para tus proyectos:</p>



        <div className="banner-reserva">

          <div className="texto-promo">

            <h2>¡Aprende a rendir al máximo tus materiales!</h2>

            <p>Revisa nuestros artículos técnicos para cuidar tus herramientas y evitar desperdicios en obra.</p>

          </div>

        </div>



        {/* Renderizado dinámico de tarjetas de blog */}

        <div className="productos-contenedor">

          {publicaciones.map((pub) => (

            <BlogCard key={pub.id} {...pub} />

          ))}

        </div>

      </section>



      <section className="blog-video panel-proceso" aria-labelledby="titulo-video-blog">

        <div>

          <span className="etiqueta-seccion">Consejos en video</span>

          <h2 id="titulo-video-blog">Cómo usar la pala y cuidar tu postura</h2>

        </div>

        <div className="ratio ratio-16x9">

          <iframe src="https://www.youtube-nocookie.com/embed/qtSMdss1csQ"

            title="Cómo usar una pala, una pica y una carreta sin salir lastimado"

            loading="lazy" referrerPolicy="strict-origin-when-cross-origin"

            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />

        </div>

        <p>Video de Deck Wars con Isra sobre el uso de pala, pica y carreta.</p>
        <a href="https://www.youtube.com/watch?v=qtSMdss1csQ" target="_blank" rel="noreferrer">Ver en YouTube</a>

      </section>



      <section className="banner-liquidacion">

        <span className="etiqueta-alerta">¡CONSEJO DE LA SEMANA!</span>

        <h2>¿Tienes dudas con un proyecto en La Serena?</h2>

        <p>Ven a nuestro local en mesón y conversamos directamente sobre los materiales que más te convienen.</p>

      </section>

    </>

  );

};

