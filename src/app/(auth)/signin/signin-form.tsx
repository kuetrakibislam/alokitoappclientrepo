"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AlertCircleIcon } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { authClient } from "@/lib/auth-client"

type FieldName = "email" | "password"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const labelClassName =
  "text-[15px] font-semibold text-[#1F1B2E] dark:text-[#EDE8F7]"

const inputClassName =
  "h-12 rounded-[10px] border-[#E3DEF0] bg-white px-4 text-[15px] text-[#1F1B2E] shadow-none placeholder:text-[#8B8499] focus-visible:border-[#4B2F87] focus-visible:ring-[#4B2F87]/20 md:text-[15px] dark:border-[#3B3050] dark:bg-[#201830] dark:text-white dark:placeholder:text-[#8F87A3] dark:focus-visible:border-[#A98BEA] dark:focus-visible:ring-[#A98BEA]/25"

const googleButtonClassName =
  "h-12 w-full rounded-[10px] border-[#3B2A87] bg-white text-[15px] font-semibold text-[#3B2A87] hover:bg-[#3B2A87]/5 hover:text-[#3B2A87] focus-visible:ring-[#3B2A87]/30 disabled:opacity-70 dark:border-[#A98BEA] dark:bg-transparent dark:text-[#C9B6F5] dark:hover:bg-white/5 dark:hover:text-[#E4D9FF]"

function validate(values: { email: string; password: string }) {
  const errors: Partial<Record<FieldName, string>> = {}
  const email = values.email.trim()

  if (!email) {
    errors.email = "Please enter your email address."
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address."
  }

  if (!values.password) {
    errors.password = "Please enter your password."
  }

  return errors
}

function getAuthErrorMessage(error: { code?: string; message?: string }) {
  switch (error.code) {
    case "INVALID_EMAIL_OR_PASSWORD":
      return "Incorrect email or password. Please try again."
    case "INVALID_EMAIL":
      return "Enter a valid email address."
    case "EMAIL_NOT_VERIFIED":
      return "Please verify your email address before signing in."
    case "TOO_MANY_REQUESTS":
      return "Too many attempts. Please wait a moment and try again."
    default:
      return error.message || "We couldn't sign you in. Please try again."
  }
}

export function SignInForm() {
  const router = useRouter()
  const [values, setValues] = React.useState({ email: "", password: "" })
  const [errors, setErrors] = React.useState<
    Partial<Record<FieldName, string>>
  >({})
  const [formError, setFormError] = React.useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = React.useState(false)

  function updateField(field: FieldName, value: string) {
    setValues((previous) => ({ ...previous, [field]: value }))
    setErrors((previous) =>
      previous[field] ? { ...previous, [field]: undefined } : previous
    )
    setFormError(null)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting || isGoogleLoading) return

    setFormError(null)
    const nextErrors = validate(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      const firstInvalid: FieldName | undefined = nextErrors.email
        ? "email"
        : "password"
      document.getElementById(`signin-${firstInvalid}`)?.focus()
      return
    }

    setIsSubmitting(true)

    const { error } = await authClient.signIn.email({
      email: values.email.trim(),
      password: values.password,
    })

    if (error) {
      setFormError(getAuthErrorMessage(error))
      setIsSubmitting(false)
      return
    }

    router.push("/")
    router.refresh()
  }

  async function handleGoogleSignIn() {
    if (isSubmitting || isGoogleLoading) return

    setFormError(null)
    setIsGoogleLoading(true)

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
      })

      if (error) {
        setFormError(
          error.message ||
            "Google sign-in isn't available right now. Please use your email and password."
        )
        setIsGoogleLoading(false)
      }
      // On success the browser is redirected to Google, so stay in the
      // loading state until the navigation happens.
    } catch {
      setFormError(
        "Google sign-in isn't available right now. Please use your email and password."
      )
      setIsGoogleLoading(false)
    }
  }

  return (
    <div className="w-full">
      <h2 className="sr-only">Sign in to Alokito</h2>

      <form noValidate onSubmit={handleSubmit}>
        <FieldGroup className="gap-5">
          {formError ? (
            <Alert variant="destructive" className="mb-1">
              <AlertCircleIcon />
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          ) : null}

          <Field data-invalid={Boolean(errors.email)}>
            <FieldLabel htmlFor="signin-email" className={labelClassName}>
              Email
            </FieldLabel>
            <Input
              id="signin-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@email.com"
              value={values.email}
              onChange={(event) => updateField("email", event.target.value)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "signin-email-error" : undefined}
              disabled={isSubmitting || isGoogleLoading}
              className={inputClassName}
            />
            <FieldError id="signin-email-error">{errors.email}</FieldError>
          </Field>

          <Field data-invalid={Boolean(errors.password)}>
            <FieldLabel htmlFor="signin-password" className={labelClassName}>
              Password
            </FieldLabel>
            <Input
              id="signin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={values.password}
              onChange={(event) => updateField("password", event.target.value)}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password ? "signin-password-error" : undefined
              }
              disabled={isSubmitting || isGoogleLoading}
              className={inputClassName}
            />
            <FieldError id="signin-password-error">
              {errors.password}
            </FieldError>
          </Field>

          <Button
            type="submit"
            disabled={isSubmitting || isGoogleLoading}
            className="h-12 w-full rounded-[10px] border-[#3B2A87] bg-[#3B2A87] text-base font-semibold text-white hover:bg-[#31217A] focus-visible:ring-[#3B2A87]/40 disabled:opacity-80 dark:border-[#A98BEA] dark:bg-[#A98BEA] dark:text-[#1B1526] dark:hover:bg-[#C9B6F5]"
          >
            {isSubmitting ? (
              <>
                <Spinner className="size-5" />
                Logging in...
              </>
            ) : (
              "Login"
            )}
          </Button>
        </FieldGroup>
      </form>

      <div className="mt-5 flex flex-col gap-4">
        <p className="text-center text-sm text-[#6B6478] dark:text-[#A9A2BB]">
          or
        </p>

        <Button
          type="button"
          variant="outline"
          onClick={handleGoogleSignIn}
          disabled={isSubmitting || isGoogleLoading}
          className={googleButtonClassName}
        >
          {isGoogleLoading ? (
            <>
              <Spinner className="size-5" />
              Connecting...
            </>
          ) : (
            "Continue with Google"
          )}
        </Button>

        <p className="text-center text-[15px] text-[#5B5468] dark:text-[#B9B2C9]">
          New here?{" "}
          <Link
            href="/signup"
            className="font-medium text-[#1F1B2E] underline underline-offset-4 transition-colors hover:text-[#3B2A87] dark:text-white dark:hover:text-[#C9B6F5]"
          >
            Create an account
          </Link>
        </p>
      </div>

      <p className="mt-7 rounded-lg bg-[#FBE3D6] px-4 py-3.5 text-sm leading-relaxed font-medium text-[#8A3B14] dark:bg-[#3A2318] dark:text-[#F3C7A9]">
        Password needs an uppercase letter, a lowercase letter and 6+
        characters.
      </p>
    </div>
  )
}
