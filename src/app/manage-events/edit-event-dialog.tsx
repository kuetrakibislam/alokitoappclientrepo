"use client"

import * as React from "react"
import { addDays, format, parseISO, startOfToday } from "date-fns"
import { CalendarDaysIcon, CircleAlertIcon } from "lucide-react"

import { Alert, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

import type { UpcomingEvent } from "../upcoming-events/event-utils"

export type EventUpdateValues = {
  title: string
  type: string
  thumbnail?: string
  location: string
  date: string
  description: string
}

const eventTypes = [
  { value: "donation", label: "Donation" },
  { value: "cleanup", label: "Cleanup" },
  { value: "tree-plantation", label: "Tree Plantation" },
  { value: "health-camp", label: "Health Camp" },
  { value: "food-drive", label: "Food Drive" },
  { value: "other", label: "Other" },
] as const

type FormValues = {
  title: string
  type: string
  thumbnail: string
  location: string
  description: string
}

type FormErrors = Partial<Record<keyof FormValues | "date", string>>

const fieldSurfaceClassName =
  "rounded-lg border-[#E4E0EC] bg-white px-3.5 text-sm text-[#24243A] shadow-[0_1px_2px_rgba(27,15,53,0.04)] placeholder:text-[#9A95A8] focus-visible:border-[#6D4BB8] focus-visible:ring-[#6D4BB8]/25 dark:border-[#3B2F4D] dark:bg-[#241B33] dark:text-[#F3EFFA] dark:placeholder:text-[#8E86A3]"

const fieldClassName = cn("h-11", fieldSurfaceClassName)

export function EditEventDialog({
  event,
  open,
  onOpenChange,
  onSave,
}: {
  event: UpcomingEvent
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (values: EventUpdateValues) => Promise<string | null>
}) {
  const [values, setValues] = React.useState<FormValues>({
    title: event.title,
    type: eventTypes.some((type) => type.value === event.type)
      ? event.type
      : "other",
    thumbnail: event.thumbnail ?? "",
    location: event.location,
    description: event.description,
  })
  const [date, setDate] = React.useState<Date | undefined>(() =>
    event.date ? parseISO(event.date) : undefined
  )
  const [dateOpen, setDateOpen] = React.useState(false)
  const [today, setToday] = React.useState<Date>()
  const [errors, setErrors] = React.useState<FormErrors>({})
  const [saving, setSaving] = React.useState(false)
  const [saveError, setSaveError] = React.useState<string | null>(null)

  function updateField(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))

    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }))
    }
  }

  function handleDateOpenChange(nextOpen: boolean) {
    if (nextOpen) setToday(startOfToday())
    setDateOpen(nextOpen)
  }

  function updateDate(nextDate: Date | undefined) {
    setDate(nextDate)

    if (errors.date) {
      setErrors((current) => ({ ...current, date: undefined }))
    }
  }

  function validate() {
    const nextErrors: FormErrors = {}
    const thumbnail = values.thumbnail.trim()

    if (!values.title.trim()) {
      nextErrors.title = "Please enter an event title."
    }

    if (!values.type) {
      nextErrors.type = "Please choose an event type."
    }

    if (thumbnail && !/^https?:\/\/\S+$/i.test(thumbnail)) {
      nextErrors.thumbnail =
        "Enter a valid URL starting with http:// or https://."
    }

    if (!values.location.trim()) {
      nextErrors.location = "Please enter the event location."
    }

    if (!date) {
      nextErrors.date = "Please pick a date for your event."
    } else if (date < startOfToday()) {
      nextErrors.date = "The event date cannot be in the past."
    }

    if (!values.description.trim()) {
      nextErrors.description =
        "Tell people what to bring and where to meet."
    }

    return nextErrors
  }

  async function handleSubmit(submitEvent: React.FormEvent<HTMLFormElement>) {
    submitEvent.preventDefault()

    const nextErrors = validate()
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0 || !date || saving) {
      return
    }

    setSaving(true)
    setSaveError(null)

    const message = await onSave({
      title: values.title.trim(),
      type: values.type,
      thumbnail: values.thumbnail.trim() || undefined,
      location: values.location.trim(),
      date: format(date, "yyyy-MM-dd"),
      description: values.description.trim(),
    })

    setSaving(false)

    if (message) {
      setSaveError(message)
      return
    }

    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-[#1F1B2D] dark:text-white">
            Edit event
          </DialogTitle>
          <DialogDescription>
            Update the event details and save your changes.
          </DialogDescription>
        </DialogHeader>

        <form noValidate onSubmit={handleSubmit} className="grid gap-4">
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="edit-event-title"
              className="text-sm font-semibold text-[#24243A] dark:text-[#E7E1F2]"
            >
              Event title
            </Label>
            <Input
              id="edit-event-title"
              name="title"
              value={values.title}
              onChange={(changeEvent) =>
                updateField("title", changeEvent.target.value)
              }
              placeholder="Winter Clothes Distribution"
              autoComplete="off"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={
                errors.title ? "edit-event-title-error" : undefined
              }
              className={fieldClassName}
            />
            {errors.title ? (
              <p
                id="edit-event-title-error"
                className="text-xs text-destructive"
              >
                {errors.title}
              </p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="edit-event-type"
                className="text-sm font-semibold text-[#24243A] dark:text-[#E7E1F2]"
              >
                Event type
              </Label>
              <Select
                items={eventTypes}
                value={values.type}
                onValueChange={(value) => updateField("type", value ?? "")}
              >
                <SelectTrigger
                  id="edit-event-type"
                  aria-invalid={Boolean(errors.type)}
                  aria-describedby={
                    errors.type ? "edit-event-type-error" : undefined
                  }
                  className={cn(
                    fieldClassName,
                    "w-full justify-between py-0 pr-3.5 pl-3.5 data-[size=default]:h-11"
                  )}
                >
                  <SelectValue placeholder="Select a type" />
                </SelectTrigger>
                <SelectContent
                  align="start"
                  alignItemWithTrigger={false}
                  className="min-w-(--anchor-width)"
                >
                  {eventTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.type ? (
                <p
                  id="edit-event-type-error"
                  className="text-xs text-destructive"
                >
                  {errors.type}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="text-sm font-semibold text-[#24243A] dark:text-[#E7E1F2]">
                Event date
              </Label>
              <Popover open={dateOpen} onOpenChange={handleDateOpenChange}>
                <PopoverTrigger
                  id="edit-event-date"
                  aria-invalid={Boolean(errors.date)}
                  aria-describedby={
                    errors.date ? "edit-event-date-error" : undefined
                  }
                  className={cn(
                    fieldClassName,
                    "flex w-full items-center justify-start gap-2 text-left font-normal"
                  )}
                >
                  <CalendarDaysIcon
                    className="size-4 shrink-0 text-[#6B6478] dark:text-[#9A92AD]"
                    aria-hidden="true"
                  />
                  <span
                    className={
                      date
                        ? "truncate text-[#24243A] dark:text-[#F3EFFA]"
                        : "truncate text-[#9A95A8] dark:text-[#8E86A3]"
                    }
                  >
                    {date ? format(date, "d MMM yyyy") : "Pick a date"}
                  </span>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={(selected) => {
                      updateDate(selected)
                      setDateOpen(false)
                    }}
                    defaultMonth={date ?? (today ? addDays(today, 1) : undefined)}
                    startMonth={today}
                    disabled={today ? { before: today } : undefined}
                    autoFocus
                  />
                </PopoverContent>
              </Popover>
              {errors.date ? (
                <p
                  id="edit-event-date-error"
                  className="text-xs text-destructive"
                >
                  {errors.date}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="edit-event-thumbnail"
              className="text-sm font-semibold text-[#24243A] dark:text-[#E7E1F2]"
            >
              Thumbnail image URL{" "}
              <span className="font-normal text-[#8A849B]">(optional)</span>
            </Label>
            <Input
              id="edit-event-thumbnail"
              name="thumbnail"
              type="url"
              value={values.thumbnail}
              onChange={(changeEvent) =>
                updateField("thumbnail", changeEvent.target.value)
              }
              placeholder="https://..."
              autoComplete="off"
              aria-invalid={Boolean(errors.thumbnail)}
              aria-describedby={
                errors.thumbnail ? "edit-event-thumbnail-error" : undefined
              }
              className={fieldClassName}
            />
            {errors.thumbnail ? (
              <p
                id="edit-event-thumbnail-error"
                className="text-xs text-destructive"
              >
                {errors.thumbnail}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="edit-event-location"
              className="text-sm font-semibold text-[#24243A] dark:text-[#E7E1F2]"
            >
              Location
            </Label>
            <Input
              id="edit-event-location"
              name="location"
              value={values.location}
              onChange={(changeEvent) =>
                updateField("location", changeEvent.target.value)
              }
              placeholder="Mirpur 10, Dhaka"
              autoComplete="off"
              aria-invalid={Boolean(errors.location)}
              aria-describedby={
                errors.location ? "edit-event-location-error" : undefined
              }
              className={fieldClassName}
            />
            {errors.location ? (
              <p
                id="edit-event-location-error"
                className="text-xs text-destructive"
              >
                {errors.location}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="edit-event-description"
              className="text-sm font-semibold text-[#24243A] dark:text-[#E7E1F2]"
            >
              Description
            </Label>
            <Textarea
              id="edit-event-description"
              name="description"
              rows={4}
              value={values.description}
              onChange={(changeEvent) =>
                updateField("description", changeEvent.target.value)
              }
              placeholder="Tell people what to bring and where to meet..."
              aria-invalid={Boolean(errors.description)}
              aria-describedby={
                errors.description ? "edit-event-description-error" : undefined
              }
              className={cn(fieldSurfaceClassName, "min-h-24 resize-y py-3")}
            />
            {errors.description ? (
              <p
                id="edit-event-description-error"
                className="text-xs text-destructive"
              >
                {errors.description}
              </p>
            ) : null}
          </div>

          {saveError ? (
            <Alert
              variant="destructive"
              className="border-destructive/30 bg-destructive/5"
            >
              <CircleAlertIcon />
              <AlertTitle>{saveError}</AlertTitle>
            </Alert>
          ) : null}

          <DialogFooter className="-mx-4 -mb-4 mt-1">
            <DialogClose render={<Button type="button" variant="outline" />}>
              Cancel
            </DialogClose>
            <Button
              type="submit"
              disabled={saving}
              className="border-[#4B2F87] bg-[#4B2F87] text-white hover:bg-[#3B1F6B] focus-visible:border-[#6D4BB8] focus-visible:ring-[#6D4BB8]/30 dark:border-[#A98BEA] dark:bg-[#A98BEA] dark:text-[#1B1526] dark:hover:bg-[#C9B6F5]"
            >
              {saving ? "Saving..." : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
