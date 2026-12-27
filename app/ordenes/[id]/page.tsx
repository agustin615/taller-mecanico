import Link from "next/link";
import { actualizarOrden } from "@/app/actions";
import { BotonEliminar } from "@/components/boton-eliminar";
import { EnlaceWhatsapp } from "@/components/enlace-whatsapp";
import { FormOrden } from "@/components/form-orden";
import { formatearFecha, formatearMonto } from "@/lib/formato";
import { ordenPorId } from "@/lib/ordenes-db";

// Lee el id de la URL y la orden desde la base en cada request.
export const instant = false;

export default async function EditarOrden(props: PageProps<"/ordenes/[id]">) {
  const { id } = await props.params;
  const orden = await ordenPorId(id);

  return (
    <main className="mx-auto w-full max-w-2xl px-6 py-10">
      <Link href="/" className="text-sm text-slate-500 hover:text-slate-800 hover:underline">
        ← Volver a las órdenes
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Orden #{orden.id}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {orden.patente} · {orden.cliente} · ingreso {formatearFecha(orden.ingreso)} ·{" "}
            {formatearMonto(orden.monto)}
          </p>
        </div>
        <Link
          href={`/ordenes/${orden.id}/imprimir`}
          className="rounded-[10px] border border-slate-200 bg-white px-3.5 py-2 text-[13px] font-semibold text-slate-700 hover:bg-slate-50"
        >
          Comprobante imprimible
        </Link>
      </div>

      <FormOrden accion={actualizarOrden} orden={orden} textoBoton="Guardar cambios" />

      {orden.estado === "listo" && (
        <section className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/40 p-6">
          <h2 className="text-sm font-semibold text-emerald-800">Avisar al cliente</h2>
          <p className="mt-1 mb-4 text-sm text-slate-600">
            Abre WhatsApp con el mensaje ya redactado para que elijas el contacto.
          </p>
          <EnlaceWhatsapp
            orden={orden}
            texto="Avisar por WhatsApp"
            className="inline-block rounded-[10px] bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          />
        </section>
      )}

      <section className="mt-6 rounded-xl border border-red-200 bg-red-50/40 p-6">
        <h2 className="text-sm font-semibold text-red-800">Eliminar orden</h2>
        <p className="mt-1 mb-4 text-sm text-slate-600">
          Se borra de la base de datos. Esto no se puede deshacer.
        </p>
        <BotonEliminar id={orden.id} patente={orden.patente} />
      </section>
    </main>
  );
}
