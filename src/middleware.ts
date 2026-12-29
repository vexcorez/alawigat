import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/utils/supabase/middleware";

function withHostHeaders(request: NextRequest, response: NextResponse): NextResponse {
  const host = request.headers.get("host") || "";
  if (host.endsWith(".vercel.app")) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return response;
}

export async function middleware(request: NextRequest) {
  try {
    const response = await updateSession(request);
    return withHostHeaders(request, response);
  } catch (err) {
    console.error("[Middleware] Top-level handler caught exception:", err);
    return withHostHeaders(request, NextResponse.next());
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static, _next/image
     * - favicon.ico, icon.png, apple-icon.png
     * - static asset extensions
     */
    "/((?!_next/static|_next/image|favicon.ico|icon.png|apple-icon.png|robots\\.txt|sitemap\\.xml|llms\\.txt|llms-full\\.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|json|txt)$).*)",
  ],
};
