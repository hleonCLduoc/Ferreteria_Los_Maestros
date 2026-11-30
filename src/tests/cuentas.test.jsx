import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import App from '../App';
import { consultarApi } from '../services/api';
import { crearApiPrueba, guardarSesionPrueba, tokenPrueba } from './apiMock';

vi.mock('../services/api', () => ({ consultarApi: vi.fn() }));
let estado;
beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  vi.clearAllMocks();
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  estado = crearApiPrueba(consultarApi);
  window.history.replaceState({}, '', '/cuentas');
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('conserva el menú público y alterna ingreso y registro', () => {
  render(<App />);
  expect(
    within(screen.getByRole('navigation', { name: 'Navegación principal' }))
      .getAllByRole('link')
      .map((a) => a.textContent),
  ).toEqual(['Inicio', 'Catálogo', 'Blog', 'Nosotros', 'Mi cuenta']);
  expect(
    screen.queryByRole('heading', { name: 'Registrar cuenta' }),
  ).toBeNull();
  fireEvent.click(
    screen.getByRole('button', { name: 'Crear cuenta', exact: true }),
  );
  expect(
    screen.getByRole('heading', { name: 'Registrar cuenta' }),
  ).toBeTruthy();
  expect(screen.queryByRole('heading', { name: 'Iniciar sesión' })).toBeNull();
  fireEvent.click(
    screen.getByRole('button', { name: 'Iniciar sesión', exact: true }),
  );
  expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeTruthy();
});

it('registra por API sin enviar cupo ni rol y mantiene la sesión al recargar', async () => {
  let vista = render(<App />);
  fireEvent.click(
    screen.getByRole('button', { name: 'Crear cuenta', exact: true }),
  );
  const panel = within(
    screen.getByRole('region', { name: 'Registrar una cuenta' }),
  );
  for (const [label, value] of [
    ['Razón social / Nombre completo', 'Ana Soto'],
    ['RUT', '12345678-5'],
    ['Correo electrónico', 'ana@example.com'],
    ['Contraseña', 'Prueba1234'],
    ['Confirmar contraseña', 'Prueba1234'],
  ]) {
    fireEvent.change(panel.getByLabelText(label, { exact: true }), {
      target: { value },
    });
  }
  fireEvent.click(panel.getByRole('button', { name: 'Crear mi cuenta' }));
  await waitFor(() =>
    expect(screen.getByRole('status').textContent).toMatch(
      /cuenta ya está creada/,
    ),
  );
  const registro = consultarApi.mock.calls.find(([ruta]) =>
    ruta.endsWith('/registrar'),
  )[1].datos;
  expect(registro).toEqual({
    nombre: 'Ana',
    apellido: 'Soto',
    rut: '12345678-5',
    email: 'ana@example.com',
    password: 'Prueba1234',
  });
  expect(localStorage.getItem('clientes_los_maestros_v1')).toBeNull();
  fireEvent.change(screen.getByLabelText('Contraseña:', { exact: true }), {
    target: { value: 'Prueba1234' },
  });
  fireEvent.click(
    screen.getByRole('button', { name: 'Ingresar', exact: true }),
  );
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Cerrar sesión' })).toBeTruthy(),
  );
  const sesion = JSON.parse(localStorage.getItem('sesion_api_los_maestros_v1'));
  expect(sesion.lineaCredito).toBe(100000);
  expect(sesion.password).toBeUndefined();
  expect(sesion.token).toBeTruthy();
  vista.unmount();
  vista = render(<App />);
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Cerrar sesión' })).toBeTruthy(),
  );
  fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }));
  expect(localStorage.getItem('sesion_api_los_maestros_v1')).toBeNull();
  vista.unmount();
});

it('ADMIN crea, edita cupo y estado, y elimina clientes por API', async () => {
  guardarSesionPrueba(estado.usuarios[0]);
  render(<App />);
  await screen.findByText('Juan Pérez');
  fireEvent.click(
    screen.getByRole('button', { name: 'Crear cliente', exact: true }),
  );
  const form = within(
    screen.getByRole('heading', { name: 'Crear cliente' }).closest('form'),
  );
  for (const [label, value] of [
    ['Nombre', 'Ana'],
    ['Apellido', 'Soto'],
    ['Correo electrónico', 'ana@example.com'],
    ['RUT', '12345678-5'],
    ['Contraseña', 'Prueba1234'],
    ['Cupo de crédito (CLP)', '250000'],
  ]) {
    fireEvent.change(form.getByLabelText(label, { exact: true }), {
      target: { value },
    });
  }
  fireEvent.click(form.getByRole('button', { name: 'Crear cliente' }));
  await screen.findByText('Cliente creado.');
  fireEvent.click(
    screen.getByRole('button', { name: 'Gestionar cuenta de Ana Soto' }),
  );
  fireEvent.change(screen.getByLabelText('Cupo de crédito (CLP)'), {
    target: { value: '300000' },
  });
  fireEvent.click(screen.getByLabelText('Cuenta activa'));
  fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
  await screen.findByText('Cuenta actualizada.');
  expect(
    estado.usuarios.find((c) => c.email === 'ana@example.com').lineaCredito,
  ).toBe(300000);
  expect(
    estado.usuarios.find((c) => c.email === 'ana@example.com').activo,
  ).toBe(false);
  fireEvent.click(
    screen.getByRole('button', { name: 'Eliminar cliente Ana Soto' }),
  );
  fireEvent.click(
    screen.getByRole('button', { name: 'Confirmar eliminación' }),
  );
  await screen.findByText('Cliente eliminado.');
  expect(screen.queryByText('Ana Soto')).toBeNull();
  expect(
    consultarApi.mock.calls
      .filter(([ruta]) => ruta === '/api/v1/usuarios')
      .every(([, opciones]) => opciones.token),
  ).toBe(true);
});

it('un error al guardar no muestra un éxito ni cambia el cupo', async () => {
  guardarSesionPrueba(estado.usuarios[0]);
  estado.falloEdicion = true;
  render(<App />);
  await screen.findByText('Juan Pérez');
  fireEvent.click(
    screen.getByRole('button', { name: 'Gestionar cuenta de Juan Pérez' }),
  );
  fireEvent.change(screen.getByLabelText('Cupo de crédito (CLP)'), {
    target: { value: '300000' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
  await waitFor(() =>
    expect(screen.getByRole('alert').textContent).toMatch(/No se pudo guardar/),
  );
  expect(screen.queryByText('Cuenta actualizada.')).toBeNull();
  expect(estado.usuarios[1].lineaCredito).toBe(100000);
});

it('un USER no puede abrir el panel de administración', async () => {
  guardarSesionPrueba(estado.usuarios[1]);
  window.history.replaceState({}, '', '/admin');
  render(<App />);
  expect(
    screen.getByRole('heading', { name: 'Acceso restringido' }),
  ).toBeTruthy();
  await waitFor(() => expect(consultarApi).toHaveBeenCalled());
  expect(
    consultarApi.mock.calls.some(([ruta]) => ruta === '/api/v1/usuarios'),
  ).toBe(false);
});

it('una respuesta 401 del perfil cierra la sesión persistida', async () => {
  guardarSesionPrueba(estado.usuarios[1], true);
  estado.sesionRechazada = true;
  render(<App />);
  await screen.findByRole('heading', { name: 'Iniciar sesión' });
  expect(localStorage.getItem('sesion_api_los_maestros_v1')).toBeNull();
});

it('descarta una sesión vencida antes de entrar', () => {
  guardarSesionPrueba(estado.usuarios[1]);
  const sesion = JSON.parse(
    sessionStorage.getItem('sesion_api_los_maestros_v1'),
  );
  sesion.token = tokenPrueba(sesion.email, 1);
  sessionStorage.setItem('sesion_api_los_maestros_v1', JSON.stringify(sesion));
  render(<App />);
  expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeTruthy();
  expect(
    consultarApi.mock.calls.some(([ruta]) => ruta.includes('/usuarios')),
  ).toBe(false);
});

it('no reescribe una sesión sin cambios al volver a la pestaña', async () => {
  guardarSesionPrueba(estado.usuarios[0], true);
  render(<App />);
  await screen.findByText('Juan Pérez');
  await waitFor(() => expect(screen.queryByText('Cargando clientes…')).toBeNull());
  const escribir = vi.spyOn(Storage.prototype, 'setItem');
  const borrar = vi.spyOn(Storage.prototype, 'removeItem');
  consultarApi.mockClear();
  fireEvent.focus(window);
  await waitFor(() => expect(consultarApi.mock.calls.some(([ruta]) => ruta === '/api/v1/usuarios')).toBe(true));
  await waitFor(() => expect(screen.queryByText('Cargando clientes…')).toBeNull());
  expect(escribir.mock.calls.filter(([clave]) => clave === 'sesion_api_los_maestros_v1')).toHaveLength(0);
  expect(borrar.mock.calls.filter(([clave]) => clave === 'sesion_api_los_maestros_v1')).toHaveLength(0);
});

it('mantiene visible la cuenta del cliente al refrescar su sesión sin cambios', async () => {
  guardarSesionPrueba(estado.usuarios[1], true);
  render(<App />);
  await screen.findAllByText('Juan Pérez', { exact: false });
  await waitFor(() => expect(consultarApi.mock.calls.some(([ruta]) => ruta === '/api/v1/usuarios/mi-cuenta')).toBe(true));
  const escribir = vi.spyOn(Storage.prototype, 'setItem');
  const borrar = vi.spyOn(Storage.prototype, 'removeItem');
  consultarApi.mockClear();
  fireEvent.focus(window);
  await waitFor(() => expect(consultarApi.mock.calls.some(([ruta]) => ruta === '/api/v1/usuarios/mi-cuenta')).toBe(true));
  expect(screen.queryByRole('heading', { name: 'Iniciar sesión' })).toBeNull();
  expect(escribir.mock.calls.filter(([clave]) => clave === 'sesion_api_los_maestros_v1')).toHaveLength(0);
  expect(borrar.mock.calls.filter(([clave]) => clave === 'sesion_api_los_maestros_v1')).toHaveLength(0);
});
