import Image from "next/image"
import Link from "next/link"

import { Button } from "@/components/ui/button"

export function Hero() {
  return (
    <section className="w-full bg-[#3B2A7A] text-white">
      <div className="mx-auto grid w-full max-w-[1600px] items-center gap-12 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:gap-8 lg:px-8 lg:py-16 xl:grid-cols-[minmax(0,1fr)_minmax(0,540px)] xl:gap-16 xl:px-16 xl:py-20 2xl:grid-cols-[minmax(0,1fr)_minmax(0,684px)] 2xl:gap-24 2xl:px-20 2xl:py-24">
        <div className="max-w-[560px]">
          <h1 className="text-[clamp(1.75rem,5.5vw,4rem)] leading-[1.05] font-extrabold tracking-tight">
            Small acts.
            <br />
            Whole
            <br />
            neighbourhoods
            <br />
            changed.
          </h1>

          <p className="mt-6 max-w-[540px] text-base leading-7 text-white/80 sm:text-lg sm:leading-8">
            Find a service event near you, join in one tap, or start your own.
            Blankets, saplings, clean rivers.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button
              nativeButton={false}
              render={<Link href="#upcoming-events" />}
              className="h-12 rounded-lg border-transparent bg-[#FB7B57] px-6 text-base font-semibold text-white hover:bg-[#F26A44]"
            >
              Browse upcoming events
            </Button>
            <Button
              nativeButton={false}
              variant="outline"
              render={<Link href="create-event" />}
              className="h-12 rounded-lg border-white/80 bg-transparent px-6 text-base font-semibold text-white hover:bg-white/10 hover:text-white"
            >
              Create an event
            </Button>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[684px] pb-5">
          <div className="relative aspect-[684/366] overflow-hidden rounded-2xl">
            <Image
              src="/images/banner.jpg"
              alt="Volunteers sharing a meal with children"
              fill
              priority
              sizes="(min-width: 1536px) 684px, (min-width: 1280px) 540px, (min-width: 640px) 90vw, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-[#6A4AB8]/95 via-[#8E3F9F]/90 to-[#D6487C]/95" />
            <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#3B2A7A]/70 to-transparent" />
            <p className="absolute bottom-16 left-5 text-sm font-medium text-white/75 sm:left-6">
              Volunteers in action
            </p>
          </div>

          <div className="absolute bottom-0 left-5 inline-flex h-10 items-center rounded-full bg-white px-4 text-xs font-semibold whitespace-nowrap text-[#3B2A7A] shadow-[0_10px_30px_rgba(0,0,0,0.22)] sm:left-6 sm:h-11 sm:px-6 sm:text-sm">
            248 volunteers joined this week
          </div>
        </div>
      </div>
    </section>
  )
}
