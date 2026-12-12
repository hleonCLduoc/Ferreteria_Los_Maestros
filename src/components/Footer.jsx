import { Link } from "react-router-dom";

const Icono = ({ children }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

export const Footer = () => {
  return (
    <footer className="pie-sitio">
      <div className="footer-invitacion">
        <div>
          <span className="footer-etiqueta">A tu lado en cada proyecto</span>
          <h2>¿Qué vas a construir hoy?</h2>
        </div>
        <Link to="/nosotros#contacto" className="footer-contactar">
          Conversemos
          <Icono>
            <path d="M5 12h14M13 6l6 6-6 6" />
          </Icono>
        </Link>
      </div>
      <div className="footer-contenedor">
        <div className="footer-marca">
          <Link
            to="/"
            className="footer-identidad"
            aria-label="Ferretería Los Maestros: inicio"
          >
            <img src="/assets/img/logo.png" alt="" width="68" height="76" />
            <span>
              Ferretería
              <br />
              <strong>Los Maestros</strong>
            </span>
          </Link>
          <p>
            22 años apoyando a los maestros, contratistas y familias de la
            Región de Coquimbo.
          </p>
          <span className="footer-origen">
            Desde La Serena, para tus proyectos.
          </span>
          <div className="footer-redes" aria-label="Redes sociales">
            <span
              className="footer-social"
              role="img"
              aria-label="Instagram"
              title="Instagram"
            >
              <Icono>
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle
                  cx="17.5"
                  cy="6.5"
                  r=".8"
                  fill="currentColor"
                  stroke="none"
                />
              </Icono>
            </span>
            <span
              className="footer-social"
              role="img"
              aria-label="Facebook"
              title="Facebook"
            >
              <Icono>
                <path d="M14 21v-8h3l.5-4H14V7c0-1.3.5-2 2-2h2V1.5A22 22 0 0 0 15 1c-3 0-5 1.9-5 5.4V9H7v4h3v8" />
              </Icono>
            </span>
            <span
              className="footer-social"
              role="img"
              aria-label="WhatsApp"
              title="WhatsApp"
            >
              <Icono>
                <path d="M20.5 11.6a8.5 8.5 0 0 1-12.4 7.6L3 21l1.8-5a8.5 8.5 0 1 1 15.7-4.4Z" />
                <path d="m8.2 7.5 1.5 2-1 1.2a8 8 0 0 0 4.6 4.1l1-1.2 2.2 1.2c-.4 1.4-1.4 2-2.8 1.5-4-1.3-7-4.4-7.3-6.8-.1-1 .5-1.8 1.8-2Z" />
              </Icono>
            </span>
            <a
              className="footer-social footer-social-enlace"
              href="https://github.com/hleonCLduoc/Ferreteria_Los_Maestros"
              target="_blank"
              rel="noreferrer"
              aria-label="Ver el proyecto en GitHub"
              title="GitHub del proyecto"
            >
              <Icono>
                <path d="M9 19c-4.5 1.3-4.5-2.3-6.3-2.8M15 22v-3.5c0-1 .1-1.7-.5-2.3 3.2-.4 6.5-1.5 6.5-7a5.4 5.4 0 0 0-1.5-3.8c.1-.4.6-1.9-.2-3.8 0 0-1.3-.4-4.1 1.5a14 14 0 0 0-7.4 0C5 .2 3.7.6 3.7.6c-.8 1.9-.3 3.4-.2 3.8A5.4 5.4 0 0 0 2 8.2c0 5.5 3.3 6.6 6.5 7-.5.5-.7 1.2-.5 2.3V22" />
              </Icono>
            </a>
          </div>
        </div>
        <div className="footer-bloque">
          <h3>Explora la tienda</h3>
          <ul className="footer-enlaces">
            <li>
              <Link to="/productos">Catálogo de productos</Link>
            </li>
            <li>
              <Link to="/blog">Blog y consejos</Link>
            </li>
            <li>
              <Link to="/nosotros">Nuestra historia</Link>
            </li>
            <li>
              <Link to="/cuentas">Mi cuenta</Link>
            </li>
          </ul>
        </div>
        <div className="footer-bloque">
          <h3>Encuéntranos</h3>
          <ul className="footer-contacto">
            <li>
              <Icono>
                <path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="2.5" />
              </Icono>
              <a
                href="https://maps.app.goo.gl/JtyvQn9d5RLCk4ga6"
                target="_blank"
                rel="noreferrer"
              >
                Av. Francisco de Aguirre #450<span>La Serena, Coquimbo</span>
              </a>
            </li>
            <li>
              <Icono>
                <path d="m7 3 3 5-2 2a16 16 0 0 0 6 6l2-2 5 3c-1 5-4 4-7 2C9 16 5 12 3 7 2 4 4 2 7 3Z" />
              </Icono>
              <a href="tel:+56512234455">+56 51 223 4455</a>
            </li>
            <li>
              <Icono>
                <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H3l2.3-4A8.5 8.5 0 1 1 21 11.5Z" />
                <path d="M8 10h8M8 14h5" />
              </Icono>
              <Link to="/nosotros#contacto">Escríbenos</Link>
            </li>
          </ul>
        </div>
        <div className="footer-bloque">
          <h3>Te esperamos</h3>
          <dl className="footer-horarios">
            <div>
              <dt>Lunes a viernes</dt>
              <dd>8:00 a 18:30 hrs</dd>
            </div>
            <div>
              <dt>Sábado</dt>
              <dd>9:00 a 14:00 hrs</dd>
            </div>
          </dl>
        </div>
      </div>
      <div className="footer-derechos">
        <p>&copy; 2026 Ferretería Los Maestros</p>
        <p>
          Desarrollado por <strong>AFarmer &amp; HLeon</strong>
        </p>
      </div>
    </footer>
  );
};
