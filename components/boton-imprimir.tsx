"use client";

// window.print() solo existe en el navegador; por eso este botón es cliente.
// La barra que lo contiene se oculta al imprimir con `print:hidden`.

export function BotonImprimir() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-[10px] bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
    >
      Imprimir comprobante
    </button>
  );
}
