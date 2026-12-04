"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CollectionFormDialog,
  toastCollectionSaved,
  type CollectionFormHandle,
} from "@/components/collections/CollectionFormDialog";

/** "New collection" button: opens the dialog, then goes to the new collection. */
export function NewCollectionButton() {
  const router = useRouter();
  const dialogRef = useRef<CollectionFormHandle>(null);
  return (
    <>
      <Button variant="primary" onClick={() => dialogRef.current?.open()} className="rounded-full">
        <Plus className="size-4" aria-hidden="true" />
        New collection
      </Button>
      <CollectionFormDialog
        ref={dialogRef}
        onSaved={(collection, created) => {
          toastCollectionSaved(collection, created);
          router.push(`/collections/${collection.id}`);
        }}
      />
    </>
  );
}
