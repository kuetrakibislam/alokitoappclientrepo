import { cn } from "@/lib/utils"

import { EventCard } from "./event-card"
import type { UpcomingEvent } from "./event-utils"

export function EventGrid({
  events,
  className,
}: {
  events: UpcomingEvent[]
  className?: string
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5",
        className
      )}
    >
      {events.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  )
}
