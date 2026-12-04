import * as React from "react"
import Link from "next/link"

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

/**
 * Shared split-screen shell for the sign-in and sign-up pages: branded panel on
 * the left, form column on the right. The panel is hidden on small screens.
 */
export function AuthShell({
  headline,
  description,
  children,
}: {
  headline: string
  description: string
  children: React.ReactNode
}) {
  return (
    <div className="w-full bg-[#F6F3FB] px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8 dark:bg-[#130E1E]">
      <div className="mx-auto grid w-full max-w-[1600px] items-stretch gap-6 lg:grid-cols-[minmax(0,44fr)_minmax(0,56fr)] lg:gap-8">
        <section className="hidden overflow-hidden rounded-2xl bg-[#3B2A87] px-8 py-10 sm:px-10 lg:flex lg:min-h-[620px] lg:flex-col lg:justify-center lg:px-14 lg:py-14 xl:px-16">
          <Link
            href="/"
            aria-label="Alokito home"
            className="inline-flex w-fit items-center gap-2.5"
          >
            <LogoMark className="size-7 sm:size-8" />
            <span className="text-[24px] font-extrabold tracking-tight text-white sm:text-[26px]">
              Alokito
            </span>
          </Link>

          <h1 className="mt-12 max-w-[15ch] text-4xl leading-[1.15] font-extrabold tracking-tight text-white text-balance xl:text-[46px]">
            {headline}
          </h1>

          <p className="mt-7 max-w-[38ch] text-lg leading-relaxed text-[#D9D2F0] xl:text-xl">
            {description}
          </p>
        </section>

        <section className="flex items-center justify-center py-6 sm:py-10 lg:py-12">
          <div className="w-full max-w-[432px]">{children}</div>
        </section>
      </div>
    </div>
  )
}
