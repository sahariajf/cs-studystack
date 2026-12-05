import { z } from "zod";
import { checkPasswordStrength } from "@/lib/password-strength";

export const emailRule = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address."));
export const nameRule = z.string().trim().min(2, "Enter a name.").max(80, "Use at most 80 characters.");

/** A new password: 8–128 characters and not one of the passwords attackers try first. */
export const passwordRule = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(128, "Use at most 128 characters.")
  .refine((p) => p.length < 8 || checkPasswordStrength(p).score > 0, {
    message: "This password is too easy to guess. Try a short phrase of 3–4 random words.",
  });

export const loginSchema = z.object({
  email: emailRule,
  password: z.string().min(1, "Enter your password."),
});

export const registerSchema = z
  .object({
    name: nameRule,
    email: emailRule,
    password: passwordRule,
  })
  .refine((v) => checkPasswordStrength(v.password, [v.name, v.email]).score > 0 || v.password.length < 8, {
    path: ["password"],
    message: "Leave your name and email out of your password.",
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password."),
    newPassword: passwordRule,
  })
  .refine((v) => v.currentPassword !== v.newPassword, {
    path: ["newPassword"],
    message: "Choose a password different from the current one.",
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
