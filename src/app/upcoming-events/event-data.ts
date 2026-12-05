import { cache } from "react"
import { format } from "date-fns"

import {
  getEventTypeMeta,
  normalizeEventType,
  type UpcomingEvent,
} from "./event-utils"

const SERVER_API_URL = (process.env.SERVER_API_URL ?? "http://localhost:5000")
  .trim()
  .replace(/\/+$/, "")

const EVENTS_API_URL = `${SERVER_API_URL}/upcoming-events`
const JOINED_EVENTS_API_URL = `${SERVER_API_URL}/joined-events`

const EVENTS_API_ORIGIN = (() => {
  try {
    return new URL(EVENTS_API_URL).origin
  } catch {
    return undefined
  }
})()

// Shown when the events API is unreachable (for example, while the Express
// server is not running locally) so the page still has a useful preview.
const DEMO_EVENTS: UpcomingEvent[] = [
  {
    id: "demo-riverbank-cleanup",
    title: "Riverbank Cleanup",
    type: "cleanup",
    typeLabel: "Cleanup",
    location: "Buriganga, Old Dhaka",
    displayDate: "18 Dec 2026",
    date: "2026-12-18",
    description:
      "Join neighbours to clear plastic and debris from the Buriganga riverbank. Gloves, bags and refreshments will be provided.",
    gradient:
      "bg-gradient-to-r from-[#C2185B] via-[#A62BA0] to-[#6D3FB5]",
    organizer: "Rahim A.",
    joinedCount: 24,
  },
  {
    id: "demo-winter-clothes",
    title: "Winter Clothes Distribution",
    type: "donation",
    typeLabel: "Donation",
    location: "Mirpur 10, Dhaka",
    displayDate: "12 Dec 2026",
    date: "2026-12-12",
    description:
      "We collect and hand out warm clothes to families near Mirpur 10. Bring clean winter clothes or join us on the day to sort and distribute.",
    gradient:
      "bg-gradient-to-r from-[#6D3FB5] via-[#A63E9F] to-[#D6487C]",
    organizer: "Rahim A.",
    joinedCount: 36,
  },
  {
    id: "demo-blanket-drive",
    title: "Blanket Drive for the Needy",
    type: "donation",
    typeLabel: "Donation",
    location: "Mohammadpur, Dhaka",
    displayDate: "15 Dec 2026",
    date: "2026-12-15",
    description:
      "Collect and hand out blankets across Mohammadpur. Drop-off donations are welcome from 9am.",
    gradient:
      "bg-gradient-to-r from-[#F08A3E] via-[#B07A82] to-[#5B7FA8]",
    organizer: "Nusrat J.",
    joinedCount: 18,
  },
  {
    id: "demo-tree-plantation",
    title: "Tree Plantation Day",
    type: "tree-plantation",
    typeLabel: "Plantation",
    location: "Hatirjheel, Dhaka",
    displayDate: "21 Dec 2026",
    date: "2026-12-21",
    description:
      "Plant saplings with local volunteers and help keep Hatirjheel green for the next generation.",
    gradient:
      "bg-gradient-to-r from-[#2E7D8F] via-[#6E8E4E] to-[#C9A227]",
    organizer: "Tanvir H.",
    joinedCount: 42,
  },
  {
    id: "demo-eye-camp",
    title: "Free Eye Camp",
    type: "health-camp",
    typeLabel: "Health",
    location: "Agrabad, Chattogram",
    displayDate: "24 Dec 2026",
    date: "2026-12-24",
    description:
      "Free eye screenings and basic treatment for everyone. Volunteer support and medical supplies are welcome.",
    gradient: "bg-gradient-to-r from-[#6D4BB8] to-[#7B3FC4]",
    organizer: "Dr. Farhana K.",
    joinedCount: 57,
  },
  {
    id: "demo-street-food",
    title: "Street Food for All",
    type: "food-drive",
    typeLabel: "Food Drive",
    location: "Sylhet Zindabazar",
    displayDate: "28 Dec 2026",
    date: "2026-12-28",
    description:
      "Serve hot meals to people living on the street in Sylhet. Volunteers can help cook, pack and serve.",
    gradient:
      "bg-gradient-to-r from-[#F5A623] via-[#F59E0B] to-[#F97316]",
    organizer: "Sadia R.",
    joinedCount: 31,
  },
]

function toRecord(value: unknown): Record<string, unknown> {
  if (typeof value === "object" && value !== null) {
    return value as Record<string, unknown>
  }

  return {}
}

function toText(value: unknown, fallback = "") {
  if (typeof value === "string") return value.trim()
  if (typeof value === "number") return String(value)

  return fallback
}

function toPersonName(value: unknown) {
  if (typeof value === "string") return value.trim()

  const person = toRecord(value)

  return (
    toText(person.name) ||
    [toText(person.firstName), toText(person.lastName)]
      .filter(Boolean)
      .join(" ")
  )
}

function toCount(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.max(0, Math.trunc(value))
  }

  if (Array.isArray(value)) return value.length

  if (typeof value === "string") {
    const parsed = Number(value.replace(/[^\d]/g, ""))

    if (Number.isFinite(parsed)) return Math.max(0, Math.trunc(parsed))
  }

  return 0
}

/**
 * Resolves the image field of a database record into an absolute URL. Handles
 * protocol-relative (`//host/...`) and server-relative (`/uploads/...`) paths,
 * which otherwise resolve against the Next.js origin and 404.
 */
function toThumbnailUrl(value: unknown) {
  const raw = toText(value)
  if (!raw) return undefined

  if (raw.startsWith("//")) return `https:${raw}`
  if (/^(https?:|data:image\/)/i.test(raw)) return raw
  if (!EVENTS_API_ORIGIN) return undefined

  try {
    return new URL(raw, `${EVENTS_API_ORIGIN}/`).toString()
  } catch {
    return undefined
  }
}

function formatEventDate(value: unknown) {
  const raw = toText(value)
  if (!raw) return "Date TBA"

  // Treat date-only values as local dates so they do not shift a day in
  // timezones behind UTC.
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(raw)
    ? new Date(`${raw}T00:00:00`)
    : new Date(raw)

  if (Number.isNaN(parsed.getTime())) return "Date TBA"

  return format(parsed, "d MMM yyyy")
}

function formatEventDateValue(value: unknown) {
  const raw = toText(value)
  if (!raw) return ""

  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw

  const parsed = new Date(raw)

  return Number.isNaN(parsed.getTime()) ? "" : format(parsed, "yyyy-MM-dd")
}

export function mapEvent(value: unknown, index: number): UpcomingEvent {
  const event = toRecord(value)
  const type = normalizeEventType(event.type)
  const meta = getEventTypeMeta(type)

  return {
    id: toText(event._id) || toText(event.id) || `event-${index}`,
    title: toText(event.title, "Untitled event"),
    type,
    typeLabel: meta.label,
    location: toText(event.location, "Location to be announced"),
    displayDate: formatEventDate(
      event.date ?? event.eventDate ?? event.startDate
    ),
    date: formatEventDateValue(
      event.date ?? event.eventDate ?? event.startDate
    ),
    description: toText(event.description),
    thumbnail: toThumbnailUrl(
      event.thumbnail ??
        event.thumbnailUrl ??
        event.image ??
        event.imageUrl ??
        event.photo ??
        event.coverImage ??
        event.cover
    ),
    gradient: meta.gradient,
    organizer:
      toPersonName(event.organizer) ||
      toPersonName(event.organiser) ||
      toPersonName(event.host) ||
      toPersonName(event.createdBy) ||
      "Alokito Community",
    joinedCount: toCount(
      event.joinedCount ??
        event.joined ??
        event.participants ??
        event.attendees ??
        event.joiners
    ),
  }
}

export async function fetchUpcomingEvents(): Promise<UpcomingEvent[]> {
  try {
    const response = await fetch(EVENTS_API_URL, { cache: "no-store" })

    if (!response.ok) {
      throw new Error(`Events API responded with ${response.status}`)
    }

    const payload: unknown = await response.json()
    const records = Array.isArray(payload)
      ? payload
      : Array.isArray(toRecord(payload).events)
        ? (toRecord(payload).events as unknown[])
        : []

    return records.map(mapEvent)
  } catch (error) {
    console.error("Could not load upcoming events:", error)
    return DEMO_EVENTS
  }
}

export const fetchUpcomingEvent = cache(
  async (id: string): Promise<UpcomingEvent | null> => {
    const normalizedId = id.trim()

    if (!normalizedId) return null

    try {
      const response = await fetch(
        `${EVENTS_API_URL}/${encodeURIComponent(normalizedId)}`,
        { cache: "no-store" }
      )

      if (response.ok) {
        const payload: unknown = await response.json()
        const record = toRecord(payload)

        if (record._id || record.id || record.title) {
          return mapEvent(payload, 0)
        }
      }
    } catch (error) {
      console.error(`Could not load event ${normalizedId}:`, error)
    }

    return DEMO_EVENTS.find((event) => event.id === normalizedId) ?? null
  }
)

/**
 * Loads the events joined by one user from the Express API, soonest first.
 * Callers must pass the user id from the authenticated server session — never
 * a value supplied directly by the browser.
 */
export async function fetchJoinedEventsForUser(
  userId: string
): Promise<UpcomingEvent[]> {
  if (!userId) return []

  try {
    const response = await fetch(
      `${JOINED_EVENTS_API_URL}?userId=${encodeURIComponent(userId)}`,
      { cache: "no-store" }
    )

    if (!response.ok) {
      throw new Error(`Joined events API responded with ${response.status}`)
    }

    const payload: unknown = await response.json()
    const records = Array.isArray(payload)
      ? payload
      : Array.isArray(toRecord(payload).events)
        ? (toRecord(payload).events as unknown[])
        : []

    return records
      .map(mapEvent)
      .sort((first, second) =>
        (first.date || "9999-12-31").localeCompare(second.date || "9999-12-31")
      )
  } catch (error) {
    console.error("Could not load joined events:", error)
    return []
  }
}

/**
 * Checks whether the given user already joined an event. Used by the event
 * details page so the "Join event" button can render in the correct state.
 */
export async function isEventJoined(userId: string, eventId: string) {
  if (!userId || !eventId) return false

  try {
    const params = new URLSearchParams({ userId, eventId })
    const response = await fetch(`${JOINED_EVENTS_API_URL}/status?${params}`, {
      cache: "no-store",
    })

    if (!response.ok) return false

    const payload: unknown = await response.json()

    return Boolean(toRecord(payload).joined)
  } catch (error) {
    console.error(`Could not check join status for event ${eventId}:`, error)
    return false
  }
}
