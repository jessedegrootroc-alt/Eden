import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC = ["/manifest.webmanifest", "/pwa/", "/login", "/signup", "/reset", "/auth", "/p/", "/api/stripe/webhook", "/api/cron"];
const isPublic = (p: string) => PUBLIC.some((x) => p === x || p.startsWith(x.endsWith("/") ? x : x + "/"));

export async function middleware(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll(list) {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  const { data: { user } } = await supabase.auth.getUser();
  const path = req.nextUrl.pathname;

  // remember a referral code until signup
  const ref = req.nextUrl.searchParams.get("ref");
  if (ref && /^[a-z0-9]{6,16}$/i.test(ref)) res.cookies.set("wj_ref", ref.toLowerCase(), { maxAge: 60 * 60 * 24 * 30, sameSite: "lax", path: "/" });

  if (!user && !isPublic(path)) {
    if (path.startsWith("/api/")) return NextResponse.json({ error: "Log eerst in." }, { status: 401 });
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = path === "/" ? "" : `?next=${encodeURIComponent(path + req.nextUrl.search)}`;
    return NextResponse.redirect(url);
  }
  if (user && (path === "/login" || path === "/signup")) {
    const url = req.nextUrl.clone();
    url.pathname = "/home"; url.search = "";
    return NextResponse.redirect(url);
  }
  return res;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|brand/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"] };
