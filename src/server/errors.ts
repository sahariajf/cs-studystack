/**
 * An expected business-rule failure (e.g. "Email already registered").
 * Services throw it; routes and server actions turn it into a user-facing message.
 * Anything that is not an AppError is a real bug and is reported as a generic error.
 */
export class AppError extends Error {
  constructor(
    message: string,
    public readonly status: number = 400,
  ) {
    super(message);
    this.name = "AppError";
  }
}
