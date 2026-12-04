"use server";

import { z } from "zod";
import { changePasswordSchema } from "@/lib/validation/auth";
import { authService } from "@/server/services/auth.service";
import { requireUser } from "@/server/auth/session";
import { AppError } from "@/server/errors";

export interface ChangePasswordState {
  ok?: boolean;
  error?: string;
  fieldErrors?: Partial<Record<"currentPassword" | "newPassword", string>>;
}

export async function changePasswordAction(
  _prev: ChangePasswordState,
  formData: FormData,
): Promise<ChangePasswordState> {
  const user = await requireUser("/settings");
  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
  });
  if (!parsed.success) {
    const flat = z.flattenError(parsed.error).fieldErrors;
    return {
      fieldErrors: {
        currentPassword: flat.currentPassword?.[0],
        newPassword: flat.newPassword?.[0],
      },
    };
  }

  try {
    await authService.changePassword(user.id, parsed.data);
    return { ok: true };
  } catch (error) {
    if (error instanceof AppError) return { fieldErrors: { currentPassword: error.message } };
    console.error("change password failed", error);
    return { error: "Something went wrong. Please try again." };
  }
}
