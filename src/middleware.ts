import { type NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

/** Cesty, kde se musí ověřit přihlášení i bez cookie (nepřihlášený sem nesmí). */
const PROTECTED = /^\/(admin|oblibene)(\/|$)/;

/**
 * Má požadavek vůbec přihlašovací cookie?
 *
 * `supabase.auth.getUser()` je síťový dotaz do Supabase. Bez téhle kontroly by
 * běžel u každého zobrazení stránky včetně robotů, přestože drtivá většina
 * provozu je nepřihlášená a ověřovat není co.
 */
function hasAuthCookie(request: NextRequest): boolean {
  return request.cookies.getAll().some((c) => c.name.startsWith("sb-") && c.name.includes("auth-token"));
}

function loginRedirect(request: NextRequest, pathname: string) {
  const loginUrl = new URL("/auth/login", request.url);
  loginUrl.searchParams.set("next", pathname);
  return NextResponse.redirect(loginUrl);
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Nepřihlášený návštěvník: chráněné cesty rovnou na login, zbytek bez dotazu do Supabase
  if (!hasAuthCookie(request)) {
    return PROTECTED.test(pathname) ? loginRedirect(request, pathname) : NextResponse.next();
  }

  const response = NextResponse.next();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  // Protect /admin — only admins
  if (/^\/admin(\/|$)/.test(pathname)) {
    if (!user) return loginRedirect(request, pathname);
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    if (profile?.role !== "admin") {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  // Protect /oblibene — must be logged in
  if (/^\/oblibene(\/|$)/.test(pathname) && !user) {
    return loginRedirect(request, pathname);
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next|_vercel|api|.*\\..*).*)"],
};
