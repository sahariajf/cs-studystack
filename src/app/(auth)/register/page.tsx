import type { Metadata } from "next";
import { AuthShell } from "../AuthShell";
import { RegisterForm } from "./RegisterForm";

export const metadata: Metadata = { title: "Create an account" };

export default function RegisterPage() {
  return (
    <AuthShell
      headline="Join the students building a better way to learn CS."
      points={[
        "Save resources and track what you have finished",
        "Share links that helped you and earn badges",
        "See your progress grow on your own dashboard",
      ]}
    >
      <RegisterForm />
    </AuthShell>
  );
}
