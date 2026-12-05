import { Suspense } from "react"
import type { Metadata } from "next"
import { headers } from "next/headers"
import Link from "next/link"
import { redirect } from "next/navigation"
import { connection } from "next/server"
import { CalendarX2Icon } from "lucide-react"

import { fetchJoinedEventsForUser } from "@/app/upcoming-events/event-data"
import { EventGrid } from "@/app/upcoming-events/event-grid"
import { EventCardsSkeleton } from "@/app/upcoming-events/event-skeleton"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { auth } from "@/lib/auth"

export const metadata: Metadata = {
  title: "Joined events | Alokito",
  description: "The community events you have joined, sorted by event date.",
}

async function JoinedEventsContent() {
  // Joined events change on every join, so never serve a cached shell here.
  await connection()

  const session = await auth.api.getSession({ headers: await headers() })

  // The proxy already blocks anonymous visitors; this is a second guard for
  // server-rendered requests and keeps the user id trustworthy.
  if (!session?.user) redirect("/signin")

  const events = await fetchJoinedEventsForUser(session.user.id)

  if (events.length === 0) {
    return (
      <Empty className="border border-dashed border-[#D8D2E4] bg-white/70 py-14 dark:border-[#3B2F4D] dark:bg-[#1B1526]/70">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CalendarX2Icon />
          </EmptyMedia>
          <EmptyTitle className="text-base font-semibold text-[#1F1B2D] dark:text-white">
            No events joined yet.
          </EmptyTitle>
          <EmptyDescription>
            Browse upcoming events and tap &ldquo;Join event&rdquo; to add them
            here.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button
            nativeButton={false}
            render={<Link href="/upcoming-events" />}
            className="border-[#4B2F87] bg-[#4B2F87] text-white hover:bg-[#3B1F6B] dark:border-[#A98BEA] dark:bg-[#A98BEA] dark:text-[#1B1526] dark:hover:bg-[#C9B6F5]"
          >
            Browse events
          </Button>
        </EmptyContent>
      </Empty>
    )
  }

  return <EventGrid events={events} />
}

export default function JoinedEventsPage() {
  return (
    <div className="min-h-full bg-[#F3F1F7] py-8 sm:py-10 lg:py-12 dark:bg-[#120E1B]">
      <div className="mx-auto w-full max-w-[1244px] px-4 sm:px-6 lg:px-8">
        <h1 className="text-[28px] font-extrabold tracking-tight text-[#1F1B2D] sm:text-[32px] lg:text-[36px] dark:text-white">
          Joined events
        </h1>
        <p className="mt-2 text-base text-[#6B6478] sm:text-[17px] dark:text-[#A79FBA]">
          Sorted by event date, soonest first.
        </p>

        <div className="mt-6 sm:mt-7">
          <Suspense fallback={<EventCardsSkeleton count={3} />}>
            <JoinedEventsContent />
          </Suspense>
        </div>
      </div>
    </div>
  )
}
