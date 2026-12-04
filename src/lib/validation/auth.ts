import { z } from "zod";

export const emailRule = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address."));
export const nameRule = z.string().trim().min(2, "Enter a name.").max(80, "Use at most 80 characters.");

export const passwordRule = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(128, "Use at most 128 characters.");

export const loginSchema = z.object({
  email: emailRule,
  password: z.string().min(1, "Enter your password."),
});

export const registerSchema = z.object({
  name: nameRule,
  email: emailRule,
  password: passwordRule,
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
