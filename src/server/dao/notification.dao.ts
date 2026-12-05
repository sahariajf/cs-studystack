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

/** Data access for user notifications. Only database calls live here, no business rules. */
export interface NotificationDao {
  create(data: CreateNotificationData, tx?: Prisma.TransactionClient): Promise<void>;
  createMany(items: CreateNotificationData[], tx?: Prisma.TransactionClient): Promise<void>;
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
}

export const notificationDao: NotificationDao = new PrismaNotificationDao();
