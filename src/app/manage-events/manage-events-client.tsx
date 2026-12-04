"use client"

import * as React from "react"
import Link from "next/link"
import { format, parseISO } from "date-fns"
import { CalendarX2Icon, Trash2Icon } from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

import {
  getEventTypeMeta,
  normalizeEventType,
  type UpcomingEvent,
} from "../upcoming-events/event-utils"
import { EventThumbnail } from "../upcoming-events/event-thumbnail"
import { EditEventDialog, type EventUpdateValues } from "./edit-event-dialog"

const updateButtonClassName =
  "h-9 rounded-lg border-[#4B2F87]/45 bg-white px-5 text-sm font-semibold text-[#3B2A87] hover:bg-[#4B2F87]/5 hover:text-[#3B2A87] focus-visible:border-[#6D4BB8] focus-visible:ring-[#6D4BB8]/30 dark:border-[#A98BEA]/45 dark:bg-transparent dark:text-[#C9B6F5] dark:hover:bg-white/5"

const deleteButtonClassName =
  "h-9 rounded-lg border-[#D9444E] bg-[#D9444E] px-5 text-sm font-semibold text-white hover:bg-[#C93640] focus-visible:border-[#C93640] focus-visible:ring-[#D9444E]/30 dark:border-[#E36A72] dark:bg-[#E36A72] dark:text-[#25131A] dark:hover:bg-[#EF858C]"

function isDemoEvent(event: UpcomingEvent) {
  return event.id.startsWith("demo-")
}

function sortByDate(events: UpcomingEvent[]) {
  return [...events].sort((first, second) =>
    (first.date || "9999-12-31").localeCompare(second.date || "9999-12-31")
  )
}

function buildUpdatedEvent(
  event: UpcomingEvent,
  values: EventUpdateValues
): UpcomingEvent {
  const type = normalizeEventType(values.type)
  const meta = getEventTypeMeta(type)
  const date = parseISO(values.date)

  return {
    ...event,
    title: values.title,
    type,
    typeLabel: meta.label,
    gradient: meta.gradient,
    location: values.location,
    description: values.description,
    thumbnail: values.thumbnail,
    date: values.date,
    displayDate: Number.isNaN(date.getTime())
      ? "Date TBA"
      : format(date, "d MMM yyyy"),
  }
}

export function ManageEventsClient({
  initialEvents,
  eventsApiUrl,
}: {
  initialEvents: UpcomingEvent[]
  eventsApiUrl: string
}) {
  const [events, setEvents] = React.useState(() => sortByDate(initialEvents))
  const [editingEvent, setEditingEvent] = React.useState<UpcomingEvent | null>(
    null
  )
  const [deleteTarget, setDeleteTarget] = React.useState<UpcomingEvent | null>(
    null
  )
  const [deleting, setDeleting] = React.useState(false)
  const [deleteError, setDeleteError] = React.useState<string | null>(null)

  async function handleSave(values: EventUpdateValues) {
    if (!editingEvent) return "No event is selected."

    const eventId = editingEvent.id

    if (!isDemoEvent(editingEvent)) {
      try {
        const response = await fetch(
          `${eventsApiUrl}/${encodeURIComponent(eventId)}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...values,
              thumbnail: values.thumbnail ?? "",
            }),
          }
        )

        if (!response.ok) {
          return `Could not update the event (${response.status}). Please try again.`
        }
      } catch {
        return "Could not reach the events server. Please try again."
      }
    }

    const updatedEvent = buildUpdatedEvent(editingEvent, values)

    setEvents((current) =>
      sortByDate(
        current.map((event) =>
          event.id === eventId ? updatedEvent : event
        )
      )
    )

    return null
  }

  function requestDelete(event: UpcomingEvent) {
    setDeleteError(null)
    setDeleteTarget(event)
  }

  async function handleDelete() {
    if (!deleteTarget || deleting) return

    const eventId = deleteTarget.id
    setDeleting(true)
    setDeleteError(null)

    if (!isDemoEvent(deleteTarget)) {
      try {
        const response = await fetch(
          `${eventsApiUrl}/${encodeURIComponent(eventId)}`,
          { method: "DELETE" }
        )

        if (!response.ok) {
          setDeleteError(
            `Could not delete the event (${response.status}). Please try again.`
          )
          setDeleting(false)
          return
        }
      } catch {
        setDeleteError("Could not reach the events server. Please try again.")
        setDeleting(false)
        return
      }
    }

    setEvents((current) => current.filter((event) => event.id !== eventId))
    setDeleting(false)
    setDeleteTarget(null)
  }

  return (
    <>
      {events.length > 0 ? (
        <>
          <div className="mt-6 hidden overflow-hidden rounded-xl border border-[#E4E0EC] bg-white shadow-[0_1px_2px_rgba(27,15,53,0.04)] md:block dark:border-[#3B2F4D] dark:bg-[#1B1526]">
            <Table className="min-w-[720px]">
              <TableHeader>
                <TableRow className="border-[#E9E5F0] hover:bg-transparent dark:border-[#3B2F4D]">
                  <TableHead className="h-14 pl-6 text-sm font-semibold text-[#5F5A70] dark:text-[#B9B2C8]">
                    Event
                  </TableHead>
                  <TableHead className="h-14 w-[190px] text-sm font-semibold text-[#5F5A70] dark:text-[#B9B2C8]">
                    Date
                  </TableHead>
                  <TableHead className="h-14 w-[140px] text-sm font-semibold text-[#5F5A70] dark:text-[#B9B2C8]">
                    Joined
                  </TableHead>
                  <TableHead className="h-14 w-[220px] text-sm font-semibold text-[#5F5A70] dark:text-[#B9B2C8]">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {events.map((event) => (
                  <TableRow
                    key={event.id}
                    className="border-[#E9E5F0] hover:bg-[#FAF9FC] dark:border-[#3B2F4D] dark:hover:bg-[#241B33]/60"
                  >
                    <TableCell className="py-5 pl-6">
                      <div className="flex min-w-0 items-center gap-4">
                        <EventThumbnail
                          src={event.thumbnail}
                          alt=""
                          gradient={event.gradient}
                          className="h-11 w-16 shrink-0 rounded-lg"
                        />
                        <span className="truncate text-base font-semibold text-[#1F1B2D] dark:text-white">
                          {event.title}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-[15px] text-[#3F3B4D] dark:text-[#C9C3D6]">
                      {event.displayDate}
                    </TableCell>
                    <TableCell className="text-[15px] text-[#3F3B4D] dark:text-[#C9C3D6]">
                      {event.joinedCount}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          aria-label={`Update ${event.title}`}
                          onClick={() => setEditingEvent(event)}
                          className={updateButtonClassName}
                        >
                          Update
                        </Button>
                        <Button
                          type="button"
                          aria-label={`Delete ${event.title}`}
                          onClick={() => requestDelete(event)}
                          className={deleteButtonClassName}
                        >
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="mt-6 space-y-3 md:hidden">
            {events.map((event) => (
              <Card
                key={event.id}
                className="gap-0 rounded-xl bg-white p-4 ring-[#E4E0EC] shadow-[0_1px_2px_rgba(27,15,53,0.05)] dark:bg-[#1B1526] dark:ring-[#3B2F4D]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <EventThumbnail
                    src={event.thumbnail}
                    alt=""
                    gradient={event.gradient}
                    className="h-12 w-[70px] shrink-0 rounded-lg"
                  />
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-semibold text-[#1F1B2D] dark:text-white">
                      {event.title}
                    </h2>
                    <p className="mt-1 text-sm text-[#5F5A70] dark:text-[#B9B2C8]">
                      {event.displayDate}
                      <span aria-hidden="true" className="px-1.5">
                        •
                      </span>
                      {event.joinedCount} joined
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    aria-label={`Update ${event.title}`}
                    onClick={() => setEditingEvent(event)}
                    className={cn(updateButtonClassName, "w-full")}
                  >
                    Update
                  </Button>
                  <Button
                    type="button"
                    aria-label={`Delete ${event.title}`}
                    onClick={() => requestDelete(event)}
                    className={cn(deleteButtonClassName, "w-full")}
                  >
                    Delete
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </>
      ) : (
        <Empty className="mt-6 rounded-xl border border-dashed border-[#D8D2E4] bg-white/70 py-14 dark:border-[#3B2F4D] dark:bg-[#1B1526]/70">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CalendarX2Icon />
            </EmptyMedia>
            <EmptyTitle className="text-base font-semibold text-[#1F1B2D] dark:text-white">
              No events to manage
            </EmptyTitle>
            <EmptyDescription>
              Events you create will appear here so you can update or delete
              them.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link
              href="/create-event"
              className={cn(
                buttonVariants(),
                "border-[#4B2F87] bg-[#4B2F87] text-white hover:bg-[#3B1F6B] dark:border-[#A98BEA] dark:bg-[#A98BEA] dark:text-[#1B1526] dark:hover:bg-[#C9B6F5]"
              )}
            >
              Create event
            </Link>
          </EmptyContent>
        </Empty>
      )}

      {editingEvent ? (
        <EditEventDialog
          key={editingEvent.id}
          event={editingEvent}
          open
          onOpenChange={(open) => {
            if (!open) setEditingEvent(null)
          }}
          onSave={handleSave}
        />
      ) : null}

      {deleteTarget ? (
        <AlertDialog
          open
          onOpenChange={(open) => {
            if (!open && !deleting) {
              setDeleteTarget(null)
              setDeleteError(null)
            }
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogMedia className="bg-destructive/10 text-destructive">
                <Trash2Icon />
              </AlertDialogMedia>
              <AlertDialogTitle>Delete event?</AlertDialogTitle>
              <AlertDialogDescription>
                &ldquo;{deleteTarget.title}&rdquo; will be permanently deleted.
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>

            {deleteError ? (
              <p className="text-sm text-destructive">{deleteError}</p>
            ) : null}

            <AlertDialogFooter>
              <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className={cn(deleteButtonClassName, "h-8 px-4")}
              >
                {deleting ? "Deleting..." : "Delete event"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : null}
    </>
  )
}
