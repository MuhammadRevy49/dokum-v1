"use client";

import { useState } from "react";
import { FolderInput, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { EventCategory } from "@/lib/types";

interface BulkActionBarProps {
  selectedCount: number;
  categories: EventCategory[];
  onMoveToCategory: (targetCategoryId: string | null) => void;
  onDeleteSelected: () => void;
  onClearSelection: () => void;
}

export function BulkActionBar({
  selectedCount,
  categories,
  onMoveToCategory,
  onDeleteSelected,
  onClearSelection,
}: BulkActionBarProps) {
  const [targetValue, setTargetValue] = useState<string>("");

  if (selectedCount === 0) return null;

  const handleApplyMove = () => {
    if (!targetValue) return;
    onMoveToCategory(targetValue === "__uncategorized__" ? null : targetValue);
    setTargetValue("");
  };

  return (
    <div className="fixed inset-x-0 bottom-16 z-40 mx-auto w-[calc(100%-1.5rem)] max-w-3xl md:bottom-4">
      <div className="flex flex-col gap-2.5 rounded-2xl border border-border bg-card/95 p-3 shadow-xl backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-primary px-2 text-xs font-bold text-primary-foreground">
            {selectedCount}
          </span>
          <span>file terpilih</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={targetValue}
            onValueChange={(val) => setTargetValue(val ?? "")}
          >
            <SelectTrigger className="w-[210px] rounded-xl sm:w-[240px]" size="sm">
              <SelectValue placeholder="Pindahkan ke Kategori..." />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
              <SelectItem value="__uncategorized__">Uncategorized</SelectItem>
            </SelectContent>
          </Select>

          <Button
            size="sm"
            onClick={handleApplyMove}
            disabled={!targetValue}
            className="rounded-full"
          >
            <FolderInput className="mr-1.5 h-3.5 w-3.5" />
            Pindahkan
          </Button>

          <Button
            size="sm"
            variant="destructive"
            onClick={onDeleteSelected}
            title="Hapus file terpilih"
            className="rounded-full"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>

          <Button
            size="icon-sm"
            variant="ghost"
            onClick={onClearSelection}
            title="Batal pilih"
            className="rounded-full"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
