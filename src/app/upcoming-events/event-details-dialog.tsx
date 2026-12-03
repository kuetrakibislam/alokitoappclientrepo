"use client"

import * as React from "react"
import { CalendarDaysIcon, MapPinIcon } from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

import { getEventThumbnailStyle, type UpcomingEvent } from "./event-utils"

export function EventDetailsDialog({
  event,
  open,
  onOpenChange,
}: {
  event: UpcomingEvent | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md"
      >
        {event ? (
          <>
            <div
              className={cn(
                "relative -mx-4 -mt-4 h-28 bg-[#D9D3E6] dark:bg-[#2A2038]",
                event.gradient
              )}
              style={getEventThumbnailStyle(event.thumbnail)}
            >
              <span className="absolute bottom-3 left-4 text-xs font-medium text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]">
                {event.typeLabel}
              </span>
            </div>

            <DialogHeader>
              <DialogTitle className="text-lg font-bold text-[#1F1B2D] dark:text-white">
                {event.title}
              </DialogTitle>
              <DialogDescription>{event.typeLabel} event</DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-2 text-sm text-[#3F3B4D] dark:text-[#C9C3D6]">
              <p className="flex items-start gap-2">
                <MapPinIcon
                  className="mt-0.5 size-4 shrink-0 text-[#E0533F]"
                  aria-hidden="true"
                />
                <span>{event.location}</span>
              </p>
              <p className="flex items-start gap-2">
                <CalendarDaysIcon
                  className="mt-0.5 size-4 shrink-0 text-[#6B6478] dark:text-[#9A92AD]"
                  aria-hidden="true"
                />
                <span>{event.displayDate}</span>
              </p>
            </div>

            {event.description ? (
              <p className="text-sm leading-6 text-[#4A4560] dark:text-[#C9C3D6]">
                {event.description}
              </p>
            ) : null}

            <DialogFooter showCloseButton />
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
