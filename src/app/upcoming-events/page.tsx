import { Suspense } from "react"
import { connection } from "next/server"
import type { Metadata } from "next"

import { EventBrowser } from "./event-browser"
import { fetchUpcomingEvents } from "./event-data"
import { UpcomingEventsSkeleton } from "./event-skeleton"

export const metadata: Metadata = {
  title: "Upcoming events | Alokito",
  description: "Find a service event near you and join in one tap.",
}

async function UpcomingEvents() {
  // Events are created at any time, so always read them at request time.
  await connection()

  const events = await fetchUpcomingEvents()

  return <EventBrowser events={events} />
}

export default function UpcomingEventsPage() {
  return (
    <div className="min-h-full bg-[#F3F1F7] py-8 sm:py-10 lg:py-12 dark:bg-[#120E1B]">
      <div className="mx-auto w-full max-w-[1244px] px-4 sm:px-6 lg:px-8">
        <h1 className="text-[28px] font-extrabold tracking-tight text-[#1F1B2D] sm:text-[32px] dark:text-white">
          Upcoming events
        </h1>

        <Suspense fallback={<UpcomingEventsSkeleton />}>
          <UpcomingEvents />
        </Suspense>
      </div>
    </div>
  )
}
