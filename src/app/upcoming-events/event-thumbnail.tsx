"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Event thumbnail that degrades gracefully: if the remote image is missing or
 * fails to load (expired link, hotlink protection, blocked host, ...) the
 * coloured event gradient is shown instead of an empty box.
 */
export function EventThumbnail({
  src,
  alt,
  gradient,
  className,
  imageClassName,
  loading = "lazy",
  children,
}: {
  src?: string
  alt: string
  gradient: string
  className?: string
  imageClassName?: string
  loading?: "lazy" | "eager"
  children?: React.ReactNode
}) {
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null)
  const showImage = Boolean(src) && failedSrc !== src

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-[#D9D3E6] dark:bg-[#2A2038]",
        gradient,
        className
      )}
    >
      {showImage ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- remote user-provided URLs, not known at build time */}
          <img
            src={src}
            alt={alt}
            loading={loading}
            decoding="async"
            className={cn(
              "absolute inset-0 size-full object-cover",
              imageClassName
            )}
            onError={() => setFailedSrc(src ?? null)}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#110A20]/65 to-[#110A20]/5"
          />
        </>
      ) : null}

      {children}
    </div>
  )
}
