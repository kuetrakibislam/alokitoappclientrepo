import type { CSSProperties } from "react"

export type UpcomingEvent = {
  id: string
  title: string
  type: string
  typeLabel: string
  location: string
  displayDate: string
  /** Raw event date in yyyy-MM-dd form, used by editable forms. */
  date: string
  description: string
  thumbnail?: string
  gradient: string
  organizer: string
  joinedCount: number
}

export function getEventThumbnailStyle(
  thumbnail?: string
): CSSProperties | undefined {
  if (!thumbnail) return undefined

  const safeUrl = thumbnail.replace(/["\\]/g, "\\$&")

  return {
    backgroundImage: `linear-gradient(to top, rgba(17, 10, 32, 0.65), rgba(17, 10, 32, 0.05)), url("${safeUrl}")`,
    backgroundSize: "cover",
    backgroundPosition: "center",
  }
}

export const EVENT_TYPE_OPTIONS = [
  { value: "all", label: "All types" },
  { value: "donation", label: "Donation" },
  { value: "cleanup", label: "Cleanup" },
  { value: "tree-plantation", label: "Plantation" },
  { value: "health-camp", label: "Health" },
  { value: "food-drive", label: "Food Drive" },
  { value: "other", label: "Other" },
] as const

const KNOWN_EVENT_TYPES = new Set([
  "donation",
  "cleanup",
  "tree-plantation",
  "health-camp",
  "food-drive",
  "other",
])

const EVENT_TYPE_META: Record<string, { label: string; gradient: string }> = {
  donation: {
    label: "Donation",
    gradient:
      "bg-gradient-to-r from-[#5B2AA8] via-[#8E3F9F] to-[#D6487C]",
  },
  cleanup: {
    label: "Cleanup",
    gradient:
      "bg-gradient-to-r from-[#C2185B] via-[#A62BA0] to-[#6D3FB5]",
  },
  "tree-plantation": {
    label: "Plantation",
    gradient:
      "bg-gradient-to-r from-[#2E7D8F] via-[#6E8E4E] to-[#C9A227]",
  },
  "health-camp": {
    label: "Health",
    gradient: "bg-gradient-to-r from-[#6D4BB8] to-[#7B3FC4]",
  },
  "food-drive": {
    label: "Food Drive",
    gradient:
      "bg-gradient-to-r from-[#F5A623] via-[#F59E0B] to-[#F97316]",
  },
  other: {
    label: "Other",
    gradient:
      "bg-gradient-to-r from-[#6D4BB8] via-[#8E3F9F] to-[#D6487C]",
  },
}

export function normalizeEventType(value: unknown) {
  const normalized = String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[_\s]+/g, "-")

  if (!normalized) return "other"
  if (normalized === "clean-up" || normalized === "cleanup") return "cleanup"
  if (normalized === "donation" || normalized === "donations") {
    return "donation"
  }
  if (
    normalized === "plantation" ||
    normalized === "tree-plantation" ||
    normalized === "tree-planting"
  ) {
    return "tree-plantation"
  }
  if (
    normalized === "health" ||
    normalized === "health-camp" ||
    normalized === "medical-camp"
  ) {
    return "health-camp"
  }
  if (normalized === "food" || normalized === "food-drive") {
    return "food-drive"
  }

  return normalized
}

export function getEventTypeMeta(type: string) {
  const normalized = normalizeEventType(type)
  const meta = EVENT_TYPE_META[normalized]

  if (meta) return meta

  return {
    label: normalized
      .replace(/-/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase()),
    gradient: EVENT_TYPE_META.other.gradient,
  }
}

export function filterUpcomingEvents(
  events: UpcomingEvent[],
  query: string,
  type: string
) {
  const needle = query.trim().toLowerCase()

  return events.filter((event) => {
    const matchesType =
      type === "all" ||
      event.type === type ||
      (type === "other" && !KNOWN_EVENT_TYPES.has(event.type))

    if (!matchesType) return false
    if (!needle) return true

    return (
      event.title.toLowerCase().includes(needle) ||
      event.location.toLowerCase().includes(needle)
    )
  })
}
