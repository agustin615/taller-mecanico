import assert from "node:assert/strict";
import test from "node:test";
import { leerDatos, leerId } from "../lib/validacion";

// Arma un FormData válido y permite cambiar un campo para cada caso de prueba.
function formulario(cambios: Record<string, string> = {}) {
  const datos = {
    patente: "bjdf42",
    cliente: "  María Soto  ",
    vehiculo: "Toyota Yaris 2018",
    servicio: "Cambio de aceite",
    estado: "en-reparacion",
    monto: "42500",
    ...cambios,
  };

  const fd = new FormData();
  for (const [clave, valor] of Object.entries(datos)) {
    fd.set(clave, valor);
  }
  return fd;
}

test("normaliza la patente a mayúsculas y recorta el cliente", () => {
  const resultado = leerDatos(formulario());

  assert.equal(resultado.patente, "BJDF42");
  assert.equal(resultado.cliente, "María Soto");
  assert.equal(resultado.estado, "en-reparacion");
  assert.equal(resultado.monto, 42500);
});

test("acepta montos en pesos que no son múltiplos de mil", () => {
  assert.equal(leerDatos(formulario({ monto: "42500" })).monto, 42500);
  assert.equal(leerDatos(formulario({ monto: "0" })).monto, 0);
});

test("vehículo y servicio son opcionales", () => {
  const resultado = leerDatos(formulario({ vehiculo: "  ", servicio: "" }));

  assert.equal(resultado.vehiculo, "Sin especificar");
  assert.equal(resultado.servicio, "Sin especificar");
});

test("rechaza patente vacía, larga o con caracteres raros", () => {
  assert.throws(() => leerDatos(formulario({ patente: "" })), /obligatoria/);
  assert.throws(() => leerDatos(formulario({ patente: "ABCDEFG" })), /6 caracteres/);
  assert.throws(() => leerDatos(formulario({ patente: "BJ-F42" })), /letras y números/);
});

test("rechaza cliente vacío o demasiado largo", () => {
  assert.throws(() => leerDatos(formulario({ cliente: "   " })), /obligatorio/);
  assert.throws(() => leerDatos(formulario({ cliente: "a".repeat(81) })), /demasiado largo/);
});

test("rechaza estado desconocido", () => {
  assert.throws(() => leerDatos(formulario({ estado: "facturada" })), /no es válido/);
});

test("rechaza montos vacíos, negativos, decimales o exagerados", () => {
  for (const monto of ["", "-1", "42500.5", "abc", "2000000000"]) {
    assert.throws(() => leerDatos(formulario({ monto })), /monto no es válido/);
  }
});

test("lee ids enteros positivos y rechaza el resto", () => {
  const fd = new FormData();
  fd.set("id", "7");
  assert.equal(leerId(fd), 7);

  for (const id of ["", "0", "-3", "1.5", "abc"]) {
    fd.set("id", id);
    assert.throws(() => leerId(fd), /orden no es válida/);
  }
});
