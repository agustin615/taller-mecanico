// Mensaje y link para avisar al cliente por WhatsApp cuando la orden está lista.
// No usa la API de WhatsApp ni guarda teléfonos: `wa.me/?text=...` abre
// WhatsApp con el texto prearmado y la persona elige el contacto.

import { formatearMonto } from "./formato";
import type { Orden } from "./ordenes";

export function mensajeListo(orden: Orden) {
  const vehiculo =
    orden.vehiculo === "Sin especificar" ? "" : ` (${orden.vehiculo})`;

  return `Hola ${orden.cliente}: la orden ${orden.patente}${vehiculo} ya está lista en Taller Ramírez. Total: ${formatearMonto(orden.monto)}. ¡Gracias!`;
}

export function enlaceWhatsapp(orden: Orden) {
  return `https://wa.me/?text=${encodeURIComponent(mensajeListo(orden))}`;
}
