import type { ResourceCardData } from "@/types/resource";

/** A collection card: counts only, no items. */
export interface CollectionSummary {
  id: string;
  title: string;
  description: string | null;
  isPublic: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
  owner: { id: string; name: string };
  /** Approved resources only (others are hidden from collections). */
  itemCount: number;
  saveCount: number;
}

export interface CollectionDetail extends CollectionSummary {
  /** In the owner's order. Only APPROVED resources. */
  items: ResourceCardData[];
}

/** For the "Add to collection" menu: my collections and which of the page's resources each holds. */
export interface PickerCollection {
  id: string;
  title: string;
  resourceIds: string[];
}
