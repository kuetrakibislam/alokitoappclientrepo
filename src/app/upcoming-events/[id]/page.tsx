import { Suspense, type ReactNode } from "react"
import type { Metadata } from "next"
import { headers } from "next/headers"
import Link from "next/link"
import { notFound } from "next/navigation"
import { connection } from "next/server"
import {
  CalendarDaysIcon,
  ChevronLeftIcon,
  MapPinIcon,
  TicketIcon,
  UserRoundIcon,
  UsersRoundIcon,
  type LucideIcon,
} from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { auth } from "@/lib/auth"
import { cn } from "@/lib/utils"

import { fetchUpcomingEvent, isEventJoined } from "../event-data"
import { EventThumbnail } from "../event-thumbnail"
import { type UpcomingEvent } from "../event-utils"
import { JoinEventButton } from "./join-event-button"

const backToHomeClassName = cn(
  buttonVariants({ variant: "outline" }),
  "h-10 gap-1.5 rounded-full border-[#E4E0EC] bg-white px-4 text-sm font-semibold text-[#3B2A87] shadow-[0_1px_2px_rgba(27,15,53,0.05)] hover:bg-[#F5F1FA] hover:text-[#3B2A87] dark:border-[#3B2F4D] dark:bg-[#241B33] dark:text-[#E9E2F7] dark:hover:bg-[#2E2340] dark:hover:text-[#E9E2F7]"
)

export const metadata: Metadata = {
  title: "Event details | Alokito",
  description: "See the full details of this community event and join in.",
}

function DetailRow({
  icon: Icon,
  iconClassName,
  label,
  children,
}: {
  icon: LucideIcon
  iconClassName?: string
  label: string
  children: ReactNode
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon
        className={cn("mt-0.5 size-5 shrink-0", iconClassName)}
        aria-hidden="true"
      />
      <div className="min-w-0">
        <dt className="sr-only">{label}</dt>
        <dd className="text-[15px] leading-6 text-[#24243A] sm:text-base dark:text-[#E4DFF0]">
          {children}
        </dd>
      </div>
    </div>
  )
}

function EventDetailsContent({
  event,
  isJoined,
  isSignedIn,
}: {
  event: UpcomingEvent
  isJoined: boolean
  isSignedIn: boolean
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-8 xl:grid-cols-[minmax(0,1fr)_380px] xl:gap-10">
      <article className="min-w-0">
        <EventThumbnail
          src={event.thumbnail}
          alt={`${event.title} thumbnail`}
          gradient={event.gradient}
          loading="eager"
          className="aspect-[16/9] w-full rounded-xl sm:aspect-[2/1]"
        >
          <span className="absolute bottom-4 left-5 text-sm font-semibold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)] sm:bottom-5 sm:left-6">
            Event thumbnail
          </span>
        </EventThumbnail>

        <h1 className="mt-6 text-[30px] font-extrabold leading-tight tracking-tight text-[#1F1B2D] sm:text-[36px] lg:text-[40px] dark:text-white">
          {event.title}
        </h1>

        <p className="mt-4 text-base leading-7 text-[#4A4560] sm:mt-5 sm:text-[17px] sm:leading-8 lg:text-lg dark:text-[#C9C3D6]">
          {event.description ||
            "More details for this event will be shared soon."}
        </p>
      </article>

      <aside className="min-w-0 lg:sticky lg:top-28">
        <Card className="gap-0 rounded-xl bg-white p-0 ring-[#E4E0EC] shadow-[0_1px_2px_rgba(27,15,53,0.05)] dark:bg-[#1B1526] dark:ring-[#3B2F4D]">
          <div className="px-5 py-6 sm:px-7 sm:py-7">
            <h2 className="text-[21px] font-bold tracking-tight text-[#1F1B2D] dark:text-white">
              Event details
            </h2>

            <dl className="mt-4 space-y-4">
              <DetailRow
                icon={CalendarDaysIcon}
                iconClassName="text-[#2B2440] dark:text-[#E9E2F7]"
                label="Date"
              >
                {event.displayDate}
              </DetailRow>

              <DetailRow
                icon={MapPinIcon}
                iconClassName="text-[#E0533F]"
                label="Location"
              >
                {event.location}
              </DetailRow>

              <DetailRow
                icon={TicketIcon}
                iconClassName="text-[#2B2440] dark:text-[#E9E2F7]"
                label="Event type"
              >
                {event.typeLabel}
              </DetailRow>

              <DetailRow
                icon={UserRoundIcon}
                iconClassName="text-[#2F80ED]"
                label="Organizer"
              >
                Organised by {event.organizer}
              </DetailRow>

              <DetailRow
                icon={UsersRoundIcon}
                iconClassName="text-[#F2A03D]"
                label="People joined"
              >
                {event.joinedCount}{" "}
                {event.joinedCount === 1 ? "person joined" : "people joined"}
              </DetailRow>
            </dl>

            <JoinEventButton
              eventId={event.id}
              initialJoined={isJoined}
              isSignedIn={isSignedIn}
            />
          </div>
        </Card>
      </aside>
    </div>
  )
}

function EventDetailsSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-8 xl:grid-cols-[minmax(0,1fr)_380px] xl:gap-10"
    >
      <div>
        <Skeleton className="aspect-[16/9] w-full rounded-xl bg-[#E2DDEB] sm:aspect-[2/1] dark:bg-[#2A2038]" />
        <Skeleton className="mt-6 h-10 w-3/4 bg-[#E2DDEB] dark:bg-[#2A2038]" />
        <div className="mt-5 space-y-3">
          <Skeleton className="h-5 w-full bg-[#E2DDEB] dark:bg-[#2A2038]" />
          <Skeleton className="h-5 w-11/12 bg-[#E2DDEB] dark:bg-[#2A2038]" />
        </div>
      </div>

      <div className="rounded-xl bg-white px-5 py-6 ring-1 ring-[#E4E0EC] sm:px-7 sm:py-7 dark:bg-[#1B1526] dark:ring-[#3B2F4D]">
        <Skeleton className="h-6 w-36 bg-[#E2DDEB] dark:bg-[#2A2038]" />
        <div className="mt-6 space-y-4">
          {Array.from({ length: 5 }, (_, row) => row).map((row) => (
            <Skeleton
              key={row}
              className="h-5 w-2/3 bg-[#E2DDEB] dark:bg-[#2A2038]"
            />
          ))}
        </div>
        <Skeleton className="mt-6 h-12 w-full rounded-lg bg-[#E2DDEB] dark:bg-[#2A2038]" />
        <Skeleton className="mt-3 h-4 w-52 bg-[#E2DDEB] dark:bg-[#2A2038]" />
      </div>
    </div>
  )
}

async function EventDetails({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  // Event data is read at request time, so keep this inside Suspense.
  await connection()

  const { id } = await params
  const requestHeaders = await headers()
  const [event, session] = await Promise.all([
    fetchUpcomingEvent(id),
    auth.api.getSession({ headers: requestHeaders }),
  ])

  if (!event) notFound()

  const user = session?.user ?? null
  // Start the button in the right state when the user reloads the page.
  const isJoined = user ? await isEventJoined(user.id, event.id) : false

  return (
    <EventDetailsContent
      event={event}
      isJoined={isJoined}
      isSignedIn={Boolean(user)}
    />
  )
}

const EventDetailsPage = ({
  params,
}: {
  params: Promise<{ id: string }>
}) => {
  return (
    <div className="min-h-full bg-[#F3F1F7] py-6 sm:py-8 lg:py-10 dark:bg-[#120E1B]">
      <div className="mx-auto w-full max-w-[1244px] px-4 sm:px-6 lg:px-8">
        <div className="mb-5 sm:mb-6">
          <Link href="/" className={backToHomeClassName}>
            <ChevronLeftIcon aria-hidden="true" className="size-4" />
            Back to home
          </Link>
        </div>

        <Suspense fallback={<EventDetailsSkeleton />}>
          <EventDetails params={params} />
        </Suspense>
      </div>
    </div>
  )
}

export default EventDetailsPage
