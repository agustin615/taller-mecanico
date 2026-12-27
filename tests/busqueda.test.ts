import assert from "node:assert/strict";
import test from "node:test";
import { coincideBusqueda, normalizar } from "../lib/busqueda";

const orden = { patente: "BJDF42", cliente: "María Soto" };

test("normaliza mayúsculas, espacios y tildes", () => {
  assert.equal(normalizar("  MARÍA  "), "maria");
  assert.equal(normalizar("BJDF42"), "bjdf42");
});

test("una consulta vacía devuelve todas las órdenes", () => {
  assert.equal(coincideBusqueda(orden, ""), true);
  assert.equal(coincideBusqueda(orden, "   "), true);
});

test("encuentra por patente o por cliente sin distinguir tildes ni mayúsculas", () => {
  assert.equal(coincideBusqueda(orden, "bjdf"), true);
  assert.equal(coincideBusqueda(orden, "42"), true);
  assert.equal(coincideBusqueda(orden, "maria"), true);
  assert.equal(coincideBusqueda(orden, "SOTO"), true);
});

test("no coincide con otros campos ni con texto ajeno", () => {
  assert.equal(coincideBusqueda(orden, "Toyota"), false);
  assert.equal(coincideBusqueda(orden, "Juan"), false);
});
