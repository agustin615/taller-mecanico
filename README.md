# Taller Ramírez

Sistema de órdenes de trabajo para un taller mecánico.

**Stack:** Next.js 16 · TypeScript · Tailwind CSS · Prisma 7 · PostgreSQL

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
| `app/not-found.tsx` | Pantalla 404 |
| `app/actions.ts` | Server actions: crear, actualizar, eliminar, cambiar estado, entrar y salir |
| `app/login/page.tsx` | Pantalla de entrada a la demo |
| `proxy.ts` | Redirige a `/login` si no hay sesión |
| `components/form-orden.tsx` | Formulario compartido por alta y edición |
| `components/boton-eliminar.tsx` | Botón de borrar con confirmación |
| `lib/auth.ts` | Credenciales de la demo y nombre de la cookie |
| `lib/validacion.ts` | Validación pura de formularios (sin Next ni base de datos) |
| `lib/prisma.ts` | Conexión única a la base de datos |
| `lib/ordenes.ts` | Tipos (`Orden`, `Estado`) y datos de ejemplo |
| `lib/formato.ts` | Formateo de montos y fechas |
| `prisma/schema.prisma` | Modelo de datos |
| `prisma/seed.ts` | Carga inicial de datos |
| `prisma7.config.ts` | Configuración del CLI de Prisma |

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
3. `revalidatePath("/")` refresca el listado y `redirect("/")` vuelve a la tabla.

No hay llamadas a una API: el formulario habla directo con el servidor.

Las tres acciones usan la misma validación (`leerDatos`), así las reglas viven en un solo lugar:

| Acción | Cuándo se usa |
|---|---|
| `crearOrden` | Alta en `/ordenes/nueva` |
| `actualizarOrden` | Edición en `/ordenes/[id]` |
| `eliminarOrden` | Borrado desde `/ordenes/[id]` |

El borrado pide confirmación con `window.confirm`, por eso `components/boton-eliminar.tsx` es el único componente de cliente del proyecto.

## Cambio rápido de estado

Desde el listado, cada orden tiene un botón que la hace avanzar un paso (`En espera → En reparación → Listo → Entregado`) mediante la server action `cambiarEstado`. No hace falta entrar a editar ni hay JavaScript de cliente: el botón envía `id` y el estado siguiente, y la acción vuelve a validar ambos antes de actualizar. `Editar` sigue sirviendo para elegir cualquier estado directamente.

El flujo vive en `lib/ordenes.ts` (`SIGUIENTE_ESTADO`) y tiene tests propios en `tests/ordenes.test.ts`.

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

Usa el runner incluido en Node (`node --test` vía `tsx`), sin dependencias nuevas ni base de datos. Cubre las reglas de validación de órdenes (`lib/validacion.ts`), los estados y transiciones (`lib/ordenes.ts`), y las credenciales y redirecciones seguras (`lib/auth.ts`).

## Deploy

Publicada en Vercel (<https://taller-mecanico-rust.vercel.app>), conectada al repositorio y a la misma base de Neon. Cada push a `main` dispara un deploy automático.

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

## Próximos pasos

1. Mostrar el proyecto a un taller real y ajustar según su feedback.
2. Errores legibles dentro del formulario en vez de la página de error de Next.
