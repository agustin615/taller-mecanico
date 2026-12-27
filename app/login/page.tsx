import { entrar } from "@/app/actions";
import { CLAVE_DEMO, USUARIO_DEMO, destinoSeguro } from "@/lib/auth";

// Pantalla de entrada. Las credenciales están a la vista a propósito:
// es una demo, no una cuenta real.
export const instant = false;

export default async function Page(props: PageProps<"/login">) {
  const { error, destino } = await props.searchParams;

  const volverA = destinoSeguro(typeof destino === "string" ? destino : "/");
  const fallo = error === "1";

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold tracking-tight">Taller Ramírez</h1>
          <p className="text-sm text-slate-500">Órdenes de trabajo</p>
        </div>

        <form
          action={entrar}
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 className="mb-5 text-base font-semibold">Entrar a la demo</h2>

          <input type="hidden" name="destino" value={volverA} />

          <label htmlFor="usuario" className="mb-1.5 block text-[13px] font-medium text-slate-700">
            Usuario
          </label>
          <input
            id="usuario"
            name="usuario"
            autoComplete="username"
            required
            className="mb-4 w-full rounded-[10px] border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          />

          <label htmlFor="clave" className="mb-1.5 block text-[13px] font-medium text-slate-700">
            Clave
          </label>
          <input
            id="clave"
            name="clave"
            type="password"
            autoComplete="current-password"
            required
            className="mb-4 w-full rounded-[10px] border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          />

          {fallo && (
            <p role="alert" className="mb-4 rounded-[10px] bg-red-50 px-3 py-2 text-[13px] text-red-700">
              Usuario o clave incorrectos.
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-[10px] bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
          >
            Entrar
          </button>
        </form>

        <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white/60 px-5 py-4 text-[13px] text-slate-600">
          <p className="mb-1 font-semibold text-slate-700">Credenciales de la demo</p>
          <p>
            Usuario: <strong className="font-mono">{USUARIO_DEMO}</strong>
          </p>
          <p>
            Clave: <strong className="font-mono">{CLAVE_DEMO}</strong>
          </p>
        </div>

        <p className="mt-4 text-center text-xs text-slate-500">
          Demo con datos de ejemplo. Puedes crear, editar y borrar órdenes.
        </p>
      </div>
    </main>
  );
}
