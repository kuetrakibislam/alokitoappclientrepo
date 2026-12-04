"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { addDays, format, startOfToday } from "date-fns"
import { CheckIcon } from "lucide-react"

import { Alert, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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

export function CreateEventForm() {
  const router = useRouter()
  // Computed on demand so the current date isn't read during prerendering.
  const [today, setToday] = React.useState<Date>()
  const [values, setValues] = React.useState<FormValues>({
    title: "",
    type: "donation",
    thumbnail: "",
    location: "",
    description: "",
  })
  const [date, setDate] = React.useState<Date | undefined>()
  const [dateOpen, setDateOpen] = React.useState(false)
  const [errors, setErrors] = React.useState<FormErrors>({})
  const [created, setCreated] = React.useState(false)
  const redirectTimeout = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  )
  const publishCardRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    return () => {
      if (redirectTimeout.current) clearTimeout(redirectTimeout.current)
    }
  }, [])

  function updateField(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))

    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }))
    }
  }

  function updateDate(nextDate: Date | undefined) {
    setDate(nextDate)

    if (errors.date) {
      setErrors((current) => ({ ...current, date: undefined }))
    }
  }

  function handleDateOpenChange(open: boolean) {
    if (open) setToday(startOfToday())
    setDateOpen(open)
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

    if (!thumbnail) {
      nextErrors.thumbnail = "Please add a thumbnail image URL."
    } else if (!/^https?:\/\/\S+$/i.test(thumbnail)) {
      nextErrors.thumbnail =
        "Enter a valid URL starting with http:// or https://."
    }

    if (!values.location.trim()) {
      nextErrors.location = "Please enter the event location."
    }

    if (!date) {
      nextErrors.date = "Please pick a date for your event."
    } else if (date < addDays(today ?? startOfToday(), 1)) {
      nextErrors.date = "The event date must be in the future."
    }

    if (!values.description.trim()) {
      nextErrors.description =
        "Tell people what to bring and where to meet."
    }

    return nextErrors
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const res = await fetch(process.env.SERVER_API_URL + "/create-event", {
      method : "POST",    //post method  সেটা বলা লাগবে
      headers: {
        "Content-Type": "application/json",  // হেডার এর মধ্যে বলতে হবে JSon type এর ডাটা পাঠানো হবে
      },
      body : JSON.stringify({
        ...values,
        date: date ? format(date, "yyyy-MM-dd") : undefined,
      })  // ডাটা গুলোকে stringify করে body তে করে ডাটা পাঠানো হবে
    })

    const data = res.json(); // ব্যাকএন্ড থেকে যে রেসপন্স টা আসবে
    console.log(data); 

    if (created) return

    const nextErrors = validate()
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setCreated(true)
    publishCardRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    })

    redirectTimeout.current = setTimeout(() => {
      router.push("/#upcoming-events")
    }, 2400)
  }

  return (
    <div className="min-h-full bg-[#EEEAF4] py-8 sm:py-10 lg:py-14 dark:bg-[#120E1B]">
      <div className="mx-auto w-full max-w-[1040px] px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#1F1B2D] sm:text-[2rem] dark:text-white">
          Create an event
        </h1>

        <div className="mt-6 grid items-start gap-8 lg:mt-7 lg:grid-cols-[minmax(0,560px)_minmax(0,320px)] lg:gap-10 xl:gap-16">
          <form
            noValidate
            onSubmit={handleSubmit}
            className="flex w-full flex-col gap-4"
          >
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="event-title"
                className="text-sm font-semibold text-[#24243A] dark:text-[#E7E1F2]"
              >
                Event title
              </Label>
              <Input
                id="event-title"
                name="title"
                value={values.title}
                onChange={(event) => updateField("title", event.target.value)}
                placeholder="Winter Clothes Distribution"
                autoComplete="off"
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? "event-title-error" : undefined}
                className={fieldClassName}
              />
              {errors.title ? (
                <p
                  id="event-title-error"
                  className="text-xs text-destructive"
                >
                  {errors.title}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="event-type"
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
                  id="event-type"
                  aria-invalid={Boolean(errors.type)}
                  aria-describedby={
                    errors.type ? "event-type-error" : undefined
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
                <p id="event-type-error" className="text-xs text-destructive">
                  {errors.type}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="event-thumbnail"
                className="text-sm font-semibold text-[#24243A] dark:text-[#E7E1F2]"
              >
                Thumbnail image URL
              </Label>
              <Input
                id="event-thumbnail"
                name="thumbnail"
                type="url"
                value={values.thumbnail}
                onChange={(event) =>
                  updateField("thumbnail", event.target.value)
                }
                placeholder="https://..."
                autoComplete="off"
                aria-invalid={Boolean(errors.thumbnail)}
                aria-describedby={
                  errors.thumbnail ? "event-thumbnail-error" : undefined
                }
                className={fieldClassName}
              />
              {errors.thumbnail ? (
                <p
                  id="event-thumbnail-error"
                  className="text-xs text-destructive"
                >
                  {errors.thumbnail}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="event-location"
                className="text-sm font-semibold text-[#24243A] dark:text-[#E7E1F2]"
              >
                Location
              </Label>
              <Input
                id="event-location"
                name="location"
                value={values.location}
                onChange={(event) =>
                  updateField("location", event.target.value)
                }
                placeholder="Mirpur 10, Dhaka"
                autoComplete="off"
                aria-invalid={Boolean(errors.location)}
                aria-describedby={
                  errors.location ? "event-location-error" : undefined
                }
                className={fieldClassName}
              />
              {errors.location ? (
                <p
                  id="event-location-error"
                  className="text-xs text-destructive"
                >
                  {errors.location}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="event-date"
                className="text-sm font-semibold text-[#24243A] dark:text-[#E7E1F2]"
              >
                Event date
              </Label>
              <Popover open={dateOpen} onOpenChange={handleDateOpenChange}>
                <PopoverTrigger
                  id="event-date"
                  aria-invalid={Boolean(errors.date)}
                  aria-describedby={
                    errors.date ? "event-date-error" : undefined
                  }
                  className={cn(
                    fieldClassName,
                    "flex w-full items-center justify-start gap-2 text-left font-normal"
                  )}
                >
                  <span aria-hidden="true" className="text-base leading-none">
                    📅
                  </span>
                  <span
                    className={
                      date
                        ? "text-[#24243A] dark:text-[#F3EFFA]"
                        : "text-[#9A95A8] dark:text-[#8E86A3]"
                    }
                  >
                    {date ? format(date, "PPP") : "Pick a future date"}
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
                    defaultMonth={
                      date ?? (today ? addDays(today, 1) : undefined)
                    }
                    startMonth={today}
                    disabled={
                      today ? { before: addDays(today, 1) } : undefined
                    }
                    autoFocus
                  />
                </PopoverContent>
              </Popover>
              {errors.date ? (
                <p id="event-date-error" className="text-xs text-destructive">
                  {errors.date}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="event-description"
                className="text-sm font-semibold text-[#24243A] dark:text-[#E7E1F2]"
              >
                Description
              </Label>
              <Textarea
                id="event-description"
                name="description"
                rows={1}
                value={values.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                placeholder="Tell people what to bring and where to meet..."
                aria-invalid={Boolean(errors.description)}
                aria-describedby={
                  errors.description ? "event-description-error" : undefined
                }
                className={cn(
                  fieldSurfaceClassName,
                  "min-h-11 resize-none overflow-hidden py-3 leading-5 field-sizing-content"
                )}
              />
              {errors.description ? (
                <p
                  id="event-description-error"
                  className="text-xs text-destructive"
                >
                  {errors.description}
                </p>
              ) : null}
            </div>

            <Button
              type="submit"
              className="mt-1 h-11 w-full rounded-lg bg-[#4B2F87] text-sm font-semibold text-white shadow-[0_1px_2px_rgba(27,15,53,0.08)] hover:bg-[#3B1F6B] focus-visible:border-[#6D4BB8] focus-visible:ring-[#6D4BB8]/30 dark:bg-[#A98BEA] dark:text-[#1B1526] dark:hover:bg-[#C9B6F5]"
            >
              Create event
            </Button>
          </form>

          <aside ref={publishCardRef} className="w-full lg:sticky lg:top-28">
            <Card className="gap-3 py-5 ring-[#E7E2F0] shadow-[0_1px_3px_rgba(27,15,53,0.06)] dark:bg-[#1B1526] dark:ring-[#3B2F4D]">
              <CardHeader>
                <CardTitle className="text-base font-semibold text-[#1F1B2D] dark:text-white">
                  Before you publish
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-disc space-y-1.5 pl-4 text-sm leading-5 text-[#3F3B4D] dark:text-[#C9C3D6]">
                  <li>Date must be in the future</li>
                  <li>All fields are required</li>
                  <li>You can edit or delete later from Manage Events</li>
                </ul>

                {created ? (
                  <Alert className="mt-4 border-[#BFE7CD] bg-[#DAF2E3] text-[#1C5C37] dark:border-[#2C5A3F] dark:bg-[#163A25] dark:text-[#A7E3BF]">
                    <CheckIcon />
                    <AlertTitle className="text-sm leading-5">
                      Event created. Taking you to Upcoming Events...
                    </AlertTitle>
                  </Alert>
                ) : null}
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  )
}
