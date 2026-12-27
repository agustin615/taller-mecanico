"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import {
  COOKIE_SESION,
  VALOR_SESION,
  credencialesValidas,
  destinoSeguro,
} from "@/lib/auth";
import { SIGUIENTE_ESTADO, esEstado } from "@/lib/ordenes";
import { prisma } from "@/lib/prisma";
import { leerDatos, leerId, type EstadoFormulario } from "@/lib/validacion";

// Se ejecutan en el servidor cuando alguien envía un formulario.
// Validan los datos, tocan la base y vuelven a la lista.

// Segunda barrera: el proxy ya filtra los requests, pero cada acción
// vuelve a revisar la cookie antes de tocar la base.
async function exigirSesion() {
  const sesion = (await cookies()).get(COOKIE_SESION)?.value;

  if (sesion !== VALOR_SESION) {
    throw new Error("No autorizado.");
  }
}

// --- Entrar y salir de la demo ---

export async function entrar(formData: FormData) {
  const usuario = String(formData.get("usuario") ?? "").trim();
  const clave = String(formData.get("clave") ?? "");
  const destino = destinoSeguro(String(formData.get("destino") ?? "/"));

  if (!credencialesValidas(usuario, clave)) {
    redirect(`/login?error=1&destino=${encodeURIComponent(destino)}`);
  }

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_SESION, VALOR_SESION, {
    httpOnly: true, // el JavaScript de la página no puede leerla
    secure: process.env.NODE_ENV === "production", // solo por HTTPS en producción
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8, // 8 horas
  });

  redirect(destino);
}

export async function salir() {
  (await cookies()).delete(COOKIE_SESION);
  redirect("/login");
}

function mensajeError(error: unknown) {
  return error instanceof Error ? error.message : "No se pudo procesar el formulario.";
}

// El primer parámetro lo exige `useActionState` (estado anterior del formulario).
// En vez de lanzar un error que muestra la página de error de Next,
// devuelve el mensaje para pintarlo al lado de los campos.
export async function crearOrden(
  _previo: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  await exigirSesion();

  let datos;
  try {
    datos = leerDatos(formData);
  } catch (error) {
    return { error: mensajeError(error) };
  }

  try {
    await prisma.orden.create({
      data: {
        ...datos,
        ingreso: new Date(),
      },
    });
  } catch {
    return { error: "No se pudo guardar la orden. Intenta de nuevo." };
  }

  revalidatePath("/");
  redirect("/");
}

export async function actualizarOrden(
  _previo: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  await exigirSesion();

  let id: number;
  let datos;
  try {
    id = leerId(formData);
    datos = leerDatos(formData);
  } catch (error) {
    return { error: mensajeError(error) };
  }

  try {
    await prisma.orden.update({ where: { id }, data: datos });
  } catch {
    return { error: "No se pudo guardar la orden. Intenta de nuevo." };
  }

  revalidatePath("/");
  revalidatePath(`/ordenes/${id}`);
  redirect("/");
}

export async function eliminarOrden(formData: FormData) {
  await exigirSesion();

  const id = leerId(formData);
  const borrada = await prisma.orden.deleteMany({ where: { id } });

  if (borrada.count === 0) {
    notFound();
  }

  revalidatePath("/");
  redirect("/");
}

// Avanza una orden al siguiente estado desde el listado.
// No redirige: se queda en la misma página (y conserva el filtro de la URL).
// El estado enviado por el formulario es editable por quien lo envía,
// así que se comprueba contra el estado actual de la base antes de actualizar.
export async function cambiarEstado(formData: FormData) {
  await exigirSesion();

  const id = leerId(formData);
  const estado = String(formData.get("estado") ?? "");

  if (!esEstado(estado)) {
    throw new Error("El estado no es válido.");
  }

  const orden = await prisma.orden.findUnique({ where: { id } });

  if (!orden || !esEstado(orden.estado)) {
    notFound();
  }

  if (SIGUIENTE_ESTADO[orden.estado]?.estado !== estado) {
    throw new Error("Solo se puede avanzar al siguiente estado.");
  }

  await prisma.orden.update({ where: { id }, data: { estado } });

  revalidatePath("/");
}
