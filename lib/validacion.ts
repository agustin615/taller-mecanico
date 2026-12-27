// Validación pura de los datos que llegan desde un formulario.
// No toca la base ni Next, así que se puede probar sin levantar la app.

import { esEstado, type Estado } from "./ordenes";

export type DatosOrden = {
  patente: string;
  cliente: string;
  vehiculo: string;
  servicio: string;
  estado: Estado;
  monto: number;
};

// Estado que devuelven las server actions del formulario.
export type EstadoFormulario = { error: string | null };

const LIMITE = {
  patente: 6,
  cliente: 80,
  vehiculo: 80,
  servicio: 120,
  monto: 1_000_000_000,
};

// Normaliza y valida los campos. Lanza un Error en español si algo falla.
// Lo usan tanto el alta como la edición: así las reglas viven en un solo lugar.
export function leerDatos(formData: FormData): DatosOrden {
  const patente = String(formData.get("patente") ?? "").trim().toUpperCase();
  const cliente = String(formData.get("cliente") ?? "").trim();
  const vehiculo = String(formData.get("vehiculo") ?? "").trim() || "Sin especificar";
  const servicio = String(formData.get("servicio") ?? "").trim() || "Sin especificar";
  const estado = String(formData.get("estado") ?? "");
  const montoTexto = String(formData.get("monto") ?? "0").trim();
  const monto = Number(montoTexto);

  if (!patente) {
    throw new Error("La patente es obligatoria.");
  }
  if (patente.length > LIMITE.patente) {
    throw new Error("La patente no puede tener más de 6 caracteres.");
  }
  if (!/^[A-Z0-9]+$/.test(patente)) {
    throw new Error("La patente solo puede contener letras y números.");
  }

  if (!cliente) {
    throw new Error("El cliente es obligatorio.");
  }
  if (cliente.length > LIMITE.cliente) {
    throw new Error("El nombre del cliente es demasiado largo.");
  }
  if (vehiculo.length > LIMITE.vehiculo) {
    throw new Error("El vehículo es demasiado largo.");
  }
  if (servicio.length > LIMITE.servicio) {
    throw new Error("El servicio es demasiado largo.");
  }

  if (!esEstado(estado)) {
    throw new Error("El estado no es válido.");
  }

  if (montoTexto === "" || !Number.isInteger(monto) || monto < 0 || monto > LIMITE.monto) {
    throw new Error("El monto no es válido.");
  }

  return { patente, cliente, vehiculo, servicio, estado, monto };
}

// Lee el id que viene en un <input type="hidden" name="id">.
export function leerId(formData: FormData): number {
  const texto = String(formData.get("id") ?? "").trim();
  const id = Number(texto);

  if (texto === "" || !Number.isInteger(id) || id <= 0) {
    throw new Error("La orden no es válida.");
  }

  return id;
}
