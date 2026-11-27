# Ferretería Los Maestros

Frontend en React y Vite. Mantiene el catálogo, carrito, reservas y compra simulada de la etapa anterior e integra las cuentas con la API Spring Boot.

## Ejecutar

Crear `.env.local` junto a `package.json`:

```env
VITE_API_URL=https://ferreteria-backend-wlil.onrender.com
```

```bash
npm install
npm run dev
npm run lint
npm test
npm run build
```

En Vercel se configura `VITE_API_URL` como variable de entorno y se vuelve a desplegar. La URL es pública; las claves de PostgreSQL y JWT pertenecen exclusivamente al backend.

## Cuentas

El registro y el login usan la API. El backend asigna rol USER, estado activo y $100.000 de cupo a los nuevos registros públicos. El registro público no recibe permisos de administrador ni un cupo elegido por el visitante.

Mi cuenta muestra el ingreso como opción principal y permite desplegar el registro. El JWT y los datos de sesión se guardan en localStorage si se marca Mantener sesión iniciada; de lo contrario, en sessionStorage. La sesión se comprueba contra el perfil de la API al entrar o volver a la pestaña. Al vencer el token o recibir un 401 autenticado se cierra la sesión.

El administrador gestiona desde Mi cuenta los clientes de la API: crear, consultar, editar nombre, apellido, correo, RUT, contraseña opcional, cupo y estado; y confirmar su eliminación. El backend conserva internamente las cuentas eliminadas mediante baja lógica. Las cuentas ADMIN no se gestionan desde este CRUD de clientes.

La recuperación local de contraseñas se retiró: no modifica contraseñas de Supabase. Para recuperar el acceso, el administrador puede asignar una nueva contraseña desde la edición del cliente.

## Alcance actual

Los clientes, RUT, cupos, estado y autenticación se guardan en el backend y su PostgreSQL. La lista de clientes de ejemplo y las claves locales ya no autentican usuarios.

El catálogo, las compras, reservas, abonos y movimientos conservan por ahora la simulación local. No constituyen una contabilidad compartida entre navegadores. El panel respeta el saldo simulado disponible en este navegador al reducir cupos y evita eliminar clientes con movimientos locales. El backend también impide reducir el cupo por debajo de su saldo registrado, pero las compras simuladas todavía no alimentan ese saldo. La sincronización de pedidos y deuda queda pendiente de la integración de compras.

## Comprobación

Las pruebas de React simulan las respuestas HTTP para comprobar el registro sin privilegios, persistencia de sesión, permisos, creación, edición y eliminación administrativa, errores al guardar y cierre por 401. No usan credenciales reales ni acceden a Supabase.

Para publicar este bloque, desplegar primero el backend con los nuevos campos y `/api/v1/usuarios/mi-cuenta`, y después el frontend. Los tokens anteriores al cambio de versión deben reemplazarse iniciando sesión nuevamente.
