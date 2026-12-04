import type { Metadata } from "next";
import { AuthShell } from "../AuthShell";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { callbackUrl } = await searchParams;
  return (
    <AuthShell
      headline="Learn computer science from resources students trust."
      points={[
        "Free tutorials, videos and courses, checked by admins",
        "Rated and reviewed by students like you",
        "Bookmark, collect and track what you finish",
      ]}
    >
      <LoginForm callbackUrl={typeof callbackUrl === "string" ? callbackUrl : "/"} />
    </AuthShell>
  );
}
