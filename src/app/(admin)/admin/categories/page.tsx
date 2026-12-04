import type { Metadata } from "next";
import { Lightbulb } from "lucide-react";
import { requireAdmin } from "@/server/auth/session";
import { categoryService } from "@/server/services/category.service";
import { CategoryManager } from "./CategoryManager";

export const metadata: Metadata = { title: "Categories" };

export default async function AdminCategoriesPage() {
  await requireAdmin();
  const categories = await categoryService.listForAdmin();
  const waiting = categories.reduce((sum, c) => sum + c.topics.filter((t) => !t.isApproved).length, 0);

  return (
    <div>
      <h1 className="text-3xl font-display font-normal tracking-wide">Categories</h1>
      <p className="mt-1 text-text-muted">
        {categories.length} categor{categories.length === 1 ? "y" : "ies"} and their topics.
      </p>
      <p
        className={`mt-4 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium ${waiting > 0 ? "bg-pending-soft text-text-main" : "bg-surface-muted text-text-muted"}`}
      >
        <Lightbulb className="size-4" aria-hidden="true" />
        {waiting} topic suggestion{waiting === 1 ? "" : "s"} waiting
      </p>
      <CategoryManager categories={categories} />
    </div>
  );
}
