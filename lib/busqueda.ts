// Búsqueda pura sobre el listado de órdenes.
// Sin Next ni base de datos: se puede probar sin levantar la app.

import type { Orden } from "./ordenes";

// Quita tildes y pasa a minúsculas para que "maria" encuentre "María".
export function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function coincideBusqueda(
  orden: Pick<Orden, "patente" | "cliente">,
  consulta: string,
) {
  const termino = normalizar(consulta);

  if (!termino) return true;

  return (
    normalizar(orden.patente).includes(termino) ||
    normalizar(orden.cliente).includes(termino)
  );
}
