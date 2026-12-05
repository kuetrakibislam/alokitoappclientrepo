import { headers } from "next/headers"
import { NextResponse } from "next/server"

import { auth } from "@/lib/auth"

/**
 * Server-side bridge between the browser and the Express events API.
 *
 * The joined-events pages must only ever use the signed-in user's id, so the
 * client never sends a user id. This route reads the Better Auth session,
 * rejects anonymous requests, and forwards the id server-to-server.
 */
const JOINED_EVENTS_API_URL = `${(process.env.SERVER_API_URL ?? "http://localhost:5000")
  .trim()
  .replace(/\/+$/, "")}/joined-events`

async function getSessionUser() {
  const session = await auth.api.getSession({ headers: await headers() })

  return session?.user ?? null
}

function upstreamError(error: unknown) {
  console.error("Joined events API request failed:", error)

  return NextResponse.json(
    { message: "The events service is unavailable right now." },
    { status: 502 }
  )
}

/** GET /api/joined-events — the signed-in user's joined events. */
export async function GET() {
  const user = await getSessionUser()

  if (!user) {
    return NextResponse.json(
      { message: "Please sign in to see your joined events." },
      { status: 401 }
    )
  }

  try {
    const response = await fetch(
      `${JOINED_EVENTS_API_URL}?userId=${encodeURIComponent(user.id)}`,
      { cache: "no-store" }
    )
    const payload: unknown = await response.json()

    return NextResponse.json(payload, { status: response.status })
  } catch (error) {
    return upstreamError(error)
  }
}

/** POST /api/joined-events — join an event for the signed-in user. */
export async function POST(request: Request) {
  const user = await getSessionUser()

  if (!user) {
    return NextResponse.json(
      { message: "Please sign in before joining an event." },
      { status: 401 }
    )
  }

  const body: unknown = await request.json().catch(() => null)
  const eventId =
    typeof body === "object" && body !== null && "eventId" in body
      ? String(body.eventId ?? "").trim()
      : ""

  if (!eventId) {
    return NextResponse.json(
      { message: "An event id is required." },
      { status: 400 }
    )
  }

  try {
    const response = await fetch(JOINED_EVENTS_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // The user id comes from the session, not from the request body.
      body: JSON.stringify({ userId: user.id, eventId }),
      cache: "no-store",
    })
    const payload: unknown = await response.json()

    return NextResponse.json(payload, { status: response.status })
  } catch (error) {
    return upstreamError(error)
  }
}
