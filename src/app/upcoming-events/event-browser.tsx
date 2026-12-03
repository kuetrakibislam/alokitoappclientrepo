"use client"

import * as React from "react"
import { SearchXIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

import { EventGrid } from "./event-grid"
import {
  EVENT_TYPE_OPTIONS,
  filterUpcomingEvents,
  type UpcomingEvent,
} from "./event-utils"

const fieldClassName =
  "h-10 rounded-lg border-[#E4E0EC] bg-white px-3 text-sm text-[#24243A] shadow-[0_1px_2px_rgba(27,15,53,0.04)] placeholder:text-[#9A95A8] focus-visible:border-[#6D4BB8] focus-visible:ring-[#6D4BB8]/25 dark:border-[#3B2F4D] dark:bg-[#241B33] dark:text-[#F3EFFA] dark:placeholder:text-[#8E86A3]"

export function EventBrowser({ events }: { events: UpcomingEvent[] }) {
  const [query, setQuery] = React.useState("")
  const [typeFilter, setTypeFilter] = React.useState("all")

  const visibleEvents = filterUpcomingEvents(events, query, typeFilter)

  function clearFilters() {
    setQuery("")
    setTypeFilter("all")
  }

  return (
    <>
      <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center">
        <label htmlFor="event-search" className="sr-only">
          Search events by title or place
        </label>
        <Input
          id="event-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by title or place"
          autoComplete="off"
          className={cn(fieldClassName, "w-full sm:max-w-[262px]")}
        />

        <Select
          items={EVENT_TYPE_OPTIONS}
          value={typeFilter}
          onValueChange={(value) => setTypeFilter(value ?? "all")}
        >
          <SelectTrigger
            aria-label="Filter events by type"
            className={cn(
              fieldClassName,
              "w-full justify-between data-[size=default]:h-10 sm:w-[170px]"
            )}
          >
            <SelectValue placeholder="All types" />
          </SelectTrigger>
          <SelectContent
            align="start"
            alignItemWithTrigger={false}
            className="min-w-(--anchor-width)"
          >
            {EVENT_TYPE_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {visibleEvents.length > 0 ? (
        <EventGrid events={visibleEvents} className="mt-5" />
      ) : (
        <Empty className="mt-5 border border-dashed border-[#D8D2E4] bg-white/70 py-14 dark:border-[#3B2F4D] dark:bg-[#1B1526]/70">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchXIcon />
            </EmptyMedia>
            <EmptyTitle className="text-base font-semibold text-[#1F1B2D] dark:text-white">
              No events found
            </EmptyTitle>
            <EmptyDescription>
              Try a different search term or event type.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              variant="outline"
              onClick={clearFilters}
              className="border-[#D8D2E4] text-[#3B2A6B] dark:border-[#3B2F4D] dark:text-[#D8D2E6]"
            >
              Clear filters
            </Button>
          </EmptyContent>
        </Empty>
      )}
    </>
  )
}
