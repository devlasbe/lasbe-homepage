"use client";

import { useEffect, useState } from "react";
import { GUESTBOOK_LIMITS } from "@/constants/guestbook";
import { useGuestbook } from "@/hooks/useGuestbook";
import { Win95StatusBar, Win95Button, Win95Input } from "../ui";

// ── 입력 최대 길이 ──
const MAX_NAME_LENGTH = GUESTBOOK_LIMITS.name;
const MAX_COMMENT_LENGTH = GUESTBOOK_LIMITS.comment;
const MAX_PASSWORD_LENGTH = GUESTBOOK_LIMITS.password;

function formatDate(isoString: string): string {
  const d = new Date(isoString);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function GuestbookWindow() {
  const { entries, cursor, isLoading, isSubmitting, listError, formError, retryCursor, fetchEntries, addEntry, deleteEntry } =
    useGuestbook();

  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [comment, setComment] = useState("");
  const [hasLoadedEntries, setHasLoadedEntries] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // 삭제 플로우 상태
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteErrors, setDeleteErrors] = useState<Record<string, string>>({});

  useEffect(function loadGuestbook() {
    let isActive = true;
    const finishLoadingEntries = () => {
      if (isActive) setHasLoadedEntries(true);
    };
    void fetchEntries().then(finishLoadingEntries);
    return () => {
      isActive = false;
    };
  }, [fetchEntries]);

  const isListLoading = !hasLoadedEntries || isLoading;

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setSubmitted(false);
    const ok = await addEntry(name.trim(), password, comment.trim());
    if (ok) {
      setName("");
      setPassword("");
      setComment("");
      setSubmitted(true);
    }
  };

  const handleDeleteClick = (id: string) => {
    setDeletingId(id);
    setDeletePassword("");
    setDeleteErrors((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const handleDeleteCancel = () => {
    setDeletingId(null);
    setDeletePassword("");
  };

  const handleDeleteConfirm = async (id: string) => {
    const result = await deleteEntry(id, deletePassword);
    if (result.success) {
      setDeletingId(null);
      setDeletePassword("");
    } else {
      setDeleteErrors((prev) => ({ ...prev, [id]: result.error ?? "삭제하지 못했습니다." }));
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-2 py-1 border-b-2 border-gray-500 bg-gray-300 flex-shrink-0">
        <Win95Button size="lg" className="flex items-center gap-1" onClick={() => fetchEntries()} disabled={isLoading}>
          <span>🔄</span>
          <span>새로고침(R)</span>
        </Win95Button>
        {submitted && (
          <span className="text-system-body text-green-500">✓ 등록되었습니다.</span>
        )}
      </div>

      {/* Form */}
      <div className="border-b-2 border-gray-500 px-2 py-2 flex-shrink-0 bg-gray-300">
        <div className="flex flex-col sm:flex-row gap-1 sm:gap-2 mb-1">
          <div className="flex items-center gap-1 flex-1">
            <label htmlFor="guestbook-name" className="text-system-body w-14 shrink-0">이름:</label>
            <Win95Input
              id="guestbook-name"
              type="text"
              className="flex-1"
              value={name}
              onChange={(e) => setName(e.target.value.slice(0, MAX_NAME_LENGTH))}
              placeholder="이름"
              maxLength={MAX_NAME_LENGTH}
            />
          </div>
          <div className="flex items-center gap-1 flex-1">
            <label htmlFor="guestbook-password" className="text-system-body w-20 shrink-0">비밀번호:</label>
            <Win95Input
              id="guestbook-password"
              type="password"
              className="flex-1"
              value={password}
              onChange={(e) => setPassword(e.target.value.slice(0, MAX_PASSWORD_LENGTH))}
              placeholder="비밀번호"
              maxLength={MAX_PASSWORD_LENGTH}
            />
          </div>
        </div>
        <div className="flex items-center gap-1 mb-1">
          <label htmlFor="guestbook-comment" className="text-system-body w-14 shrink-0">댓글:</label>
          <textarea
            id="guestbook-comment"
            className="flex-1 min-w-0 text-system-body bg-white win95-sunken px-1 py-0.5"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="방명록을 남겨 주세요."
            maxLength={MAX_COMMENT_LENGTH}
            rows={3}
          />
        </div>
        <div className="flex items-center justify-between">
          {formError && (
            <span className="text-system-body text-red-500">{formError}</span>
          )}
          <span className="text-system-caption text-gray-700 ml-auto mr-2">{comment.length}/{MAX_COMMENT_LENGTH}</span>
          <div>
            <Win95Button size="lg" onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting ? "등록 중..." : "등록(A)"}
            </Win95Button>
          </div>
        </div>
      </div>

      {/* Entry list */}
      <div className="flex-1 min-h-0 overflow-y-auto bg-white win95-sunken">
        {isListLoading && entries.length === 0 && (
          <div className="flex items-center justify-center h-full text-system-body text-gray-700">
            불러오는 중...
          </div>
        )}
        {listError && (
          <div role="alert" className="flex flex-wrap items-center gap-2 p-3 text-system-body text-red-900">
            <span>{listError}</span>
            <Win95Button onClick={() => fetchEntries(retryCursor ?? undefined)}>다시 시도</Win95Button>
          </div>
        )}
        {!isListLoading && !listError && entries.length === 0 && (
          <div className="flex items-center justify-center h-full text-system-body text-gray-700">
            아직 글이 없습니다. 첫 글을 남겨 주세요.
          </div>
        )}
        {entries.map((entry) => (
            <div key={entry.id} className="border-b border-gray-200 px-3 py-2">
              {/* Entry header */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-system-body font-bold truncate">▌ {entry.name}</span>
                  <span className="text-system-caption text-gray-700 shrink-0">
                    {formatDate(entry.createdAt)}
                  </span>
                </div>
                {deletingId !== entry.id && (
                  <Win95Button className="shrink-0" onClick={() => handleDeleteClick(entry.id)}>
                    삭제
                  </Win95Button>
                )}
              </div>

              {/* Comment */}
              <p className="text-system-body mt-0.5 break-words whitespace-pre-wrap pl-3">
                {entry.comment}
              </p>

              {/* Delete flow */}
              {deletingId === entry.id && (
                <div className="mt-1 flex flex-col sm:flex-row items-start sm:items-center gap-1">
                  <label htmlFor={`delete-password-${entry.id}`} className="text-system-caption">비밀번호:</label>
                  <Win95Input
                    id={`delete-password-${entry.id}`}
                    type="password"
                    className="w-32"
                    value={deletePassword}
                    onChange={(e) => setDeletePassword(e.target.value)}
                    placeholder="비밀번호"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleDeleteConfirm(entry.id);
                      if (e.key === "Escape") handleDeleteCancel();
                    }}
                  />
                  <div className="flex gap-1">
                    <Win95Button onClick={() => handleDeleteConfirm(entry.id)}>
                      확인
                    </Win95Button>
                    <Win95Button onClick={handleDeleteCancel}>
                      취소
                    </Win95Button>
                  </div>
                  {deleteErrors[entry.id] && (
                    <span className="text-system-caption text-red-500">
                      {deleteErrors[entry.id]}
                    </span>
                  )}
                </div>
              )}
            </div>
          ))}
        {isListLoading && entries.length > 0 && (
          <div className="p-3 text-system-body text-gray-700">
            불러오는 중...
          </div>
        )}
        {cursor && !listError && (
          <div className="p-3"><Win95Button disabled={isLoading} onClick={() => fetchEntries(cursor)}>더 보기</Win95Button></div>
        )}
      </div>

      <Win95StatusBar>
        <span>{entries.length}개의 방명록</span>
      </Win95StatusBar>
    </div>
  );
}
