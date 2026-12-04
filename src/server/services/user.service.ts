import "server-only";
import { AppError } from "@/server/errors";
import { userDao, type PublicUser, type UserDao } from "@/server/dao/user.dao";
import type { Role } from "@/generated/prisma/enums";
import type { ListUsersQuery } from "@/lib/validation/user";

export const USERS_PAGE_SIZE = 20;

/** Admin user-management rules. */
export class UserService {
  constructor(private readonly users: UserDao) {}

  async listUsers(query: ListUsersQuery) {
    const { items, total } = await this.users.list({
      search: query.q || undefined,
      role: query.role,
      page: query.page,
      pageSize: USERS_PAGE_SIZE,
    });
    return {
      items,
      total,
      page: query.page,
      pageCount: Math.max(1, Math.ceil(total / USERS_PAGE_SIZE)),
    };
  }

  countByRole() {
    return this.users.countByRole();
  }

  async changeRole(actor: PublicUser, targetId: string, role: Role): Promise<PublicUser> {
    if (actor.id === targetId) throw new AppError("You cannot change your own role.", 400);
    const target = await this.users.findPublicById(targetId);
    if (!target) throw new AppError("User not found.", 404);
    return this.users.updateRole(targetId, role);
  }

  async setSuspended(actor: PublicUser, targetId: string, suspended: boolean): Promise<PublicUser> {
    if (actor.id === targetId) throw new AppError("You cannot suspend your own account.", 400);
    const target = await this.users.findPublicById(targetId);
    if (!target) throw new AppError("User not found.", 404);
    if (suspended && target.role === "ADMIN") {
      throw new AppError("Change this admin's role first, then suspend the account.", 400);
    }
    return this.users.setSuspended(targetId, suspended);
  }
}

export const userService = new UserService(userDao);
