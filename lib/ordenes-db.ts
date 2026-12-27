// Lectura de una orden desde la base de datos.
// Separado de lib/ordenes.ts (puro) para que las reglas y los datos de ejemplo
// se sigan pudiendo testear sin levantar la base.

import { notFound } from "next/navigation";
import { esEstado, type Orden } from "./ordenes";
import { prisma } from "./prisma";

export async function ordenPorId(id: string): Promise<Orden> {
  const numero = Number(id);

  if (!Number.isInteger(numero) || numero <= 0) {
    notFound();
  }

  const fila = await prisma.orden.findUnique({ where: { id: numero } });

  if (!fila) {
    notFound();
  }

  return {
    ...fila,
    estado: esEstado(fila.estado) ? fila.estado : "en-espera",
  };
}
