import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import type { NotificationType } from "@/generated/prisma/enums";
import { AppError } from "@/server/errors";
import { notificationDao, type NotificationDao } from "@/server/dao/notification.dao";
import type { NotificationPage } from "@/types/notification";

export const NOTIFICATIONS_PAGE_SIZE = 20;

export interface NotifyInput {
  recipientId: string;
  type: NotificationType;
  message: string;
  /** Where clicking the notification goes, e.g. `/resources/<id>`. */
  link?: string;
}

/** In-app notifications: sending them (used by other services) and reading my own. */
export class NotificationService {
  constructor(private readonly notifications: NotificationDao) {}

  /**
   * Creates one notification. Pass `tx` to make it part of a bigger transaction,
   * so it is only saved when everything else is saved too.
   *
   * @example
   *   await notificationService.notify(
   *     { recipientId: userId, type: "APPROVAL", message: "Your link is now live.", link: `/resources/${id}` },
   *     tx,
   *   );
   */
  notify(input: NotifyInput, tx?: Prisma.TransactionClient) {
    return this.notifications.create(input, tx);
  }

  /**
   * Sends the same notification to several people at once (one insert).
   *
   * @example
   *   await notificationService.notifyMany(adminIds, { type: "SYSTEM", message: "New report waiting." }, tx);
   */
  notifyMany(
    recipientIds: string[],
    input: Omit<NotifyInput, "recipientId">,
    tx?: Prisma.TransactionClient,
  ) {
    const unique = Array.from(new Set(recipientIds));
    return this.notifications.createMany(
      unique.map((recipientId) => ({ ...input, recipientId })),
      tx,
    );
  }

  async listMine(userId: string, page: number): Promise<NotificationPage> {
    const { items, total, unread } = await this.notifications.listForRecipient(
      userId,
      page,
      NOTIFICATIONS_PAGE_SIZE,
    );
    return {
      items,
      total,
      unread,
      page,
      pageCount: Math.max(1, Math.ceil(total / NOTIFICATIONS_PAGE_SIZE)),
    };
  }

  /** 404 (not 403) for someone else's notification, so ids cannot be probed. */
  async markRead(userId: string, id: string) {
    const changed = await this.notifications.markRead(userId, id);
    if (!changed) throw new AppError("Notification not found.", 404);
    return { id, isRead: true };
  }

  async markAllRead(userId: string) {
    return { updated: await this.notifications.markAllRead(userId) };
  }
}

export const notificationService = new NotificationService(notificationDao);
