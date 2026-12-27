// Componente de servidor: arma un link wa.me con el mensaje ya redactado.
// Solo aparece cuando la orden está lista para entregar.

import type { Orden } from "@/lib/ordenes";
import { enlaceWhatsapp } from "@/lib/whatsapp";

const estiloEnTabla =
  "rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100";

type Props = {
  orden: Orden;
  className?: string;
  texto?: string;
};

export function EnlaceWhatsapp({
  orden,
  className = estiloEnTabla,
  texto = "WhatsApp",
}: Props) {
  if (orden.estado !== "listo") return null;

  return (
    <a
      href={enlaceWhatsapp(orden)}
      target="_blank"
      rel="noopener noreferrer"
      title="Abre WhatsApp con el mensaje ya escrito para elegir el contacto"
      className={className}
    >
      {texto}
    </a>
  );
}
