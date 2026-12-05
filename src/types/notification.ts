import type { NotificationType } from "@/generated/prisma/enums";

/** One notification as the API and the /notifications page see it. */
export interface NotificationItem {
  id: string;
  type: NotificationType;
  message: string;
  link: string | null;
  isRead: boolean;
  createdAt: Date | string;
}

/** GET /api/notifications?page= */
export interface NotificationPage {
  items: NotificationItem[];
  total: number;
  unread: number;
  page: number;
  pageCount: number;
}
