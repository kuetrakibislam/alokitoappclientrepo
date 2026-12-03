import Link from "next/link"
import { connection } from "next/server"
import { CalendarDaysIcon } from "lucide-react"

import { fetchUpcomingEvents } from "@/app/upcoming-events/event-data"
import { EventGrid } from "@/app/upcoming-events/event-grid"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

export async function UpcomingEventsSection() {
  await connection()

  const events = await fetchUpcomingEvents()
  // Show the most recently added events so a newly created event appears
  // here right after the create-event redirect.
  const upcomingEvents = events.slice(-6)

  if (upcomingEvents.length === 0) {
    return (
      <Empty className="border border-dashed border-[#D8D2E4] bg-white/70 py-14 dark:border-[#3B2F4D] dark:bg-[#1B1526]/70">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CalendarDaysIcon />
          </EmptyMedia>
          <EmptyTitle className="text-base font-semibold text-[#1F1B2D] dark:text-white">
            No upcoming events yet
          </EmptyTitle>
          <EmptyDescription>
            Be the first to organise a service event in your neighbourhood.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button
            nativeButton={false}
            render={<Link href="/create-event" />}
            className="border-[#4B2F87] bg-[#4B2F87] text-white hover:bg-[#3B1F6B] dark:border-[#A98BEA] dark:bg-[#A98BEA] dark:text-[#1B1526] dark:hover:bg-[#C9B6F5]"
          >
            Create an event
          </Button>
        </EmptyContent>
      </Empty>
    )
  }

  return <EventGrid events={upcomingEvents} />
}
