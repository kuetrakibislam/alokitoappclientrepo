import { Suspense } from "react"

import { EventCardsSkeleton } from "@/app/upcoming-events/event-skeleton"
import { Gallery } from "@/components/gallery"
import { Hero } from "@/components/hero"
import { UpcomingEventsSection } from "@/components/upcoming-events-section"
import { WhyAlokito } from "@/components/why-alokito"

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-[#E9E5F3] pt-2 dark:bg-[#120E1B]">
      <Hero />

      <WhyAlokito />

      <section
        id="upcoming-events"
        aria-labelledby="upcoming-events-heading"
        className="mx-auto w-full max-w-[1600px] scroll-mt-28 px-5 py-8 sm:px-8 sm:py-10 lg:px-12 xl:px-20"
      >
        <h2 id="upcoming-events-heading" className="sr-only">
          Upcoming events
        </h2>
        <Suspense fallback={<EventCardsSkeleton />}>
          <UpcomingEventsSection />
        </Suspense>
      </section>

      <Gallery />
    </div>
  )
}
