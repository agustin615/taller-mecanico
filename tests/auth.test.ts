import assert from "node:assert/strict";
import test from "node:test";
import { credencialesValidas, destinoSeguro } from "../lib/auth";

test("acepta solo las credenciales de la demo", () => {
  assert.equal(credencialesValidas("demo", "demo123"), true);
  assert.equal(credencialesValidas("demo", "otra"), false);
  assert.equal(credencialesValidas("admin", "demo123"), false);
  assert.equal(credencialesValidas(" demo ", "demo123"), false);
});

test("destinoSeguro solo permite rutas internas", () => {
  assert.equal(destinoSeguro("/"), "/");
  assert.equal(destinoSeguro("/ordenes/5?estado=listo"), "/ordenes/5?estado=listo");
  assert.equal(destinoSeguro("//evil.com"), "/");
  assert.equal(destinoSeguro("/\\\\evil.com"), "/");
  assert.equal(destinoSeguro("https://evil.com"), "/");
  assert.equal(destinoSeguro("javascript:alert(1)"), "/");
});
