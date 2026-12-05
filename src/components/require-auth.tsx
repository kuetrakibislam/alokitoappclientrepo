"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { Spinner } from "@/components/ui/spinner"
import { useSession } from "@/lib/auth-client"

/**
 * Keeps a protected page usable only while a session exists. The proxy blocks
 * signed-out visitors on navigation, but a user can sign out (or lose their
 * session in another tab) while the page is already open — in that case this
 * guard sends them back to the home page.
 */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const isSignedOut = !isPending && !session?.user

  React.useEffect(() => {
    if (!isSignedOut) return

    router.replace("/")
  }, [isSignedOut, router])

  if (isSignedOut) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner
          aria-label="Signed out, redirecting to the home page"
          className="size-6 text-[#4B2F87] dark:text-[#A98BEA]"
        />
      </div>
    )
  }

  return <>{children}</>
}
