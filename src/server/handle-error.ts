import "server-only";
import { z } from "zod";
import { fail } from "@/lib/api-response";
import { AppError } from "@/server/errors";

/**
 * Turns any error thrown inside a route handler into the standard { success: false } response.
 * AppError → its own message and status; zod errors → 400 with the first message;
 * anything else is a bug → logged, generic 500.
 */
export function handleRouteError(error: unknown) {
  if (error instanceof AppError) return fail(error.message, error.status);
  if (error instanceof z.ZodError) return fail(error.issues[0]?.message ?? "Invalid request.", 400);
  if (error instanceof SyntaxError) return fail("The request body is not valid JSON.", 400);
  console.error(error);
  return fail("Something went wrong on our side. Please try again.", 500);
}
