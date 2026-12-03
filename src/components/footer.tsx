"use client"

import * as React from "react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"

const exploreLinks = [
  { label: "Upcoming Events", href: "#upcoming-events" },
  { label: "Create Event", href: "#create-event" },
  { label: "Joined Events", href: "#joined-events" },
]

const socialLinks = [
  { label: "Follow Alokito on X", href: "https://x.com", icon: "x" },
  {
    label: "Follow Alokito on Facebook",
    href: "https://facebook.com",
    icon: "facebook",
  },
  {
    label: "Follow Alokito on LinkedIn",
    href: "https://linkedin.com",
    icon: "linkedin",
  },
  {
    label: "Watch Alokito on YouTube",
    href: "https://youtube.com",
    icon: "youtube",
  },
] as const

const socialPaths: Record<(typeof socialLinks)[number]["icon"], string> = {
  x: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
  facebook:
    "M13.5 22v-8h2.7l.4-3.1h-3.1V8.9c0-.9.25-1.5 1.55-1.5H16.7V4.6c-.29-.04-1.27-.13-2.42-.13-2.4 0-4.03 1.46-4.03 4.15V10.9H7.5V14h2.75v8z",
  linkedin:
    "M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.45zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12M7.12 20.45H3.56V9h3.56z",
  youtube:
    "M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.51A3.02 3.02 0 0 0 .5 6.2 31.5 31.5 0 0 0 0 12a31.5 31.5 0 0 0 .5 5.8 3.02 3.02 0 0 0 2.12 2.14c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14A31.5 31.5 0 0 0 24 12a31.5 31.5 0 0 0-.5-5.8M9.55 15.57V8.43L15.8 12z",
}

const columnHeadingClassName =
  "text-sm font-semibold text-white"

const columnLinkClassName =
  "text-sm text-[#BDB7CE] transition-colors hover:text-white"

function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        d="M9 2.5h2.25a9.25 9.25 0 0 1 0 18.5H9a4.5 4.5 0 0 1-4.5-4.5v-9.5A4.5 4.5 0 0 1 9 2.5Z"
        fill="#FB7B57"
      />
    </svg>
  )
}

function NewsletterForm() {
  const [subscribedEmail, setSubscribedEmail] = React.useState<string | null>(
    null
  )

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    const email = String(formData.get("email") ?? "").trim()

    if (!email) return

    // Placeholder until the newsletter API is wired up.
    setSubscribedEmail(email)
  }

  return (
    <div className="w-full">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 sm:flex-row sm:items-center"
      >
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <Input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@email.com"
          className="h-11 rounded-md border-transparent bg-white px-4 text-sm text-[#231B3A] placeholder:text-[#8B8499] focus-visible:border-[#8B6BD6] focus-visible:ring-[#8B6BD6]/30 dark:bg-white dark:text-[#231B3A]"
        />
        <Button
          type="submit"
          className="h-11 shrink-0 rounded-md border-[#4B2F87] bg-[#4B2F87] px-6 text-sm font-semibold text-white hover:bg-[#5A3A9C] sm:min-w-[120px]"
        >
          Subscribe
        </Button>
      </form>
      <p
        aria-live="polite"
        className="mt-1.5 min-h-4 text-xs text-[#BDB7CE]"
      >
        {subscribedEmail
          ? `Thanks! We'll send new events to ${subscribedEmail}.`
          : null}
      </p>
    </div>
  )
}

export function Footer() {
  return (
    <footer className="w-full">
      <div className="w-full overflow-hidden rounded-b-xl bg-[#1B1526] text-white">
        <div className="mx-auto grid w-full max-w-[1600px] gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,450px)] lg:items-center lg:gap-12 lg:px-10 lg:py-9 xl:px-20">
          <div>
            <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
              Hear about new events first
            </h2>
            <p className="mt-1.5 text-sm text-[#BDB7CE]">
              One short email a week. No spam.
            </p>
          </div>

          <NewsletterForm />
        </div>

        <Separator className="bg-white/10" />

        <div className="mx-auto grid w-full max-w-[1600px] gap-8 px-5 py-7 sm:grid-cols-2 sm:px-7 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-10 lg:px-10 lg:py-9 xl:px-20">
          <div>
            <Link
              href="/"
              aria-label="Alokito home"
              className="inline-flex items-center gap-2.5"
            >
              <LogoMark className="size-5" />
              <span className="text-lg font-bold tracking-tight text-white">
                Alokito
              </span>
            </Link>
            <p className="mt-2 max-w-[220px] text-sm leading-6 text-[#BDB7CE]">
              Neighbours helping neighbours,
              <br />
              one event at a time.
            </p>
          </div>

          <div>
            <h3 className={columnHeadingClassName}>Explore</h3>
            <ul className="mt-3 flex flex-col gap-2.5">
              {exploreLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className={columnLinkClassName}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className={columnHeadingClassName}>Contact</h3>
            <ul className="mt-3 flex flex-col gap-2.5">
              <li>
                <a
                  href="mailto:hello@alokito.app"
                  className={columnLinkClassName}
                >
                  hello@alokito.app
                </a>
              </li>
              <li>
                <span className={columnLinkClassName}>Dhaka, Bangladesh</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className={columnHeadingClassName}>Follow</h3>
            <ul className="mt-3 flex items-center gap-4">
              {socialLinks.map((social) => (
                <li key={social.icon}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.label}
                    className="text-[#BDB7CE] transition-colors hover:text-white"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      fill="currentColor"
                      className="size-4"
                    >
                      <path d={socialPaths[social.icon]} />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto w-full max-w-[1600px] px-5 py-4 sm:px-7 lg:px-10 xl:px-20">
            <p className="text-xs text-[#8F89A3]">
              © 2026 Alokito. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
