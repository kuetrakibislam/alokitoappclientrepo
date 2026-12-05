import { Suspense } from "react"
import type { Metadata } from "next"
import { connection } from "next/server"

import { RequireAuth } from "@/components/require-auth"
import { Skeleton } from "@/components/ui/skeleton"

import { fetchUpcomingEvents } from "../upcoming-events/event-data"
import { ManageEventsClient } from "./manage-events-client"

export const metadata: Metadata = {
  title: "Manage events | Alokito",
  description: "Update or delete the community events you have created.",
}

function ManageEventsSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="mt-6 overflow-hidden rounded-xl border border-[#E4E0EC] bg-white dark:border-[#3B2F4D] dark:bg-[#1B1526]"
    >
      {Array.from({ length: 4 }, (_, row) => row).map((row) => (
        <div
          key={row}
          className="flex items-center gap-4 border-b border-[#E9E5F0] p-4 last:border-0 dark:border-[#3B2F4D]"
        >
          <Skeleton className="h-11 w-16 shrink-0 rounded-lg bg-[#E2DDEB] dark:bg-[#2A2038]" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-2/5 bg-[#E2DDEB] dark:bg-[#2A2038]" />
            <Skeleton className="h-3 w-1/4 bg-[#E2DDEB] dark:bg-[#2A2038]" />
          </div>
          <Skeleton className="hidden h-9 w-24 rounded-lg bg-[#E2DDEB] sm:block dark:bg-[#2A2038]" />
          <Skeleton className="hidden h-9 w-24 rounded-lg bg-[#E2DDEB] sm:block dark:bg-[#2A2038]" />
        </div>
      ))}
    </div>
  )
}

async function ManageEventsData() {
  // Events can be edited or deleted at any time, so read them per request.
  await connection()

  const events = await fetchUpcomingEvents()
  const eventsApiUrl =
    `${process.env.SERVER_API_URL ?? "http://localhost:5000"}/upcoming-events`
  return (
    <ManageEventsClient initialEvents={events} eventsApiUrl={eventsApiUrl} />
  )
}

export default function ManageEventsPage() {
  return (
    <RequireAuth>
      <div className="min-h-full bg-[#F3F1F7] py-8 sm:py-10 lg:py-12 dark:bg-[#120E1B]">
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <h1 className="text-[32px] font-extrabold tracking-tight text-[#1F1B2D] sm:text-[36px] lg:text-[40px] dark:text-white">
            Manage events
          </h1>

          <Suspense fallback={<ManageEventsSkeleton />}>
            <ManageEventsData />
          </Suspense>
        </div>
      </div>
    </RequireAuth>
  )
}
