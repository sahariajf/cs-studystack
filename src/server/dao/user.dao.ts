import "server-only";
import { prisma } from "@/server/db";
import type { Prisma } from "@/generated/prisma/client";
import type { Role } from "@/generated/prisma/enums";

/** User data that is safe to send to the browser (never includes the password hash). */
const publicUserSelect = {
  id: true,
  email: true,
  username: true,
  role: true,
  isSuspended: true,
  approvedSubmissionsCount: true,
  createdAt: true,
} satisfies Prisma.UserSelect;

export type PublicUser = Prisma.UserGetPayload<{ select: typeof publicUserSelect }>;
export type UserWithPassword = PublicUser & { passwordHash: string };

export interface UserListParams {
  search?: string;
  role?: Role;
  page: number;
  pageSize: number;
}

/** Data access for users. Only database calls live here, no business rules. */
export interface UserDao {
  findPublicById(id: string): Promise<PublicUser | null>;
  findWithPasswordById(id: string): Promise<UserWithPassword | null>;
  findWithPasswordByEmail(email: string): Promise<UserWithPassword | null>;
  findTaken(email: string, username: string): Promise<{ email: boolean; username: boolean }>;
  create(data: { email: string; username: string; passwordHash: string }): Promise<PublicUser>;
  updatePasswordHash(id: string, passwordHash: string): Promise<void>;
  list(params: UserListParams): Promise<{ items: PublicUser[]; total: number }>;
  updateRole(id: string, role: Role): Promise<PublicUser>;
  setSuspended(id: string, suspended: boolean): Promise<PublicUser>;
  countByRole(): Promise<Record<Role, number>>;
}

class PrismaUserDao implements UserDao {
  findPublicById(id: string) {
    return prisma.user.findUnique({ where: { id }, select: publicUserSelect });
  }

  findWithPasswordById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: { ...publicUserSelect, passwordHash: true },
    });
  }

  findWithPasswordByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
      select: { ...publicUserSelect, passwordHash: true },
    });
  }

  async findTaken(email: string, username: string) {
    const rows = await prisma.user.findMany({
      where: { OR: [{ email }, { username: { equals: username, mode: "insensitive" } }] },
      select: { email: true, username: true },
    });
    return {
      email: rows.some((r) => r.email === email),
      username: rows.some((r) => r.username.toLowerCase() === username.toLowerCase()),
    };
  }

  create(data: { email: string; username: string; passwordHash: string }) {
    return prisma.user.create({ data, select: publicUserSelect });
  }

  async updatePasswordHash(id: string, passwordHash: string) {
    await prisma.user.update({ where: { id }, data: { passwordHash } });
  }

  async list({ search, role, page, pageSize }: UserListParams) {
    const where: Prisma.UserWhereInput = {
      ...(role ? { role } : {}),
      ...(search
        ? {
            OR: [
              { username: { contains: search, mode: "insensitive" } },
              { email: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    };
    const [items, total] = await prisma.$transaction([
      prisma.user.findMany({
        where,
        select: publicUserSelect,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.user.count({ where }),
    ]);
    return { items, total };
  }

  updateRole(id: string, role: Role) {
    return prisma.user.update({ where: { id }, data: { role }, select: publicUserSelect });
  }

  setSuspended(id: string, suspended: boolean) {
    return prisma.user.update({
      where: { id },
      data: { isSuspended: suspended },
      select: publicUserSelect,
    });
  }

  async countByRole() {
    const groups = await prisma.user.groupBy({ by: ["role"], _count: { _all: true } });
    const counts: Record<Role, number> = { STUDENT: 0, TRUSTED_CONTRIBUTOR: 0, ADMIN: 0 };
    for (const g of groups) counts[g.role] = g._count._all;
    return counts;
  }
}

export const userDao: UserDao = new PrismaUserDao();
