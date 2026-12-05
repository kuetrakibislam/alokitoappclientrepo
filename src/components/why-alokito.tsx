import Link from "next/link"
import type { ReactNode } from "react"
import { StoreIcon } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"

type FeatureCard = {
  href: string
  icon: ReactNode
  title: string
  description: string
}

const featureCards: FeatureCard[] = [
  {
    href: "#upcoming-events",
    icon: (
      <span aria-hidden="true" className="text-[26px] leading-none sm:text-[28px]">
        📍
      </span>
    ),
    title: "Find by area",
    description: "See what is happening in your own locality.",
  },
  {
    href: "/upcoming-events",
    icon: (
      <span aria-hidden="true" className="text-[26px] leading-none sm:text-[28px]">
        👋
      </span>
    ),
    title: "Join in one tap",
    description: "Sign in once, join any event instantly.",
  },
  {
    // Protected by `src/proxy.ts`: signed-out visitors are sent to /signin
    // before this page is rendered.
    href: "/manage-events",
    icon: (
      <StoreIcon
        aria-hidden="true"
        className="size-6 text-[#1F1B2D] sm:size-[26px] dark:text-[#EDE8F7]"
      />
    ),
    title: "Run your own",
    description: "Create, update and manage your events.",
  },
]

export function WhyAlokito() {
  return (
    <section
      aria-labelledby="why-alokito-heading"
      className="mx-auto w-full max-w-[1600px] px-5 py-10 sm:px-8 sm:py-12 lg:px-8 xl:px-16 2xl:px-20"
    >
      <h2
        id="why-alokito-heading"
        className="text-[28px] leading-tight font-extrabold tracking-tight text-[#1F1B2D] sm:text-[32px] lg:text-[36px] dark:text-white"
      >
        Why Alokito
      </h2>

      <div className="mt-6 grid grid-cols-1 gap-5 sm:mt-7 md:grid-cols-3 md:gap-6">
        {featureCards.map(({ href, icon, title, description }) => (
          <Link
            key={title}
            href={href}
            className="group/card-link rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[#6D4BB8]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#E9E5F3] dark:focus-visible:ring-offset-[#120E1B]"
          >
            <Card className="h-full gap-0 rounded-xl bg-white py-6 ring-[#E4E0EC] shadow-[0_1px_2px_rgba(27,15,53,0.04)] transition-shadow duration-200 group-hover/card-link:shadow-[0_10px_28px_rgba(27,15,53,0.1)] dark:bg-[#1B1526] dark:ring-[#3B2F4D]">
              <CardContent className="flex h-full flex-col gap-6 px-6 sm:px-7">
                <span className="flex size-8 items-center justify-center">
                  {icon}
                </span>

                <div>
                  <h3 className="text-[18px] leading-snug font-bold tracking-tight text-[#1F1B2D] sm:text-[19px] dark:text-white">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-[#6B6480] sm:text-base dark:text-[#A9A2BB]">
                    {description}
                  </p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  )
}
