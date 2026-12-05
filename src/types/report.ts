import type { ReportReason, ReportStatus, ResourceStatus } from "@/generated/prisma/enums";

export interface AdminReportEntry {
  id: string;
  reason: ReportReason;
  customReason: string | null;
  status: ReportStatus;
  createdAt: Date | string;
  resolvedAt: Date | string | null;
  reporter: { id: string; name: string };
}

export interface AdminReportGroup {
  resource: {
    id: string;
    title: string;
    url: string;
    status: ResourceStatus;
    reportCount: number;
  };
  reports: AdminReportEntry[];
}
