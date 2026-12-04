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

type FieldName = "name" | "email" | "image" | "password"

type FormValues = Record<FieldName, string>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD_LENGTH = 8
const FIELD_ORDER: FieldName[] = ["name", "email", "image", "password"]

const labelClassName = "text-[15px] font-semibold text-[#1F1B2E] dark:text-[#EDE8F7]"

const inputClassName =
  "h-12 rounded-[10px] border-[#E3DEF0] bg-white px-4 text-[15px] text-[#1F1B2E] shadow-none placeholder:text-[#8B8499] focus-visible:border-[#4B2F87] focus-visible:ring-[#4B2F87]/20 md:text-[15px] dark:border-[#3B3050] dark:bg-[#201830] dark:text-white dark:placeholder:text-[#8F87A3] dark:focus-visible:border-[#A98BEA] dark:focus-visible:ring-[#A98BEA]/25"

function isHttpUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === "http:" || url.protocol === "https:"
  } catch {
    return false
  }
}

function validate(values: FormValues) {
  const errors: Partial<Record<FieldName, string>> = {}
  const name = values.name.trim()
  const email = values.email.trim()
  const image = values.image.trim()

  if (!name) {
    errors.name = "Please enter your name."
  } else if (name.length < 2) {
    errors.name = "Name must be at least 2 characters long."
  }

  if (!email) {
    errors.email = "Please enter your email address."
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address."
  }

  if (image && !isHttpUrl(image)) {
    errors.image = "Enter a valid URL starting with http:// or https://."
  }

  if (!values.password) {
    errors.password = "Please choose a password."
  } else if (values.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`
  }

  return errors
}

function getAuthErrorMessage(error: { code?: string; message?: string }) {
  switch (error.code) {
    case "USER_ALREADY_EXISTS":
      return "An account with this email already exists. Try logging in instead."
    case "PASSWORD_TOO_SHORT":
      return `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`
    case "INVALID_EMAIL":
      return "Enter a valid email address."
    case "INVALID_PASSWORD":
      return "That password is not valid."
    default:
      return (
        error.message || "We couldn't create your account. Please try again."
      )
  }
}

export function SignupForm() {
  const router = useRouter()
  const [values, setValues] = React.useState<FormValues>({
    name: "",
    email: "",
    image: "",
    password: "",
  })
  const [errors, setErrors] = React.useState<
    Partial<Record<FieldName, string>>
  >({})
  const [formError, setFormError] = React.useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  function updateField(field: FieldName, value: string) {
    setValues((previous) => ({ ...previous, [field]: value }))
    setErrors((previous) =>
      previous[field] ? { ...previous, [field]: undefined } : previous
    )
    setFormError(null)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    setFormError(null)
    const nextErrors = validate(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field])
      if (firstInvalid) {
        document.getElementById(`signup-${firstInvalid}`)?.focus()
      }
      return
    }

    setIsSubmitting(true)

    const { error } = await authClient.signUp.email({
      name: values.name.trim(),
      email: values.email.trim(),
      password: values.password,
      image: values.image.trim() || undefined,
    })

    if (error) {
      setFormError(getAuthErrorMessage(error))
      setIsSubmitting(false)
      return
    }

    // The sign-up response also signs the user in, so land on the home page.
    router.push("/")
    router.refresh()
  }

  return (
    <div className="w-full">
      <h2 className="sr-only">Create an account</h2>

      <form noValidate onSubmit={handleSubmit}>
        <FieldGroup className="gap-5">
          {formError ? (
            <Alert variant="destructive" className="mb-1">
              <AlertCircleIcon />
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          ) : null}

          <Field data-invalid={Boolean(errors.name)}>
            <FieldLabel htmlFor="signup-name" className={labelClassName}>
              Name
            </FieldLabel>
            <Input
              id="signup-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Rahim Ahmed"
              value={values.name}
              onChange={(event) => updateField("name", event.target.value)}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "signup-name-error" : undefined}
              disabled={isSubmitting}
              className={inputClassName}
            />
            <FieldError id="signup-name-error">{errors.name}</FieldError>
          </Field>

          <Field data-invalid={Boolean(errors.email)}>
            <FieldLabel htmlFor="signup-email" className={labelClassName}>
              Email
            </FieldLabel>
            <Input
              id="signup-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@email.com"
              value={values.email}
              onChange={(event) => updateField("email", event.target.value)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "signup-email-error" : undefined}
              disabled={isSubmitting}
              className={inputClassName}
            />
            <FieldError id="signup-email-error">{errors.email}</FieldError>
          </Field>

          <Field data-invalid={Boolean(errors.image)}>
            <FieldLabel htmlFor="signup-image" className={labelClassName}>
              Photo URL
            </FieldLabel>
            <Input
              id="signup-image"
              name="image"
              type="url"
              inputMode="url"
              autoComplete="url"
              placeholder="https://..."
              value={values.image}
              onChange={(event) => updateField("image", event.target.value)}
              aria-invalid={Boolean(errors.image)}
              aria-describedby={errors.image ? "signup-image-error" : undefined}
              disabled={isSubmitting}
              className={inputClassName}
            />
            <FieldError id="signup-image-error">{errors.image}</FieldError>
          </Field>

          <Field data-invalid={Boolean(errors.password)}>
            <FieldLabel htmlFor="signup-password" className={labelClassName}>
              Password
            </FieldLabel>
            <Input
              id="signup-password"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              value={values.password}
              onChange={(event) => updateField("password", event.target.value)}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password ? "signup-password-error" : undefined
              }
              disabled={isSubmitting}
              className={inputClassName}
            />
            <FieldError id="signup-password-error">
              {errors.password}
            </FieldError>
          </Field>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-12 w-full rounded-[10px] border-[#3B2A87] bg-[#3B2A87] text-base font-semibold text-white hover:bg-[#31217A] focus-visible:ring-[#3B2A87]/40 disabled:opacity-80 dark:border-[#A98BEA] dark:bg-[#A98BEA] dark:text-[#1B1526] dark:hover:bg-[#C9B6F5]"
          >
            {isSubmitting ? (
              <>
                <Spinner className="size-5" />
                Registering...
              </>
            ) : (
              "Register"
            )}
          </Button>
        </FieldGroup>
      </form>

      <p className="mt-6 text-center text-[15px] text-[#5B5468] dark:text-[#B9B2C9]">
        Have an account?{" "}
        <Link
          href="/signin"
          className="font-medium text-[#1F1B2E] underline underline-offset-4 transition-colors hover:text-[#3B2A87] dark:text-white dark:hover:text-[#C9B6F5]"
        >
          Login
        </Link>
      </p>
    </div>
  )
}
