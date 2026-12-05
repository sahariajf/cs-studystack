import "server-only";
import { AppError } from "@/server/errors";
import { userDao, type PublicUser, type UserDao } from "@/server/dao/user.dao";
import { hashPassword, verifyPassword } from "@/server/password";
import { notificationService } from "@/server/services/notification.service";
import type { ChangePasswordInput, RegisterInput } from "@/lib/validation/auth";

/** Business rules for accounts: registering, checking a login, changing a password. */
export class AuthService {
  constructor(private readonly users: UserDao) {}

  async register(input: RegisterInput): Promise<PublicUser> {
    if (await this.users.emailExists(input.email)) {
      throw new AppError("An account with this email already exists.", 409);
    }

    const passwordHash = await hashPassword(input.password);
    const user = await this.users.create({ email: input.email, name: input.name, passwordHash });
    await notificationService.notify({ recipientId: user.id, type: "SYSTEM", message: "Welcome to CS StudyStack!", link: "/browse" });
    return user;
  }

  /**
   * Returns the user when the email and password are correct, "suspended" for a suspended
   * account (only after the password matched, so it cannot be used to probe accounts),
   * or null otherwise. Unknown email and wrong password both return null.
   */
  async verifyCredentials(
    email: string,
    password: string,
  ): Promise<PublicUser | "suspended" | null> {
    const user = await this.users.findWithPasswordByEmail(email);
    if (!user) return null;
    const valid = await verifyPassword(user.passwordHash, password);
    if (!valid) return null;
    if (user.isSuspended) return "suspended";
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      isSuspended: user.isSuspended,
      approvedSubmissionsCount: user.approvedSubmissionsCount,
      createdAt: user.createdAt,
    };
  }

  async changePassword(userId: string, input: ChangePasswordInput): Promise<void> {
    const user = await this.users.findWithPasswordById(userId);
    if (!user) throw new AppError("Account not found.", 404);
    const valid = await verifyPassword(user.passwordHash, input.currentPassword);
    if (!valid) throw new AppError("Your current password is not correct.", 400);
    await this.users.updatePasswordHash(userId, await hashPassword(input.newPassword));
  }
}

export const authService = new AuthService(userDao);
