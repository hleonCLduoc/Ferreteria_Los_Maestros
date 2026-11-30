import { Link } from 'react-router-dom';
export const Footer = () => {
  return (
    <footer>
      <div className="footer-contenedor">
        <div className="footer-columna">
          <h3>Ferretería Los Maestros</h3>
          <p>22 años apoyando a los constructores de la Región de Coquimbo.</p>
        </div>
        <div className="footer-columna">
          <h3>Contacto y Dirección</h3>
          <Link to="/nosotros#contacto">Escríbenos</Link>
          <p>📍 Av. Francisco de Aguirre #450, La Serena</p>
          <p>📞 +56 51 223 4455</p>
        </div>
        <div className="footer-columna">
          <h3>Horario de Atención</h3>
          <p>Lunes a Viernes: 8:00 a 18:30 hrs</p>
          <p>Sábado: 9:00 a 14:00 hrs</p>
        </div>
      </div>
      <div className="footer-derechos">
        <p>Desarrollado por AFarmer & HLeon &copy; 2026</p>
      </div>
    </footer>
  );
};
