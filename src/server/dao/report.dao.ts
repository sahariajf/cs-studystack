import "server-only";
import { prisma } from "@/server/db";
import type { Prisma } from "@/generated/prisma/client";
import type { ReportReason, ReportStatus, ResourceStatus } from "@/generated/prisma/enums";
import type { AdminReportGroup } from "@/types/report";

export interface ReportTargetRow {
  id: string;
  userId: string;
  resourceId: string;
  status: ReportStatus;
  resource: { id: string; title: string; status: ResourceStatus };
}

/** Data access for resource reports. */
export interface ReportDao {
  runInTransaction<T>(fn: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T>;
  hasUserReportedReason(
    tx: Prisma.TransactionClient,
    userId: string,
    resourceId: string,
    reason: ReportReason,
  ): Promise<boolean>;
  createReport(
    tx: Prisma.TransactionClient,
    data: { userId: string; resourceId: string; reason: ReportReason; customReason: string | null },
  ): Promise<{ id: string; status: ReportStatus }>;
  incrementResourceReportCountAndMaybeFlag(
    tx: Prisma.TransactionClient,
    resourceId: string,
  ): Promise<{ reportCount: number; status: ResourceStatus }>;
  listByStatusGrouped(status: ReportStatus): Promise<AdminReportGroup[]>;
  findForResolution(tx: Prisma.TransactionClient, id: string): Promise<ReportTargetRow | null>;
  updateStatus(
    tx: Prisma.TransactionClient,
    id: string,
    status: "RESOLVED" | "DISMISSED",
    resolvedAt: Date,
  ): Promise<void>;
  archiveResource(
    tx: Prisma.TransactionClient,
    resourceId: string,
    adminId: string,
    reviewedAt: Date,
  ): Promise<void>;
}

class PrismaReportDao implements ReportDao {
  runInTransaction<T>(fn: (tx: Prisma.TransactionClient) => Promise<T>) {
    return prisma.$transaction(fn);
  }

  async hasUserReportedReason(
    tx: Prisma.TransactionClient,
    userId: string,
    resourceId: string,
    reason: ReportReason,
  ) {
    const existing = await tx.report.findUnique({
      where: { userId_resourceId_reason: { userId, resourceId, reason } },
      select: { id: true },
    });
    return existing !== null;
  }

  createReport(
    tx: Prisma.TransactionClient,
    data: { userId: string; resourceId: string; reason: ReportReason; customReason: string | null },
  ) {
    return tx.report.create({
      data,
      select: { id: true, status: true },
    });
  }

  async incrementResourceReportCountAndMaybeFlag(tx: Prisma.TransactionClient, resourceId: string) {
    const updated = await tx.resource.update({
      where: { id: resourceId },
      data: { reportCount: { increment: 1 } },
      select: { reportCount: true, status: true },
    });
    if (updated.reportCount >= 3 && updated.status === "APPROVED") {
      const flagged = await tx.resource.update({
        where: { id: resourceId },
        data: { status: "FLAGGED" },
        select: { reportCount: true, status: true },
      });
      return flagged;
    }
    return updated;
  }

  async listByStatusGrouped(status: ReportStatus): Promise<AdminReportGroup[]> {
    const rows = await prisma.report.findMany({
      where: { status },
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      select: {
        id: true,
        reason: true,
        customReason: true,
        status: true,
        createdAt: true,
        resolvedAt: true,
        user: { select: { id: true, name: true } },
        resource: {
          select: { id: true, title: true, url: true, status: true, reportCount: true },
        },
      },
    });

    const grouped = new Map<string, AdminReportGroup>();
    for (const row of rows) {
      let group = grouped.get(row.resource.id);
      if (!group) {
        group = { resource: row.resource, reports: [] };
        grouped.set(row.resource.id, group);
      }
      group.reports.push({
        id: row.id,
        reason: row.reason,
        customReason: row.customReason,
        status: row.status,
        createdAt: row.createdAt,
        resolvedAt: row.resolvedAt,
        reporter: row.user,
      });
    }
    return Array.from(grouped.values());
  }

  async findForResolution(tx: Prisma.TransactionClient, id: string) {
    // Two sequential queries instead of a nested select: inside a transaction Prisma would
    // load the relation in parallel on one connection, which pg warns about.
    const report = await tx.report.findUnique({
      where: { id },
      select: { id: true, userId: true, resourceId: true, status: true },
    });
    if (!report) return null;
    const resource = await tx.resource.findUniqueOrThrow({
      where: { id: report.resourceId },
      select: { id: true, title: true, status: true },
    });
    return { ...report, resource };
  }

  async updateStatus(
    tx: Prisma.TransactionClient,
    id: string,
    status: "RESOLVED" | "DISMISSED",
    resolvedAt: Date,
  ) {
    await tx.report.update({
      where: { id },
      data: { status, resolvedAt },
    });
  }

  async archiveResource(
    tx: Prisma.TransactionClient,
    resourceId: string,
    adminId: string,
    reviewedAt: Date,
  ) {
    await tx.resource.update({
      where: { id: resourceId },
      data: { status: "ARCHIVED", reviewedById: adminId, reviewedAt },
    });
  }
}

export const reportDao: ReportDao = new PrismaReportDao();
