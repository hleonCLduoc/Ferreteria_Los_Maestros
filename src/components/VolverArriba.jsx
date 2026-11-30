import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export function VolverArriba() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const destino = hash ? document.getElementById(hash.slice(1)) : null;
    if (destino) destino.scrollIntoView?.();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}
