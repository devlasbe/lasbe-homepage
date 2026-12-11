import type { GuestbookGetResponseType, GuestbookPostResponseType, GuestbookDeleteResponseType } from "@/app/api/guestbook/guestbook.types";

export type { GuestbookEntryType } from "@/app/api/guestbook/guestbook.types";

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

const parseGetResponse = (value: unknown): GuestbookGetResponseType => {
  if (!isRecord(value) || !Array.isArray(value.entries) || !(value.nextCursor === null || typeof value.nextCursor === "string")) throw new Error("목록 응답이 올바르지 않습니다.");
  const entries = value.entries;
  const parsedEntries = entries.map((entry) => {
    if (!isRecord(entry) || typeof entry.id !== "string" || typeof entry.name !== "string" || typeof entry.comment !== "string" || typeof entry.createdAt !== "string") throw new Error("목록 응답이 올바르지 않습니다.");
    return { id: entry.id, name: entry.name, comment: entry.comment, createdAt: entry.createdAt };
  });
  return { entries: parsedEntries, nextCursor: value.nextCursor };
};

const parsePostResponse = (value: unknown): GuestbookPostResponseType => {
  if (!isRecord(value) || typeof value.id !== "string" || typeof value.success !== "boolean") throw new Error("등록 응답이 올바르지 않습니다.");
  return { id: value.id, success: value.success };
};

const parseDeleteResponse = (value: unknown): GuestbookDeleteResponseType => {
  if (!isRecord(value) || typeof value.success !== "boolean") throw new Error("삭제 응답이 올바르지 않습니다.");
  return { success: value.success };
};

const readErrorMessage = (value: unknown, fallback: string): string => {
  if (!isRecord(value) || typeof value.error !== "string") return fallback;
  return value.error;
};

export const guestbookService = {
  getEntries: async (cursor?: string): Promise<GuestbookGetResponseType> => {
    const url = cursor ? `/api/guestbook?cursor=${encodeURIComponent(cursor)}` : "/api/guestbook";
    const response = await fetch(url);
    if (!response.ok) throw new Error("목록을 불러오지 못했습니다.");
    const data: unknown = await response.json();
    return parseGetResponse(data);
  },
  addEntry: async (name: string, password: string, comment: string): Promise<GuestbookPostResponseType> => {
    const response = await fetch("/api/guestbook", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, password, comment }) });
    const data: unknown = await response.json();
    if (!response.ok) throw new Error(readErrorMessage(data, "등록에 실패했습니다."));
    return parsePostResponse(data);
  },
  deleteEntry: async (id: string, password: string): Promise<GuestbookDeleteResponseType> => {
    const response = await fetch(`/api/guestbook/${id}`, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
    const data: unknown = await response.json();
    if (!response.ok) throw new Error(readErrorMessage(data, "삭제에 실패했습니다."));
    return parseDeleteResponse(data);
  },
};
