import "server-only";
import { prisma } from "@/server/db";
import type { Prisma } from "@/generated/prisma/client";
import type { NotificationType } from "@/generated/prisma/enums";

export type DbClient = Prisma.TransactionClient | typeof prisma;

export interface CreateNotificationData {
  recipientId: string;
  type: NotificationType;
  message: string;
  link?: string | null;
}

const notificationSelect = {
  id: true,
  type: true,
  message: true,
  link: true,
  isRead: true,
  createdAt: true,
} satisfies Prisma.NotificationSelect;

export type NotificationRow = Prisma.NotificationGetPayload<{ select: typeof notificationSelect }>;

/** Data access for user notifications. Only database calls live here, no business rules. */
export interface NotificationDao {
  create(data: CreateNotificationData, tx?: Prisma.TransactionClient): Promise<void>;
  createMany(items: CreateNotificationData[], tx?: Prisma.TransactionClient): Promise<void>;
  /** One page of my notifications, newest first. */
  listForRecipient(
    recipientId: string,
    page: number,
    pageSize: number,
  ): Promise<{ items: NotificationRow[]; total: number; unread: number }>;
  /** Marks one of MY notifications read. Returns false when it is not mine or does not exist. */
  markRead(recipientId: string, id: string): Promise<boolean>;
  /** Returns how many were changed. */
  markAllRead(recipientId: string): Promise<number>;
}

class PrismaNotificationDao implements NotificationDao {
  async create(data: CreateNotificationData, tx?: Prisma.TransactionClient) {
    const db: DbClient = tx ?? prisma;
    await db.notification.create({
      data: {
        recipientId: data.recipientId,
        type: data.type,
        message: data.message,
        link: data.link ?? null,
      },
    });
  }

  async createMany(items: CreateNotificationData[], tx?: Prisma.TransactionClient) {
    if (items.length === 0) return;
    const db: DbClient = tx ?? prisma;
    await db.notification.createMany({
      data: items.map((item) => ({
        recipientId: item.recipientId,
        type: item.type,
        message: item.message,
        link: item.link ?? null,
      })),
    });
  }

  async listForRecipient(recipientId: string, page: number, pageSize: number) {
    const [items, total, unread] = await prisma.$transaction([
      prisma.notification.findMany({
        where: { recipientId },
        select: notificationSelect,
        orderBy: [{ createdAt: "desc" }, { id: "asc" }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.notification.count({ where: { recipientId } }),
      prisma.notification.count({ where: { recipientId, isRead: false } }),
    ]);
    return { items, total, unread };
  }

  async markRead(recipientId: string, id: string) {
    // The recipient is part of the filter, so nobody can mark someone else's notification.
    const result = await prisma.notification.updateMany({
      where: { id, recipientId },
      data: { isRead: true },
    });
    return result.count > 0;
  }

  async markAllRead(recipientId: string) {
    const result = await prisma.notification.updateMany({
      where: { recipientId, isRead: false },
      data: { isRead: true },
    });
    return result.count;
  }
}

export const notificationDao: NotificationDao = new PrismaNotificationDao();
