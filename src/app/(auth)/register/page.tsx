import type { Metadata } from "next";
import { Award, Bookmark, Share2 } from "lucide-react";
import { AuthShell } from "../AuthShell";
import { AUTH_IMAGES } from "../auth-image";
import { RegisterForm } from "./RegisterForm";

export const metadata: Metadata = { title: "Create an account" };

export default function RegisterPage() {
  return (
    <AuthShell
      image={AUTH_IMAGES.register ?? AUTH_IMAGES.login}
      headline="Join the students building a better way to learn CS."
      perks={[
        { icon: Bookmark, label: "Bookmark resources and track your progress" },
        { icon: Share2, label: "Share links that helped you" },
        { icon: Award, label: "Earn badges for helping others" },
      ]}
    >
      <RegisterForm />
    </AuthShell>
  );
}
