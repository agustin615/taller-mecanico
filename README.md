# Taller Ramírez

Sistema de órdenes de trabajo para un taller mecánico. **Demo pública:** <https://taller-mecanico-rust.vercel.app> · **Usuario:** `demo` · **Clave:** `demo123`

Un solo flujo, bien resuelto: registrar la entrada de un vehículo, seguir su reparación y cerrar la orden. Pensado como proyecto de portfolio, construido por etapas.

**Stack:** Next.js 16 · TypeScript · Tailwind CSS · Prisma 7 · PostgreSQL (Neon) · Vercel

## Qué hace

- Listado de órdenes con resumen (abiertas, en reparación, listas, facturado), filtros por estado y búsqueda por patente o cliente, todo por URL.
- Alta y edición con un formulario compartido, validación centralizada y errores mostrados dentro del formulario.
- Avance de estado en un clic desde la tabla: `En espera → En reparación → Listo → Entregado`.
- Aviso al cliente por WhatsApp (`wa.me`) cuando la orden queda *Listo*, con el mensaje ya redactado.
- Comprobante imprimible de cada orden (con CSS `@media print`, sin librerías de PDF).
- Borrado con confirmación.
- Login mínimo de demo para que un visitante no destruya los datos de ejemplo.

## Cómo correrlo

```bash
npm install

cp .env.example .env      # en Windows: copy .env.example .env
                          # y completar DATABASE_URL y DIRECT_URL

npx prisma migrate dev    # crea las tablas
npx prisma db seed        # carga las órdenes de ejemplo
npm run dev
```

Abrir <http://localhost:3000>.

## Estructura

| Archivo | Qué hace |
|---|---|
| `app/page.tsx` | Listado de órdenes, resumen y filtros |
| `app/ordenes/nueva/page.tsx` | Página de nueva orden |
| `app/ordenes/[id]/page.tsx` | Página de edición y borrado |
| `app/ordenes/[id]/imprimir/page.tsx` | Comprobante imprimible de una orden |
| `app/not-found.tsx` | Pantalla 404 |
| `app/actions.ts` | Server actions: crear, actualizar, eliminar, cambiar estado, entrar y salir |
| `app/login/page.tsx` | Pantalla de entrada a la demo |
| `proxy.ts` | Redirige a `/login` si no hay sesión |
| `components/form-orden.tsx` | Formulario compartido por alta y edición |
| `components/boton-eliminar.tsx` | Botón de borrar con confirmación |
| `components/boton-imprimir.tsx` | Botón que llama a `window.print()` |
| `components/enlace-whatsapp.tsx` | Link de aviso cuando la orden está lista |
| `lib/auth.ts` | Credenciales de la demo y nombre de la cookie |
| `lib/validacion.ts` | Validación pura de formularios (sin Next ni base de datos) |
| `lib/busqueda.ts` | Normalización y coincidencia de la búsqueda |
| `lib/prisma.ts` | Conexión única a la base de datos |
| `lib/ordenes-db.ts` | Lectura de una orden por id (compartida por edición e impresión) |
| `lib/ordenes.ts` | Tipos (`Orden`, `Estado`) y datos de ejemplo |
| `lib/formato.ts` | Formateo de montos y fechas |
| `lib/whatsapp.ts` | Mensaje y link `wa.me` para avisar al cliente |
| `prisma/schema.prisma` | Modelo de datos |
| `prisma/seed.ts` | Carga inicial de datos |
| `prisma7.config.ts` | Configuración del CLI de Prisma |
| `tests/` | Tests unitarios de validación, estados y login |

## Base de datos

PostgreSQL. En desarrollo y en producción se usa la misma base administrada (Neon), porque Vercel no conserva archivos entre requests.

El proyecto usa **dos conexiones**:

| Variable | Para qué | Diferencia |
|---|---|---|
| `DATABASE_URL` | La app en tiempo de ejecución | Host con `-pooler` (aguanta más conexiones) |
| `DIRECT_URL` | Solo migraciones | Host directo, sin `-pooler` |

Para ver y editar los datos con una interfaz gráfica:

```bash
npm run db:studio
```

Abre en <http://localhost:5555>.

Cuando cambies `prisma/schema.prisma`:

```bash
npm run db:migrate
```

## Cómo funciona el guardado

1. El formulario envía los datos a una **server action** (`app/actions.ts`).
2. La acción valida los datos y los guarda con Prisma.
3. Si la validación falla, devuelve `{ error }` y `useActionState` lo muestra dentro del formulario, sin perder lo que el usuario escribió.
4. Si todo está bien, `revalidatePath("/")` refresca el listado y `redirect("/")` vuelve a la tabla.

No hay llamadas a una API: el formulario habla directo con el servidor.

Las acciones de alta y edición usan la misma validación (`leerDatos` en `lib/validacion.ts`), así las reglas viven en un solo lugar:

| Acción | Cuándo se usa |
|---|---|
| `crearOrden` | Alta en `/ordenes/nueva` |
| `actualizarOrden` | Edición en `/ordenes/[id]` |
| `eliminarOrden` | Borrado desde `/ordenes/[id]` |
| `cambiarEstado` | Botón de avance en el listado |

Hay **tres componentes de cliente**, cada uno por una razón concreta: `components/form-orden.tsx` (`useActionState` para el error y el estado "Guardando..."), `components/boton-eliminar.tsx` (`window.confirm`) y `components/boton-imprimir.tsx` (`window.print()`). Todo lo demás se renderiza en el servidor.

## Cambio rápido de estado

Desde el listado, cada orden tiene un botón que la hace avanzar un paso (`En espera → En reparación → Listo → Entregado`) mediante la server action `cambiarEstado`. No hace falta entrar a editar ni hay JavaScript de cliente: el botón envía `id` y el estado siguiente, y la acción consulta el estado actual y comprueba que el salto sea exactamente el siguiente antes de actualizar. `Editar` sigue sirviendo para elegir cualquier estado directamente.

El flujo vive en `lib/ordenes.ts` (`SIGUIENTE_ESTADO`) y tiene tests propios en `tests/ordenes.test.ts`.

Cuando la orden llega a **Listo** aparece un link **WhatsApp** en el listado y en la página de edición. Usa `https://wa.me/?text=...` con el mensaje armado en `lib/whatsapp.ts` (cliente, patente, vehículo y monto): abre WhatsApp para elegir el contacto, sin guardar teléfonos ni usar la API oficial.

## Comprobante imprimible

Desde la página de edición se abre `/ordenes/[id]/imprimir`: una vista limpia con los datos de la orden y el total, pensada para imprimir o guardar como PDF. El botón **Imprimir comprobante** llama a `window.print()` y los controles se ocultan con `print:hidden`; `app/globals.css` define el margen de la hoja. Sin librerías de PDF ni generación de archivos en el servidor.

La lectura de la orden por id está compartida en `lib/ordenes-db.ts`, para que edición e impresión validen el id y el estado de la misma manera.

## Login de la demo

La app está publicada, así que tiene una puerta simple para que un visitante no borre los datos de ejemplo al abrir el link:

- **Usuario:** `demo`
- **Clave:** `demo123`

Las credenciales están a la vista en `/login` a propósito. Al entrar, `entrar` guarda una cookie `httpOnly` y `proxy.ts` deja pasar los requests mientras la cookie exista; `salir` la elimina. Las acciones de escritura también revisan la cookie antes de tocar la base.

**Aclaración honesta:** esto **no es autenticación de producción**. No hay usuarios en la base, ni hash de contraseñas, ni expiración de sesión del lado del servidor. Es una compuerta para una demo pública, no un sistema de cuentas real. Si este proyecto se convirtiera en un producto real, el siguiente paso sería reemplazarla por un proveedor de identidad (por ejemplo Auth.js) y guardar usuarios con contraseñas hasheadas.

## Tests

```bash
npm test
```

Usa el runner incluido en Node (`node --test` vía `tsx`), sin dependencias nuevas ni base de datos. Cubre las reglas de validación de órdenes (`lib/validacion.ts`), los estados y transiciones (`lib/ordenes.ts`), la búsqueda (`lib/busqueda.ts`), el mensaje y link de WhatsApp (`lib/whatsapp.ts`), y las credenciales y redirecciones seguras (`lib/auth.ts`).

## Deploy

Publicada en Vercel (<https://taller-mecanico-rust.vercel.app>), conectada al repositorio y a la misma base de Neon. Cada push a `main` dispara un deploy automático.

`npm run build` ejecuta `prisma generate && next build`: Vercel no tiene el cliente de Prisma generado (no se versiona), así que hay que generarlo durante el build.

## Decisiones y alcance

- **Server actions en vez de una API REST:** el formulario habla directo con el servidor; menos código, y JavaScript de cliente solo donde aporta UX (el mensaje de error y el `confirm` de borrado).
- **Una sola base (Neon) para local y producción:** Vercel no conserva archivos entre requests, así que SQLite servía para aprender pero no para publicar.
- **Filtros y búsqueda en la URL:** `?estado=...` y `?q=...` son compartibles, combinables y no necesitan JavaScript de cliente; la normalización (tildes y mayúsculas) vive en `lib/busqueda.ts`.
- **Fuera del MVP a propósito:** facturación electrónica (SII), multi-sucursal, control de costos de inventario e integración con la API de WhatsApp (para avisar al cliente alcanza con un link `wa.me`, sin credenciales ni aprobación de Meta). Mantener un solo flujo permite que el proyecto sea legible y terminable.

## Historial

| Versión | Tecnología |
|---|---|
| v1 | HTML, CSS y JavaScript puro (con `localStorage`) |
| v2 | Next.js 16 + TypeScript + Tailwind |
| v3 | Base de datos SQLite con Prisma |
| v4 | Editar y eliminar órdenes (CRUD completo) |
| v5 | PostgreSQL en Neon (misma base en local y en producción) |
| v6 | Deploy en Vercel y login mínimo para la demo pública |
| v7 | Validación centralizada y tests unitarios |
| v8 | Botones para avanzar el estado desde el listado |
| v9 | Errores de validación dentro del formulario (`useActionState`) |
| v10 | Limpieza: rótulo de facturado, fechas con año y validación estricta de transiciones |
| v11 | Aviso al cliente por WhatsApp con link `wa.me` |
| v12 | Búsqueda por patente o cliente por URL, combinable con los filtros |
| v13 | Comprobante imprimible de cada orden (`@media print`) |

## Próximos pasos

1. Preparar qué contar en una entrevista sobre las decisiones del proyecto.
