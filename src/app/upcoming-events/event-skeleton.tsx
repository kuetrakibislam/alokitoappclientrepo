import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export function EventCardsSkeleton({
  count = 6,
  className,
}: {
  count?: number
  className?: string
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5",
        className
      )}
    >
      {Array.from({ length: count }, (_, card) => card).map((card) => (
        <div
          key={card}
          className="rounded-xl bg-white p-2.5 ring-1 ring-[#E4E0EC] dark:bg-[#1B1526] dark:ring-[#3B2F4D]"
        >
          <Skeleton className="aspect-[357/128] w-full rounded-lg bg-[#E2DDEB] dark:bg-[#2A2038]" />
          <div className="flex flex-col gap-2 px-1 pt-3">
            <Skeleton className="h-5 w-3/4 bg-[#E2DDEB] dark:bg-[#2A2038]" />
            <Skeleton className="h-4 w-1/2 bg-[#E2DDEB] dark:bg-[#2A2038]" />
            <Skeleton className="h-4 w-2/3 bg-[#E2DDEB] dark:bg-[#2A2038]" />
            <Skeleton className="mt-1 h-9 w-24 rounded-lg bg-[#E2DDEB] dark:bg-[#2A2038]" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function UpcomingEventsSkeleton() {
  return (
    <div aria-hidden="true" className="mt-5">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Skeleton className="h-10 w-full rounded-lg bg-[#E2DDEB] sm:w-[262px] dark:bg-[#2A2038]" />
        <Skeleton className="h-10 w-full rounded-lg bg-[#E2DDEB] sm:w-[170px] dark:bg-[#2A2038]" />
      </div>

      <EventCardsSkeleton className="mt-5" />
    </div>
  )
}
