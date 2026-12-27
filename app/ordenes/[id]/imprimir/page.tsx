import Link from "next/link";
import { BotonImprimir } from "@/components/boton-imprimir";
import { formatearFecha, formatearMonto } from "@/lib/formato";
import { ESTADOS } from "@/lib/ordenes";
import { ordenPorId } from "@/lib/ordenes-db";

// Lee la orden de la base en cada request, igual que la página de edición.
export const instant = false;

export default async function Comprobante(props: PageProps<"/ordenes/[id]/imprimir">) {
  const { id } = await props.params;
  const orden = await ordenPorId(id);

  const filas = [
    ["Patente", orden.patente],
    ["Cliente", orden.cliente],
    ["Vehículo", orden.vehiculo],
    ["Servicio", orden.servicio],
    ["Estado", ESTADOS[orden.estado]],
  ];

  return (
    <main className="mx-auto w-full max-w-2xl px-6 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href={`/ordenes/${orden.id}`}
          className="text-sm text-slate-500 hover:text-slate-800 hover:underline"
        >
          ← Volver a la orden
        </Link>
        <BotonImprimir />
      </div>

      <article className="rounded-xl border border-slate-200 bg-white p-8 print:rounded-none print:border-0 print:p-0">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Taller Ramírez</h1>
            <p className="mt-1 text-sm text-slate-500">Comprobante de orden de trabajo</p>
          </div>
          <div className="text-right">
            <p className="font-mono text-sm font-semibold">Orden #{orden.id}</p>
            <p className="mt-1 text-sm text-slate-500">Ingreso {formatearFecha(orden.ingreso)}</p>
          </div>
        </header>

        <dl className="divide-y divide-slate-100">
          {filas.map(([etiqueta, valor]) => (
            <div key={etiqueta} className="flex justify-between gap-6 py-3 text-sm">
              <dt className="text-slate-500">{etiqueta}</dt>
              <dd className="text-right font-medium">{valor}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 flex items-baseline justify-between border-t-2 border-slate-900 pt-4">
          <span className="text-sm font-semibold uppercase tracking-wide">Total</span>
          <span className="text-2xl font-bold">{formatearMonto(orden.monto)}</span>
        </div>

        <p className="mt-10 text-center text-xs text-slate-400">
          Taller Ramírez · orden #{orden.id}
        </p>
      </article>
    </main>
  );
}
