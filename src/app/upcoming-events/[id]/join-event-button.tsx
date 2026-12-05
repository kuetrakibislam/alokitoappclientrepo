"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { CheckIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

const joinButtonClassName =
  "mt-6 h-12 w-full rounded-lg border-[#3B2A87] bg-[#3B2A87] text-base font-semibold text-white hover:bg-[#31216F] focus-visible:border-[#6D4BB8] focus-visible:ring-[#6D4BB8]/30 disabled:opacity-100 dark:border-[#A98BEA] dark:bg-[#A98BEA] dark:text-[#1B1526] dark:hover:bg-[#C9B6F5]"

export function JoinEventButton({
  eventId,
  initialJoined,
  isSignedIn,
}: {
  eventId: string
  initialJoined: boolean
  isSignedIn: boolean
}) {
  const router = useRouter()
  const [isJoined, setIsJoined] = React.useState(initialJoined)
  const [isJoining, setIsJoining] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  async function handleJoin() {
    if (isJoined || isJoining) return

    // Joining requires an account, so send signed-out visitors to sign in.
    if (!isSignedIn) {
      router.push("/signin")
      return
    }

    setIsJoining(true)
    setError(null)

    try {
      const response = await fetch("/api/joined-events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // The API route reads the user from the session; only the event id is
        // sent from the browser.
        body: JSON.stringify({ eventId }),
      })

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          message?: string
        } | null

        throw new Error(payload?.message || "Could not join this event.")
      }

      setIsJoined(true)
      // Refresh the server component so the "people joined" counter updates.
      router.refresh()
    } catch (joinError) {
      setError(
        joinError instanceof Error
          ? joinError.message
          : "Could not join this event. Please try again."
      )
    } finally {
      setIsJoining(false)
    }
  }

  return (
    <div>
      <Button
        type="button"
        onClick={handleJoin}
        disabled={isJoined || isJoining}
        aria-live="polite"
        className={cn(
          joinButtonClassName,
          isJoined &&
            "border-[#2F7D5B] bg-[#2F7D5B] hover:bg-[#2F7D5B] dark:border-[#7FD6AE] dark:bg-[#7FD6AE] dark:text-[#10241B] dark:hover:bg-[#7FD6AE]"
        )}
      >
        {isJoined ? (
          <>
            <CheckIcon aria-hidden="true" className="size-5" />
            Joined
          </>
        ) : isJoining ? (
          <>
            <Spinner className="size-5" />
            Joining...
          </>
        ) : (
          "Join event"
        )}
      </Button>

      {error ? (
        <p
          role="alert"
          className="mt-3 text-sm font-medium text-[#B4232C] dark:text-[#F58A90]"
        >
          {error}
        </p>
      ) : null}

      <p className="mt-3 text-sm leading-6 text-[#6B6478] dark:text-[#A79FBA]">
        {isJoined ? (
          <>
            You joined this event.{" "}
            <Link
              href="/joined-events"
              className="font-semibold text-[#3B2A87] underline underline-offset-4 hover:text-[#2B1D66] dark:text-[#C9B6F5] dark:hover:text-[#E4D9FF]"
            >
              View joined events
            </Link>
          </>
        ) : isSignedIn ? (
          "Join this event to add it to your joined events."
        ) : (
          "Log in to join. Details are public."
        )}
      </p>
    </div>
  )
}
