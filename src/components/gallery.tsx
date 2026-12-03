import Image from "next/image"

type GalleryItem = {
  src: string
  alt: string
}

const galleryItems: GalleryItem[] = [
  {
    src: "/images/blanket_distribution.jpg",
    alt: "Volunteers handing out blankets to families",
  },
  {
    src: "/images/Food_for_all.jpg",
    alt: "A warm meal being served to children",
  },
  {
    src: "/images/Free_health_campaign.jpg",
    alt: "Doctors treating patients at a free health camp",
  },
  {
    src: "/images/Tree_plantation.jpg",
    alt: "Volunteers planting saplings together",
  },
  {
    src: "/images/River_bank_cleanup.jpg",
    alt: "Volunteers cleaning rubbish from a river bank",
  },
  {
    src: "/images/winter_cloths.jpg",
    alt: "Stacked winter clothes ready for donation",
  },
  {
    src: "/images/images.jpg",
    alt: "Community members working side by side",
  },
  {
    src: "/images/banner.jpg",
    alt: "Volunteers sharing a meal with children",
  },
]

export function Gallery() {
  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="mx-auto w-full max-w-[1600px] px-5 py-8 sm:px-8 sm:py-10 lg:px-12 xl:px-20"
    >
      <div className="rounded-xl bg-white p-3 shadow-[0_1px_2px_rgba(27,15,53,0.06)] sm:p-4 dark:bg-[#1B1526]">
        <h2
          id="gallery-heading"
          className="px-1 text-xl font-bold tracking-tight text-[#231B3A] sm:text-2xl dark:text-white"
        >
          Gallery
        </h2>

        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:mt-4 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
          {galleryItems.map((item) => (
            <div
              key={item.src}
              className="group relative aspect-[10/3] overflow-hidden rounded-lg bg-[#E9E5F3] dark:bg-[#2A2038]"
            >
              <Image
                src={item.src}
                alt={item.alt}
                fill
                sizes="(min-width: 1536px) 340px, (min-width: 1024px) 22vw, (min-width: 640px) 30vw, 45vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
