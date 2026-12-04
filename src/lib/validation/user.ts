import { z } from "zod";
import { Role } from "@/generated/prisma/enums";
import { emailRule, nameRule, passwordRule } from "@/lib/validation/auth";

export const roleSchema = z.object({ role: z.enum(Role) });
export const suspendSchema = z.object({ suspended: z.boolean() });

export const listUsersQuery = z.object({
  q: z.string().trim().max(100).optional(),
  role: z.enum(Role).optional().catch(undefined),
  page: z.coerce.number().int().min(1).catch(1).default(1),
});

export type ListUsersQuery = z.infer<typeof listUsersQuery>;

/** Admin creates an account: the person logs in with this password and can change it in Settings. */
export const createUserSchema = z.object({
  name: nameRule,
  email: emailRule,
  role: z.enum(Role),
  password: passwordRule,
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
