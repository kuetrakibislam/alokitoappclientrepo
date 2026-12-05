import type { Metadata } from "next"

import { RequireAuth } from "@/components/require-auth"

import { CreateEventForm } from "./create-event-form"

export const metadata: Metadata = {
  title: "Create an event | Alokito",
  description:
    "Publish a community service event and invite volunteers to join you.",
}

export default function AddEventPage() {
  return (
    <RequireAuth>
      <CreateEventForm />
    </RequireAuth>
  )
}
