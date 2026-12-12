import { useAut } from '../context/auth';
import { AccesoCuenta } from './AccesoCuenta';
import { Cuentas } from './Cuentas';
import { VendedorHome } from './VendedorHome';
import { AdminHome } from './AdminHome';
export function MiCuenta() {
  const { usuario } = useAut();
  return !usuario ? (
    <AccesoCuenta />
  ) : usuario.rol === 'VENDEDOR' ? (
    <VendedorHome />
  ) : usuario.rol === 'ADMIN' ? (
    <AdminHome />
  ) : (
    <Cuentas />
  );
}
