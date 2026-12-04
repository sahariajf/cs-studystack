import type { Metadata } from "next";
import { BadgeCheck, FolderHeart, Star } from "lucide-react";
import { AuthShell } from "../AuthShell";
import { AUTH_IMAGES } from "../auth-image";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { callbackUrl } = await searchParams;
  return (
    <AuthShell
      image={AUTH_IMAGES.login}
      headline="Learn computer science from resources students trust."
      perks={[
        { icon: BadgeCheck, label: "Every link checked by an admin" },
        { icon: Star, label: "Rated and reviewed by students like you" },
        { icon: FolderHeart, label: "Save, collect and track what you finish" },
      ]}
    >
      <LoginForm callbackUrl={typeof callbackUrl === "string" ? callbackUrl : "/"} />
    </AuthShell>
  );
}
