import { useEffect, useRef, useState } from "react";
import { useAut } from "../context/auth";
import { consultarApi } from "../services/api";

export function MapaDespacho({ onCobertura, seleccionar = false }) {
  const { usuario } = useAut();
  const contenedor = useRef(null);
  const mapa = useRef(null);
  const marca = useRef(null);
  const leaflet = useRef(null);
  const [configuracion, setConfiguracion] = useState({
    latitud: -29.9056609,
    longitud: -71.2509856,
    radioKm: 10,
  });
  const [punto, setPunto] = useState(null);
  const [resultado, setResultado] = useState(null);
  const [consultando, setConsultando] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!usuario?.token) return;
    let vigente = true;
    consultarApi("/api/v1/despachos/configuracion", { token: usuario.token })
      .then((datos) => {
        if (vigente) {
          setConfiguracion(datos);
          setError("");
        }
      })
      .catch((e) => {
        if (vigente) setError(e.message);
      });
    return () => {
      vigente = false;
    };
  }, [usuario?.token]);
  useEffect(() => {
    let vigente = true;
    let instancia;
    import("leaflet").then((L) => {
      if (!vigente || !contenedor.current) return;
      leaflet.current = L;
      const centro = configuracion
        ? [configuracion.latitud, configuracion.longitud]
        : [-29.9056609, -71.2509856];
      instancia = L.map(contenedor.current, { scrollWheelZoom: false }).setView(
        centro,
        13,
      );
      mapa.current = instancia;
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(instancia);
      if (configuracion) {
        const cobertura = L.circle(centro, {
          radius: configuracion.radioKm * 1000,
          color: "#0f64e4",
          fillOpacity: 0.1,
        }).addTo(instancia);
        instancia.fitBounds(cobertura.getBounds(), { padding: [15, 15] });
        L.circleMarker(centro, { radius: 8, color: "#cc6811", fillOpacity: 1 })
          .addTo(instancia)
          .bindPopup("Ferretería Los Maestros");
      }
      if (seleccionar)
        instancia.on("click", (e) => {
          setPunto({ latitud: e.latlng.lat, longitud: e.latlng.lng });
          setResultado(null);
        });
    });
    return () => {
      vigente = false;
      instancia?.remove();
      mapa.current = null;
      marca.current = null;
    };
  }, [configuracion, seleccionar]);
  useEffect(() => {
    if (!punto || !mapa.current || !leaflet.current) return;
    if (marca.current) marca.current.remove();
    marca.current = leaflet.current
      .circleMarker([punto.latitud, punto.longitud], {
        radius: 8,
        color: "#2c3e50",
        fillOpacity: 1,
      })
      .addTo(mapa.current);
  }, [punto, configuracion]);
  useEffect(() => {
    onCobertura?.(null);
  }, [punto, onCobertura]);
  const comprobar = async () => {
    if (!punto || consultando) return;
    setConsultando(true);
    setError("");
    try {
      const datos = await consultarApi("/api/v1/despachos/cobertura", {
        metodo: "POST",
        token: usuario.token,
        datos: punto,
      });
      setResultado(datos);
      onCobertura?.({ ...punto, ...datos });
    } catch (e) {
      setError(e.message);
    } finally {
      setConsultando(false);
    }
  };
  return (
    <section
      className="mapa-despacho"
      aria-label="Mapa y cobertura de despacho"
    >
      <h3>
        {seleccionar ? "Ubicación de despacho" : "Encuéntranos en La Serena"}
      </h3>
      <div
        ref={contenedor}
        className="mapa-contenedor"
        aria-label="Mapa interactivo de La Serena"
      />
      <p>
        <a
          href="https://maps.app.goo.gl/JtyvQn9d5RLCk4ga6"
          target="_blank"
          rel="noreferrer"
        >
          Abrir ubicación en Google Maps
        </a>
      </p>
      {!usuario && (
        <p>
          <a href="/cuentas">Inicia sesión</a> para consultar la cobertura de
          despacho.
        </p>
      )}
      {error && (
        <p className="mensaje error" role="alert">
          {error}
        </p>
      )}
      {seleccionar && (
        <>
          <p>Selecciona tu obra en el mapa o ingresa sus coordenadas.</p>
          <div className="row g-3">
            <div className="col-sm-6">
              <label className="form-label" htmlFor="despacho-latitud">
                Latitud
              </label>
              <input
                className="form-control"
                id="despacho-latitud"
                type="number"
                min="-90"
                max="90"
                step="any"
                value={punto?.latitud ?? ""}
                onChange={(e) => {
                  setPunto({
                    latitud:
                      e.target.value === "" ? "" : Number(e.target.value),
                    longitud: punto?.longitud ?? "",
                  });
                  setResultado(null);
                }}
              />
            </div>
            <div className="col-sm-6">
              <label className="form-label" htmlFor="despacho-longitud">
                Longitud
              </label>
              <input
                className="form-control"
                id="despacho-longitud"
                type="number"
                min="-180"
                max="180"
                step="any"
                value={punto?.longitud ?? ""}
                onChange={(e) => {
                  setPunto({
                    longitud:
                      e.target.value === "" ? "" : Number(e.target.value),
                    latitud: punto?.latitud ?? "",
                  });
                  setResultado(null);
                }}
              />
            </div>
          </div>
          <button
            type="button"
            className="boton-secundario"
            disabled={
              !configuracion ||
              !punto ||
              !Number.isFinite(punto.latitud) ||
              !Number.isFinite(punto.longitud) ||
              consultando
            }
            onClick={comprobar}
          >
            {consultando ? "Consultando…" : "Comprobar cobertura"}
          </button>
          {resultado && (
            <p role="status" className="mensaje">
              {resultado.dentro
                ? "La ubicación está dentro de nuestra cobertura."
                : "La ubicación está fuera de nuestra cobertura. Puedes elegir retiro en tienda."}{" "}
              Distancia: {resultado.distanciaKm} km.
            </p>
          )}
        </>
      )}
    </section>
  );
}
