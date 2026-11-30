import { createContext, useContext } from 'react';
import { useCompras } from './compras';
export const ContextoProductos = createContext({ productos: [] });
export const useProductos = () => {
  const contexto = useContext(ContextoProductos);
  const compras = useCompras();
  if (!compras) return contexto;
  return {
    ...contexto,
    productos: contexto.productos.map((p) => {
      const stock = compras.disponible(p.id);
      return { ...p, stock, disponible: p.disponible && stock > 0 };
    }),
  };
};
