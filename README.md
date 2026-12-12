# Ferretería Los Maestros

Tienda React y Vite, como continuidad de HTML, CSS y JavaScript y la integración Spring Boot de EVA3.

## Ejecutar

Crear `.env.local` junto a package.json con:

```env
VITE_API_URL=https://ferreteria-backend-wlil.onrender.com
```

Para Java local usar http://localhost:8081.

```powershell
npm ci
npm run dev
```

## Funciones

- Catálogo desde Java, carrito, blog con video y contacto en Nosotros.
- Registro público USER con cupo inicial de $100.000 y sesión con JWT y renovación automática.
- ADMIN gestiona cuentas, roles, cupos, productos, pedidos y mensajes.
- VENDEDOR dispone de inventario y pedidos; Java también comprueba los permisos.
- Pedidos, deuda y abonos guardados en PostgreSQL. Pagos académicos simulados, sin cobros bancarios.
- Java descuenta stock una sola vez; React actualiza el catálogo y evita restar de nuevo lo aplicado.
- Mapa Leaflet con local y radio de 10 km. Java comprueba nuevamente el despacho al confirmar.
- Bootstrap en los formularios, junto a los estilos propios.

Las reservas anteriores siguen siendo locales. No se presentan como reservas compartidas. La contraseña no se recupera localmente: ADMIN puede cambiarla en la edición de la cuenta.

La sesión se guarda en localStorage con Mantener sesión iniciada, o en sessionStorage sin esa opción. Al cerrar, React borra su copia y Java revoca la renovación.

## Comprobar

```powershell
npm run lint
npm test
npm run coverage -- --maxWorkers=1
npm run build
```

Las pruebas no utilizan credenciales reales ni Supabase. La cobertura mide src y excluye los auxiliares de src/tests.

## Publicar

Vercel conserva VITE_API_URL con la dirección del backend principal. Publicar primero el backend existente en Render y después subir React para que Vercel compile la misma versión.

Las claves de PostgreSQL, JWT y Supabase Storage pertenecen a Java/Render. No incluirlas en variables VITE_.
