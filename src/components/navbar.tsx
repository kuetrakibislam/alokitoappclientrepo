"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  CalendarCheckIcon,
  CalendarDaysIcon,
  ChevronDownIcon,
  MenuIcon,
  MoonIcon,
  PlusIcon,
  SunIcon,
} from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { authClient, useSession } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

const navLinkClassName =
  "rounded-md text-[15px] font-medium text-[#24243A] transition-colors hover:text-[#3B1F6B] dark:text-[#D8D2E6] dark:hover:text-white"

const manageEventsLinks = [
  { href: "/manage-events", label: "Manage events", icon: CalendarDaysIcon },
  { href: "/create-event", label: "Create event", icon: PlusIcon },
] as const

const authButtonClassName =
  "h-10 rounded-lg px-4 text-sm font-semibold sm:h-11 sm:px-6"

const primaryAuthButtonClassName = cn(
  authButtonClassName,
  "border-[#4B2F87] bg-[#4B2F87] text-white hover:bg-[#3B1F6B] dark:border-[#A98BEA] dark:bg-[#A98BEA] dark:text-[#1B1526] dark:hover:bg-[#C9B6F5]"
)

const outlineAuthButtonClassName = cn(
  authButtonClassName,
  "border-[#4B2F87] bg-white text-[#4B2F87] hover:bg-[#4B2F87]/5 hover:text-[#4B2F87] dark:border-[#A98BEA] dark:bg-transparent dark:text-[#C9B6F5] dark:hover:bg-white/5 dark:hover:text-[#E4D9FF]"
)

function getInitials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const first = Array.from(words[0] ?? "")[0] ?? ""
  const last = Array.from(words[words.length - 1] ?? "")[0] ?? ""

  return `${first}${last}`.toUpperCase() || "?"
}

function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <path
        d="M9 2.5h2.25a9.25 9.25 0 0 1 0 18.5H9a4.5 4.5 0 0 1-4.5-4.5v-9.5A4.5 4.5 0 0 1 9 2.5Z"
        fill="#FB7B57"
      />
    </svg>
  )
}

function Logo() {
  return (
    <Link
      href="/"
      aria-label="Alokito home"
      className="flex shrink-0 items-center gap-2.5"
    >
      <LogoMark className="size-7 sm:size-8" />
      <span className="text-[22px] font-extrabold tracking-tight text-[#3B1F6B] sm:text-[26px] dark:text-white">
        Alokito
      </span>
    </Link>
  )
}

function ThemeToggle() {
  React.useEffect(() => {
    try {
      if (localStorage.getItem("theme") === "dark") {
        document.documentElement.classList.add("dark")
      }
    } catch {
      // localStorage can be unavailable in some privacy modes.
    }
  }, [])

  return (
    <Button
      type="button"
      variant="outline"
      size="icon-lg"
      aria-label="Toggle theme"
      onClick={() => {
        const isDark = document.documentElement.classList.toggle("dark")
        try {
          localStorage.setItem("theme", isDark ? "dark" : "light")
        } catch {
          // Ignore storage failures; the theme still toggles for this session.
        }
      }}
      className="size-11 rounded-full border-[#E6E1EF] bg-white text-[#3B2A6B] hover:bg-[#F5F1FA] dark:border-[#3B2F4D] dark:bg-[#241B33] dark:text-[#E9E2F7] dark:hover:bg-[#2E2340]"
    >
      <MoonIcon className="size-4 dark:hidden" />
      <SunIcon className="hidden size-4 dark:block" />
    </Button>
  )
}

function LogoutButton({
  onClick,
  className,
}: {
  onClick: () => void
  className?: string
}) {
  return (
    <Button
      type="button"
      variant="outline"
      onClick={onClick}
      className={cn(outlineAuthButtonClassName, className)}
    >
      Logout
    </Button>
  )
}

function AuthLink({
  href,
  variant,
  children,
  className,
}: {
  href: string
  variant: "login" | "signup"
  children: React.ReactNode
  className?: string
}) {
  return (
    <Link
      href={href}
      className={cn(
        buttonVariants({
          variant: variant === "login" ? "outline" : "default",
        }),
        variant === "login"
          ? outlineAuthButtonClassName
          : primaryAuthButtonClassName,
        className
      )}
    >
      {children}
    </Link>
  )
}

function SignedOutActions({
  className,
  buttonClassName,
}: {
  className?: string
  buttonClassName?: string
}) {
  return (
    <div className={cn("flex items-center gap-2 sm:gap-3", className)}>
      <AuthLink href="/signin" variant="login" className={buttonClassName}>
        Login
      </AuthLink>
      <AuthLink href="/signup" variant="signup" className={buttonClassName}>
        Sign Up
      </AuthLink>
    </div>
  )
}

function ManageEventsMenu({
  userName,
  className,
}: {
  userName: string
  className?: string
}) {
  const pathname = usePathname()
  const isActive = manageEventsLinks.some((link) =>
    pathname?.startsWith(link.href)
  )

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          navLinkClassName,
          "inline-flex items-center gap-1 py-2 outline-none focus-visible:ring-2 focus-visible:ring-[#6D4BB8]/40 data-popup-open:text-[#3B1F6B] data-popup-open:[&>svg]:rotate-180 dark:data-popup-open:text-white",
          isActive && "text-[#3B1F6B] underline decoration-2 underline-offset-8 dark:text-white",
          className
        )}
      >
        Manage Events
        <ChevronDownIcon
          aria-hidden="true"
          className="size-4 transition-transform duration-200"
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="truncate text-xs text-[#6B6480] dark:text-[#A79FBF]">
            Signed in as {userName}
          </DropdownMenuLabel>
          <DropdownMenuSeparator className="bg-[#EEE9F5] dark:bg-[#332844]" />
          {manageEventsLinks.map(({ href, label, icon: Icon }) => (
            <DropdownMenuItem
              key={href}
              render={<Link href={href} />}
              className="gap-2 px-2 py-2 text-sm font-medium text-[#24243A] focus:bg-[#F5F1FA] focus:text-[#3B1F6B] dark:text-[#D8D2E6] dark:focus:bg-[#2A2038] dark:focus:text-white"
            >
              <Icon
                aria-hidden="true"
                className="size-4 text-[#6D4BB8] dark:text-[#A98BEA]"
              />
              {label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function MobileManageEventsLinks({
  onNavigate,
}: {
  onNavigate: () => void
}) {
  return (
    <>
      {manageEventsLinks.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          onClick={onNavigate}
          className={cn(
            navLinkClassName,
            "flex items-center gap-2 px-3 py-2.5 hover:bg-[#F5F1FA] dark:hover:bg-[#2A2038]"
          )}
        >
          <Icon
            aria-hidden="true"
            className="size-4 text-[#6D4BB8] dark:text-[#A98BEA]"
          />
          {label}
        </Link>
      ))}
    </>
  )
}

export function Navbar() {
  const { data: session, isPending, refetch } = useSession()
  const [menuOpen, setMenuOpen] = React.useState(false)

  const user = session?.user ?? null

  async function handleLogout() {
    await authClient.signOut()
    await refetch()
    setMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b-[6px] border-[#3B1F6B] bg-white dark:border-[#6D4BB8] dark:bg-[#1B1526]">
      <div className="mx-auto flex h-16 w-full max-w-[1920px] items-center justify-between gap-4 px-3 sm:h-20 sm:px-6 lg:h-24 lg:px-12 xl:px-20">
        <div className="flex min-w-0 items-center gap-6 lg:gap-10">
          <Logo />
          <Link
            href="/upcoming-events"
            className={cn(navLinkClassName, "hidden lg:inline-flex")}
          >
            Upcoming Events
          </Link>
          {isPending ? null : user ? (
            <>
              <Link
                href="/joined-events"
                className={cn(navLinkClassName, "hidden lg:inline-flex")}
              >
                Joined Events
              </Link>
              <ManageEventsMenu
                userName={user.name}
                className="hidden lg:inline-flex"
              />
            </>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3">
          <ThemeToggle />

          {isPending ? null : user ? (
            <>
              <Avatar className="size-11 after:border-transparent">
                <AvatarFallback className="bg-[#3D2A7A] text-sm font-semibold text-white">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
              <LogoutButton
                onClick={handleLogout}
                className="hidden sm:inline-flex"
              />
            </>
          ) : (
            <SignedOutActions className="hidden sm:flex" />
          )}

          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger
              type="button"
              aria-label="Open navigation menu"
              className={cn(
                buttonVariants({ variant: "outline", size: "icon-lg" }),
                "size-11 rounded-full border-[#E6E1EF] bg-white text-[#3B2A6B] hover:bg-[#F5F1FA] lg:hidden dark:border-[#3B2F4D] dark:bg-[#241B33] dark:text-[#E9E2F7] dark:hover:bg-[#2E2340]"
              )}
            >
              <MenuIcon className="size-5" />
            </SheetTrigger>

            <SheetContent
              side="right"
              className="border-l-[#E6E1EF] bg-white dark:border-l-[#3B2F4D] dark:bg-[#1B1526]"
            >
              <SheetHeader className="border-b border-[#EEE9F5] pb-4 dark:border-[#332844]">
                <SheetTitle className="flex items-center gap-2 font-semibold text-[#3B1F6B] dark:text-white">
                  <LogoMark className="size-6" />
                  Alokito
                </SheetTitle>
                <SheetDescription className="sr-only">
                  Main navigation
                </SheetDescription>
              </SheetHeader>

              <nav className="flex flex-col gap-1 px-2">
                <Link
                  href="/upcoming-events"
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    navLinkClassName,
                    "px-3 py-2.5 hover:bg-[#F5F1FA] dark:hover:bg-[#2A2038]"
                  )}
                >
                  Upcoming Events
                </Link>
                {isPending ? null : user ? (
                  <>
                    <Link
                      href="/joined-events"
                      onClick={() => setMenuOpen(false)}
                      className={cn(
                        navLinkClassName,
                        "flex items-center gap-2 px-3 py-2.5 hover:bg-[#F5F1FA] dark:hover:bg-[#2A2038]"
                      )}
                    >
                      <CalendarCheckIcon
                        aria-hidden="true"
                        className="size-4 text-[#6D4BB8] dark:text-[#A98BEA]"
                      />
                      Joined Events
                    </Link>
                    <MobileManageEventsLinks
                      onNavigate={() => setMenuOpen(false)}
                    />
                  </>
                ) : null}
              </nav>

              <SheetFooter>
                {isPending ? null : user ? (
                  <LogoutButton onClick={handleLogout} className="w-full" />
                ) : (
                  <SignedOutActions
                    className="flex-col items-stretch gap-2"
                    buttonClassName="w-full"
                  />
                )}
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
