import assert from "node:assert/strict";
import test from "node:test";
import { enlaceWhatsapp, mensajeListo } from "../lib/whatsapp";
import type { Orden } from "../lib/ordenes";

const ordenBase: Orden = {
  id: 1,
  patente: "BJDF42",
  cliente: "María Soto",
  vehiculo: "Toyota Yaris 2018",
  servicio: "Cambio de pastillas de freno",
  estado: "listo",
  monto: 78000,
  ingreso: new Date("2026-11-04T12:00:00Z"),
};

test("el mensaje incluye cliente, patente, vehículo y monto", () => {
  const mensaje = mensajeListo(ordenBase);

  assert.match(mensaje, /María Soto/);
  assert.match(mensaje, /BJDF42 \(Toyota Yaris 2018\)/);
  assert.match(mensaje, /\$78\.000/);
  assert.match(mensaje, /ya está lista en Taller Ramírez/);
});

test("omite el vehículo cuando no se registró", () => {
  const mensaje = mensajeListo({ ...ordenBase, vehiculo: "Sin especificar" });

  assert.doesNotMatch(mensaje, /Sin especificar/);
  assert.match(mensaje, /la orden BJDF42 ya está lista/);
});

test("el link codifica el mensaje para que funcione en la URL", () => {
  const link = enlaceWhatsapp(ordenBase);
  const texto = link.split("?text=")[1];

  assert.ok(link.startsWith("https://wa.me/?text="));
  assert.equal(decodeURIComponent(texto!), mensajeListo(ordenBase));
  assert.doesNotMatch(texto!, /[áéíóú¡]/);
});
