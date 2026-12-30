import {
  createEntryComment,
  createMonthlyEntry,
  fetchEntryComments,
  resolveEntryComments,
  type EntryCommentThread,
  fetchMonthlyEntries,
  fetchStateUsersDirectory,
  patchMonthlyEntryStatus,
  reviewMonthlyEntries,
  submitMonthlyEntryDrafts,
  updateMonthlyEntry as apiUpdateMonthlyEntry,
  type MonthlyEntryQuery,
} from "@/lib/portal-client";
import type { ReportingPeriods } from "@/lib/reporting-period";

export type MonthlyEntryList = {
  entries: Record<string, unknown>[];
  periods: ReportingPeriods;
};

export async function listMonthlyEntries(opts: MonthlyEntryQuery): Promise<MonthlyEntryList> {
  return fetchMonthlyEntries(opts);
}

export async function listMonthlyEntriesForState(
  _stateCode: string,
  opts: MonthlyEntryQuery,
): Promise<MonthlyEntryList> {
  return fetchMonthlyEntries(opts);
}

export async function insertMonthlyEntryRow(body: Record<string, unknown>) {
  return createMonthlyEntry(body);
}

export async function updateMonthlyEntryRow(id: string, body: Record<string, unknown>) {
  return apiUpdateMonthlyEntry({ id, ...body });
}

export async function updateEntryStatus(id: string, status: string) {
  return patchMonthlyEntryStatus(id, status);
}

export async function reviewEntries(ids: string[], status: string) {
  return reviewMonthlyEntries(ids, status);
}

export async function submitDraftEntries(ids: string[], monthYear: string) {
  return submitMonthlyEntryDrafts(ids, monthYear);
}

export async function listComments(entryId: string): Promise<EntryCommentThread> {
  return fetchEntryComments(entryId);
}

export async function markCommentsResolved(entryId: string) {
  return resolveEntryComments(entryId);
}

export async function insertComment(payload: {
  entry_id: string;
  author_id: string;
  author_role: string;
  message: string;
}) {
  return createEntryComment(payload.entry_id, payload.message);
}

export async function listStateUsers() {
  return fetchStateUsersDirectory();
}
