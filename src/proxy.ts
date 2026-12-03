import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

/**
 * Keeps the Supabase auth session fresh.
 *
 * Supabase access tokens are short-lived. Server Components cannot write
 * cookies, so without this the refreshed token would be computed and then
 * thrown away, logging an admin out mid-session. Proxy runs before rendering
 * and *can* write cookies, so the rotated token is persisted here.
 *
 * Scoped by `matcher` to the only routes that read a session. The Next.js
 * docs recommend using Proxy sparingly; this is the documented exception —
 * session refresh genuinely cannot happen anywhere else.
 *
 * Note: this only refreshes tokens. The actual authorization decision is made
 * in the Data Access Layer (src/lib/auth/dal.ts) with getUser(), which
 * revalidates against Supabase. Never trust a proxy-level check alone.
 */
export async function proxy(request: NextRequest) {
  const response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Nothing to refresh when Supabase isn't configured.
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  // Touching getUser() is what triggers the refresh-and-rotate.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Optimistic pre-filter (the pattern the Next.js auth guide recommends for
  // Proxy): bounce signed-out visitors before the route renders, so they get
  // a clean 307 instead of a streamed shell plus a meta-refresh fallback.
  //
  // This is NOT the authorization decision — requireAdmin() in the DAL still
  // re-verifies the user AND checks the admin allowlist on every render.
  if (!user && request.nextUrl.pathname.startsWith("/dashboard")) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "?reason=required";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/login"],
};
