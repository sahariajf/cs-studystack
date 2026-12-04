"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

/** Shows a one-time welcome message after registering, then cleans the URL. */
export function WelcomeToast() {
  const router = useRouter();
  useEffect(() => {
    toast.success("Welcome to CS StudyStack! Your account is ready.");
    router.replace("/", { scroll: false });
  }, [router]);
  return null;
}
