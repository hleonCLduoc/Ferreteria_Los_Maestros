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

El catálogo se consulta desde la API, con precios numéricos adaptados a moneda en React. ADMIN puede crear, editar y eliminar productos y cargar el catálogo inicial de 85 artículos sin sobrescribir códigos existentes.

Nosotros incluye el formulario de contacto público; ADMIN consulta sus mensajes desde Mi cuenta.

Las compras, reservas, abonos y movimientos conservan por ahora la simulación local. No constituyen una contabilidad compartida entre navegadores. El panel respeta el saldo simulado disponible en este navegador al reducir cupos y evita eliminar clientes con movimientos locales. El backend también impide reducir el cupo por debajo de su saldo registrado, pero las compras simuladas todavía no alimentan ese saldo. La sincronización de pedidos y deuda queda pendiente de la integración de compras.

## Comprobación

Las 47 pruebas de React incluyen catálogo público desde API, CRUD administrativo de productos y envío/consulta de contacto, además de el registro sin privilegios, persistencia de sesión, permisos, creación, edición y eliminación administrativa, errores al guardar y cierre por 401. No usan credenciales reales ni acceden a Supabase.

Para publicar este bloque, desplegar primero el backend con catálogo público, validación de productos y `/api/v1/productos/importar`, y después el frontend. La variable VITE_API_URL de Vercel debe apuntar al backend publicado. Los tokens anteriores al cambio de versión deben reemplazarse iniciando sesión nuevamente.

## Fotos de productos

En Mi cuenta → Productos, ADMIN puede seleccionar JPG, PNG o WebP de hasta 3 MB. La imagen se envía al backend como FormData con JWT. Al guardar el producto se persiste la URL devuelta. El bucket y la clave privada de Supabase se configuran en Java/Render, nunca en Vercel. La configuración inicial y la prueba real de Storage siguen pendientes.
