import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Join Tailwind classes; later classes win over earlier ones (e.g. a custom padding). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
