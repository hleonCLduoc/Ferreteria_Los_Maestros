import { useCallback, useEffect, useRef, useState } from 'react';
import { ContextoAut } from './auth';
import { leerJSON, guardarJSON } from '../services/almacenamiento';
import { consultarApi } from '../services/api';
import { rutValido } from '../services/validaciones';
import { CLAVE_COMPRAS, validarDatos, saldoCuenta } from '../services/compras';

const CLAVE_SESION = 'sesion_api_los_maestros_v1';

function vencimiento(token) {
  try {
    const parte = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const bytes = Uint8Array.from(atob(parte), (c) => c.charCodeAt(0));
    const exp = JSON.parse(new TextDecoder().decode(bytes)).exp;
    return Number.isFinite(exp) ? exp * 1000 : 0;
  } catch {
    return 0;
  }
}

function sesionInicial() {
  const sesion =
    leerJSON(CLAVE_SESION, null, sessionStorage) ||
    leerJSON(CLAVE_SESION, null);
  if (!sesion?.token || (vencimiento(sesion.token) <= Date.now() && !sesion.refreshToken)) return null;
  return sesion;
}

function perfil(datos, token = null, refreshToken = datos.refreshToken || null) {
  return {
    ...datos,
    id: String(datos.id),
    razonSocial: `${datos.nombre || ''} ${datos.apellido || ''}`.trim(),
    rut: datos.rut || '',
    token,
    refreshToken,
  };
}

function datosCliente(datos) {
  if (datos.rut && !rutValido(datos.rut))
    throw new Error('Revisa el RUT y su dígito verificador.');
  return {
    nombre: datos.nombre.trim(),
    apellido: datos.apellido.trim(),
    email: datos.email.trim().toLowerCase(),
    rut: datos.rut?.trim() || null,
    ...(datos.password ? { password: datos.password } : {}),
    lineaCredito: Number(datos.lineaCredito),
    activo: datos.activo,
    rol: datos.rol || "USER",
  };
}

export const ProveedorAut = ({ children }) => {
  const [usuario, setUsuario] = useState(sesionInicial);
  const actual = useRef(usuario);
  const renovando = useRef(null);
  const [clientes, setClientes] = useState([]);
  const [cargandoClientes, setCargandoClientes] = useState(false);
  const [errorClientes, setErrorClientes] = useState('');

  const cerrarSesion = useCallback(() => {
    const refreshToken = actual.current?.refreshToken;
    if (refreshToken) consultarApi('/api/v1/auth/cerrar-sesion', {
      metodo: 'POST', datos: { refreshToken },
    }).catch(() => {});
    localStorage.removeItem(CLAVE_SESION);
    sessionStorage.removeItem(CLAVE_SESION);
    actual.current = null;
    setUsuario(null);
    setClientes([]);
    setErrorClientes('');
    setCargandoClientes(false);
  }, []);

  const guardarSesion = useCallback((sesion, recordar) => {
    const persistir = recordar ?? !!localStorage.getItem(CLAVE_SESION);
    const destino = persistir ? localStorage : sessionStorage;
    const otro = persistir ? sessionStorage : localStorage;
    if (destino.getItem(CLAVE_SESION) !== JSON.stringify(sesion)) {
      guardarJSON(CLAVE_SESION, sesion, destino);
    }
    if (otro.getItem(CLAVE_SESION) !== null) otro.removeItem(CLAVE_SESION);
    actual.current = sesion;
    setUsuario(sesion);
  }, []);

  const llamar = useCallback(
    async (ruta, opciones = {}) => {
      const token = actual.current?.token;
      if (!token) throw new Error('Debes iniciar sesión.');
      try {
        return await consultarApi(ruta, { ...opciones, token });
      } catch (error) {
        if (error.status === 401 && actual.current?.token === token)
          cerrarSesion();
        throw error;
      }
    },
    [cerrarSesion],
  );

  const cargarClientes = useCallback(async () => {
    if (actual.current?.rol !== 'ADMIN')
      throw new Error('Acceso reservado al administrador.');
    const tokenSolicitud = actual.current.token;
    setCargandoClientes(true);
    setErrorClientes('');
    try {
      const lista = await llamar('/api/v1/usuarios');
      if (actual.current?.token !== tokenSolicitud) return [];
      const siguientes = lista
        .filter((c) => c.rol !== 'ADMIN')
        .map((c) => perfil(c));
      setClientes(siguientes);
      return siguientes;
    } catch (error) {
      if (actual.current?.token === tokenSolicitud)
        setErrorClientes(error.message);
      throw error;
    } finally {
      if (actual.current?.token === tokenSolicitud) setCargandoClientes(false);
    }
  }, [llamar]);

  useEffect(() => {
    if (!usuario?.token) return;
    let vigente = true;
    let refrescando = false;
    const refrescar = async () => {
      if (refrescando || !vigente) return;
      refrescando = true;
      try {
        if (usuario.refreshToken && vencimiento(usuario.token) - Date.now() < 60000) {
          if (!renovando.current || renovando.current.token !== usuario.refreshToken) {
            const promesa = consultarApi('/api/v1/auth/renovar', {
              metodo: 'POST', datos: { refreshToken: usuario.refreshToken },
            });
            renovando.current = { token: usuario.refreshToken, promesa };
          }
          const respuesta = await renovando.current.promesa;
          if (vigente && actual.current?.token === usuario.token)
            guardarSesion(perfil(respuesta.datos, respuesta.datos.token));
          return;
        }
        const datos = await llamar('/api/v1/usuarios/mi-cuenta');
        if (vigente) {
          guardarSesion(perfil(datos, usuario.token, usuario.refreshToken));
          if (datos.rol === 'ADMIN') await cargarClientes();
        }
      } catch (error) {
        if (vigente && actual.current?.token === usuario.token) {
          if (error.status === 401 || vencimiento(usuario.token) <= Date.now()) cerrarSesion();
          else setErrorClientes(error.message);
        }
        if (renovando.current?.token === usuario.refreshToken) renovando.current = null;
      } finally {
        refrescando = false;
      }
    };
    refrescar();
    const restante = vencimiento(usuario.token) - Date.now();
    const reloj = setTimeout(usuario.refreshToken ? refrescar : cerrarSesion,
      Math.max(1000, Math.min(restante - (usuario.refreshToken ? 59000 : 0), 2147483647)));
    const reintento = usuario.refreshToken ? setInterval(() => {
      if (vencimiento(usuario.token) - Date.now() < 60000) refrescar();
    }, 30000) : null;
    window.addEventListener('focus', refrescar);
    return () => {
      vigente = false;
      clearTimeout(reloj);
      if (reintento) clearInterval(reintento);
      window.removeEventListener('focus', refrescar);
    };
  }, [usuario?.token, usuario?.refreshToken, llamar, guardarSesion, cerrarSesion, cargarClientes]);

  useEffect(() => {
    const sincronizar = (evento) => {
      if (
        evento.key === CLAVE_SESION &&
        !sessionStorage.getItem(CLAVE_SESION)
      ) {
        const sesion = sesionInicial();
        actual.current = sesion;
        setUsuario(sesion);
      }
    };
    window.addEventListener('storage', sincronizar);
    return () => window.removeEventListener('storage', sincronizar);
  }, []);
//Metodo post enviar datos para el login en iniciar sesion al backend, pasan por api.js y arman el envio  /con POST 
  const iniciarSesion = async (email, password, recordar = true) => {
    const respuesta = await consultarApi('/api/v1/auth/iniciar-sesion', {
      metodo: 'POST',
      datos: { email: email.trim().toLowerCase(), password },
    });
    if (!respuesta.datos?.token)
      throw new Error('No se recibió el token de la sesión.');
    const sesion = perfil(respuesta.datos, respuesta.datos.token);
    guardarSesion(sesion, recordar);
    return sesion;
  };

  const registrarUsuario = async (nuevo) => { // se arma mediante POST el envio de los datos con la estructura requerida 
    if (!rutValido(nuevo.rut || ''))
      throw new Error('Revisa el RUT y su dígito verificador.');
    const partes = nuevo.razonSocial.trim().split(/\s+/);
    if (partes.length < 2) throw new Error('Ingresa tu nombre y apellido.');
    const respuesta = await consultarApi('/api/v1/auth/registrar', {
      metodo: 'POST',
      datos: {
        nombre: partes.shift(),
        apellido: partes.join(' '),
        rut: nuevo.rut,
        email: nuevo.email.trim().toLowerCase(),
        password: nuevo.password,
      },
    });
    return perfil(respuesta.datos);
  };

  const crearCliente = async (datos) => {
    const creado = await llamar('/api/v1/usuarios', {
      metodo: 'POST',
      datos: datosCliente(datos),
    });
    setClientes((lista) => [...lista, perfil(creado)]);
    return perfil(creado);
  };

  const actualizarCuenta = async (id, cambios) => {
    const cliente = clientes.find((c) => c.id === String(id));
    if (!cliente) throw new Error('Cliente no encontrado.');
    const datos = datosCliente({ ...cliente, ...cambios });
    const saldoLocal = saldoCuenta(
      validarDatos(leerJSON(CLAVE_COMPRAS, null)),
      String(id),
    );
    if (
      datos.lineaCredito < Math.max(saldoLocal, cliente.saldoUtilizado || 0)
    ) {
      throw new Error(
        'El cupo no puede ser menor al saldo utilizado por el cliente.',
      );
    }
    const actualizado = perfil(
      await llamar(`/api/v1/usuarios/${id}`, { metodo: 'PUT', datos }),
    );
    setClientes((lista) =>
      lista.map((c) => (c.id === actualizado.id ? actualizado : c)),
    );
    return actualizado;
  };

  const eliminarCliente = async (id) => {
    const datos = validarDatos(leerJSON(CLAVE_COMPRAS, null));
    if (
      [...datos.pedidos, ...datos.reservas, ...datos.abonos].some(
        (m) => m.clienteId === String(id),
      )
    ) {
      throw new Error(
        'El cliente tiene movimientos. Desactiva su cuenta para conservar el historial.',
      );
    }
    await llamar(`/api/v1/usuarios/${id}`, { metodo: 'DELETE' });
    setClientes((lista) => lista.filter((c) => c.id !== String(id)));
  };

  return (
    <ContextoAut.Provider
      value={{
        usuario,
        iniciarSesion,
        registrarUsuario,
        cerrarSesion,
        clientes,
        cargandoClientes,
        errorClientes,
        cargarClientes,
        crearCliente,
        actualizarCuenta,
        eliminarCliente,
      }}
    >
      {children}
    </ContextoAut.Provider>
  );
};
export { useAut } from './auth';
