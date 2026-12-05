import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import {
  notificationDao,
  type CreateNotificationData,
  type NotificationDao,
} from "@/server/dao/notification.dao";

/** Sends in-app notifications, optionally inside a caller's database transaction. */
export class NotificationService {
  constructor(private readonly notifications: NotificationDao) {}

  notify(data: CreateNotificationData, tx?: Prisma.TransactionClient) {
    return this.notifications.create(data, tx);
  }

  notifyMany(items: CreateNotificationData[], tx?: Prisma.TransactionClient) {
    return this.notifications.createMany(items, tx);
  }
}

export const notificationService = new NotificationService(notificationDao);
