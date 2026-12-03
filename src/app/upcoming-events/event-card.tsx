"use client"

import Link from "next/link"
import { CalendarDaysIcon, MapPinIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

import { getEventThumbnailStyle, type UpcomingEvent } from "./event-utils"

const viewButtonClassName =
  "mt-3 h-8 w-fit rounded-lg border-[#4B2F87] bg-[#4B2F87] px-4 text-sm font-medium text-white hover:bg-[#3B1F6B] focus-visible:border-[#6D4BB8] focus-visible:ring-[#6D4BB8]/30 dark:border-[#A98BEA] dark:bg-[#A98BEA] dark:text-[#1B1526] dark:hover:bg-[#C9B6F5]"

export function EventCard({ event }: { event: UpcomingEvent }) {
  return (
    <Card className="h-full gap-0 rounded-xl bg-white p-2.5 ring-[#E4E0EC] shadow-[0_1px_2px_rgba(27,15,53,0.05)] transition-shadow duration-200 hover:shadow-[0_10px_28px_rgba(27,15,53,0.12)] dark:bg-[#1B1526] dark:ring-[#3B2F4D]">
      <div
        className={cn(
          "relative aspect-[357/128] w-full overflow-hidden rounded-lg bg-[#D9D3E6] dark:bg-[#2A2038]",
          event.gradient
        )}
        style={getEventThumbnailStyle(event.thumbnail)}
      >
        <span className="absolute bottom-3 left-3 text-xs font-medium text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]">
          {event.typeLabel}
        </span>
      </div>

      <div className="flex flex-1 flex-col px-1 pt-3">
        <h2 className="line-clamp-1 text-[18px] font-bold leading-snug tracking-tight text-[#1F1B2D] dark:text-white">
          {event.title}
        </h2>

        <p className="mt-2 flex min-w-0 items-center gap-1.5 text-sm text-[#4A4560] dark:text-[#C9C3D6]">
          <MapPinIcon
            className="size-3.5 shrink-0 text-[#E0533F]"
            aria-hidden="true"
          />
          <span className="truncate">{event.location}</span>
        </p>

        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-sm text-[#4A4560] dark:text-[#C9C3D6]">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDaysIcon
              className="size-3.5 shrink-0 text-[#6B6478] dark:text-[#9A92AD]"
              aria-hidden="true"
            />
            {event.displayDate}
          </span>
          <span
            aria-hidden="true"
            className="text-[#B8B1C6] dark:text-[#5D5470]"
          >
            •
          </span>
          <Badge className="h-[22px] rounded-full border-transparent bg-[#FDE7DC] px-2.5 text-[11px] font-medium text-[#B45309] hover:bg-[#FDE7DC] dark:bg-[#4A2A1C] dark:text-[#F5B27A] dark:hover:bg-[#4A2A1C]">
            {event.typeLabel}
          </Badge>
        </div>

        <Link
          href={`/upcoming-events/${encodeURIComponent(event.id)}`}
          className={cn(buttonVariants(), viewButtonClassName)}
        >
          View event
        </Link>
      </div>
    </Card>
  )
}
