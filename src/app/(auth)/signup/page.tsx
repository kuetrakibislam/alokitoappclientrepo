import type { Metadata } from "next"

import { AuthShell } from "../auth-shell"
import { SignupForm } from "./signup-form"

export const metadata: Metadata = {
  title: "Create an account · Alokito",
  description: "Create an account to join and host events in your area.",
}

export default function SignUpPage() {
  return (
    <AuthShell
      headline="Bring light to your area."
      description="Create an account to join and host events."
    >
      <SignupForm />
    </AuthShell>
  )
}
