import type { Metadata } from "next"

import { AuthShell } from "../auth-shell"
import { SignInForm } from "./signin-form"

export const metadata: Metadata = {
  title: "Login · Alokito",
  description: "Sign in to join and host events in your area.",
}

export default function SignInPage() {
  return (
    <AuthShell
      headline="Welcome back."
      description="Your next event is waiting."
    >
      <SignInForm />
    </AuthShell>
  )
}
