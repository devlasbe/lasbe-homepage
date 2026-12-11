"use client";

import { ICON_SIZE } from "@/constants/iconSizes";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/constants/profile";
import { Win95StatusBar, Win95Button } from "../ui";
import { Icon } from "@/components/ui/icon";

const email = profile.mail;
const NOTICE_DURATION_MS = 3000;

export default function MailWindow() {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [notice, setNotice] = useState("");
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(function clearNoticeTimerOnUnmount() {
    return () => {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const showNotice = (message: string) => {
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    setNotice(message);
    noticeTimerRef.current = setTimeout(() => {
      setNotice("");
      noticeTimerRef.current = null;
    }, NOTICE_DURATION_MS);
  };

  const handleSend = () => {
    const mailto = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(mailto);
    showNotice("메일 앱을 열도록 요청했습니다.");
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      showNotice("이메일 주소를 복사했습니다.");
    } catch {
      showNotice("이메일 주소를 복사하지 못했습니다.");
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-2 py-1 border-b-2 border-gray-500 bg-gray-300 flex-shrink-0">
        <Win95Button size="lg" weight="bold" className="flex items-center gap-1" onClick={handleSend}>
          <Icon.Sendmail2001 aria-hidden="true" style={{ width: ICON_SIZE.SMALL, height: ICON_SIZE.SMALL, display: "block" }} />
          <span>보내기(S)</span>
        </Win95Button>
        {notice && <span role="status" className="text-system-body">{notice}</span>}
      </div>

      {/* Header fields */}
      <div className="border-b-2 border-gray-500 flex-shrink-0">
        <div className="flex items-center px-2 py-1 border-b border-gray-200">
          <span className="text-system-body w-20 shrink-0">받는 사람:</span>
          <span className="text-system-body text-blue-900 break-all">{email}</span>
          <Win95Button className="ml-2" onClick={handleCopy}>복사</Win95Button>
        </div>
        <div className="flex items-center px-2 py-1">
          <span className="text-system-body w-20 shrink-0">제목(U):</span>
          <input
            type="text"
            className="flex-1 text-system-body bg-white win95-sunken px-1 py-0.5 outline-none"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="제목을 입력해 주세요"
          />
        </div>
      </div>

      {/* Body */}
      <textarea
        className="flex-1 text-system-body bg-white win95-sunken p-2 outline-none resize-none"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="메시지를 입력해 주세요"
      />

      <Win95StatusBar>
        <span>준비</span>
      </Win95StatusBar>
    </div>
  );
}
