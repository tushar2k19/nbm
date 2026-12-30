import { PortalEntrySheet } from "@/components/portal/PortalEntrySheet";

type ReviewerSheetViewProps = {
  entries: Record<string, unknown>[];
  rowOffset?: number;
  loading: boolean;
  deciding: boolean;
  selectedIds: Set<string>;
  onOpenEntry: (entry: Record<string, unknown>) => void;
  onToggleEntry: (id: string, checked: boolean) => void;
  onToggleAll: (checked: boolean) => void;
  isReviewable: (status: string) => boolean;
};

export function ReviewerSheetView({
  entries,
  rowOffset = 0,
  loading,
  deciding,
  selectedIds,
  onOpenEntry,
  onToggleEntry,
  onToggleAll,
  isReviewable,
}: ReviewerSheetViewProps) {
  return (
    <PortalEntrySheet
      entries={entries}
      rowOffset={rowOffset}
      loading={loading}
      loadingMessage="Loading queue..."
      emptyMessage="No submissions to review."
      onOpenEntry={onOpenEntry}
      selection={{
        selectedIds,
        busy: deciding,
        isSelectable: isReviewable,
        onToggleEntry,
        onToggleAll,
        selectAllLabel: "Select all entries awaiting review on this page",
        rowLabel: (serial) => `Select entry ${serial} for review`,
      }}
    />
  );
}
