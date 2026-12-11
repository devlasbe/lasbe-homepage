"use client";

import { useCallback, useRef, useState } from "react";
import { guestbookService } from "@/services/guestbookService";
import type { GuestbookEntryType } from "@/services/guestbookService";

type DeleteResultType = { success: boolean; error?: string };

export function useGuestbook() {
  const [entries, setEntries] = useState<GuestbookEntryType[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [retryCursor, setRetryCursor] = useState<string | null>(null);
  const submitting = useRef(false);
  const requestId = useRef(0);

  const fetchEntries = useCallback(async (next?: string) => {
    const id = ++requestId.current;
    setIsLoading(true);
    setListError(null);
    try {
      const data = await guestbookService.getEntries(next);
      if (id !== requestId.current) return;
      setEntries((previous) => next ? [...previous, ...data.entries] : data.entries);
      setCursor(data.nextCursor);
      setRetryCursor(null);
    } catch {
      if (id !== requestId.current) return;
      setRetryCursor(next ?? null);
      setListError("목록을 불러오지 못했습니다.");
    } finally {
      if (id === requestId.current) setIsLoading(false);
    }
  }, []);

  const addEntry = useCallback(async (name: string, password: string, comment: string): Promise<boolean> => {
    if (submitting.current) return false;
    submitting.current = true;
    setIsSubmitting(true);
    setFormError(null);
    try {
      await guestbookService.addEntry(name, password, comment);
      await fetchEntries();
      return true;
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "등록에 실패했습니다.");
      return false;
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }
  }, [fetchEntries]);

  const deleteEntry = useCallback(async (id: string, password: string): Promise<DeleteResultType> => {
    try {
      await guestbookService.deleteEntry(id, password);
      setEntries((previous) => previous.filter((entry) => entry.id !== id));
      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : "삭제에 실패했습니다." };
    }
  }, []);

  return { entries, cursor, isLoading, isSubmitting, listError, formError, retryCursor, fetchEntries, addEntry, deleteEntry };
}
