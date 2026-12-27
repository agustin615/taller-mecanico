import assert from "node:assert/strict";
import test from "node:test";
import { ESTADOS, SIGUIENTE_ESTADO, esEstado, type Estado } from "../lib/ordenes";

test("esEstado acepta los cuatro estados y rechaza cualquier otro", () => {
  for (const estado of Object.keys(ESTADOS)) {
    assert.equal(esEstado(estado), true);
  }

  for (const estado of ["", "facturada", "toString", "constructor", "__proto__"]) {
    assert.equal(esEstado(estado), false);
  }
});

test("cada estado avanza hacia entregado en tres pasos", () => {
  let estado: Estado = "en-espera";
  const pasos: string[] = [];

  while (SIGUIENTE_ESTADO[estado]) {
    const siguiente = SIGUIENTE_ESTADO[estado] as { estado: Estado; texto: string };
    pasos.push(siguiente.texto);
    estado = siguiente.estado;
  }

  assert.deepEqual(pasos, ["Iniciar reparación", "Marcar listo", "Entregar"]);
  assert.equal(estado, "entregado");
  assert.equal(SIGUIENTE_ESTADO.entregado, undefined);
  assert.notEqual(SIGUIENTE_ESTADO["en-espera"]?.estado, "entregado");
});
