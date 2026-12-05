import { NextResponse, type NextRequest } from "next/server"

import { auth } from "@/lib/auth"

/**
 * Routes that require an authenticated user. Keep this in sync with the
 * signed-in navigation in `src/components/navbar.tsx`: "Joined Events" and the
 * "Manage Events" menu (which links to manage/create).
 */
const protectedPrefixes = [
  "/joined-events",
  "/manage-events",
  "/create-event",
] as const

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  const isProtected = protectedPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  )

  if (!isProtected) {
    return NextResponse.next()
  }

  // Validate the session against the auth backend instead of only checking
  // that a cookie exists, so a stale or forged cookie cannot open these pages.
  const session = await auth.api.getSession({ headers: request.headers })

  if (!session) {
    const signInUrl = new URL("/signin", request.url)
    return NextResponse.redirect(signInUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/joined-events",
    "/joined-events/:path*",
    "/manage-events",
    "/manage-events/:path*",
    "/create-event",
    "/create-event/:path*",
  ],
}
