import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_SESION, VALOR_SESION } from "@/lib/auth";

// Corre antes de cada request (ver `config` al final).
// Si no hay cookie de sesión, manda a /login y guarda a dónde quería ir.

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const conSesion = request.cookies.get(COOKIE_SESION)?.value === VALOR_SESION;

  // Ya adentro: /login no tiene sentido, de vuelta a la lista.
  if (pathname === "/login") {
    if (conSesion) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  }

  if (conSesion) {
    return NextResponse.next();
  }

  const login = new URL("/login", request.url);

  // Si venía a una orden puntual, la devolvemos ahí después de entrar.
  if (pathname !== "/") {
    login.searchParams.set("destino", pathname + search);
  }

  return NextResponse.redirect(login);
}

export const config = {
  // Todo, menos los archivos que arma Next y el favicon.
  // Si no excluyéramos `_next`, el CSS y el JS también irían al login.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
