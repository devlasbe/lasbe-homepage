"use client";

import Image from "next/image";
import { useViewCountContext } from "@/components/contexts/viewCountContext";
import { profile } from "@/constants/profile";
import { APP } from "@/constants/app";

// ── 프로필 표시 데이터 ──
const PROFILE = [
  { label: "이름", value: profile.name },
  { label: "생년월일", value: profile.birthday },
  { label: "위치", value: profile.location },
  { label: "메일", value: profile.mail },
];
import { Win95StatusBar } from "../ui";

// ── 레이아웃 ──
const CHARACTER_SIZE = 120;

export default function MyProfileWindow() {
  const { today: todayCount, total: totalCount } = useViewCountContext();
  const now = new Date();
  const years = now.getFullYear() - profile.careerStart.year - (now.getMonth() + 1 < profile.careerStart.month ? 1 : 0);

  return (
    <div className="flex flex-col h-full text-system-body">
      {/* Profile header */}
      <div className="flex flex-wrap sm:flex-nowrap items-center gap-4 p-4 border-b-2 border-gray-500 bg-gray-300 flex-shrink-0">
        <div
          className="win95-raised shrink-0 overflow-hidden bg-gray-500"
          style={{ width: CHARACTER_SIZE, height: CHARACTER_SIZE }}
        >
          <Image
            src="/lasbe_character.jpg"
            alt="라스베 캐릭터"
            width={CHARACTER_SIZE}
            height={CHARACTER_SIZE}
            className="object-cover w-full h-full"
            priority
          />
        </div>
        <div>
          <p className="font-bold text-system-heading leading-tight">{profile.name}</p>
          <p className="text-system-caption text-blue-900 font-bold mt-0.5">{profile.title}</p>
          <p className="text-system-caption text-gray-700 mt-1 leading-snug">
            {profile.introduction}
          </p>
          <p className="text-system-caption text-gray-700 mt-1 leading-snug">
            {profile.interests}
          </p>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto bg-gray-300 p-3 space-y-3">
        {/* Profile info */}
        <fieldset className="win95-raised p-2">
          <legend className="px-1 text-system-caption font-bold">기본 정보</legend>
          <div className="space-y-1.5 pt-1">
            {PROFILE.map(({ label, value }) => (
              <div key={label} className="flex items-center gap-2 text-system-caption">
                <span className="w-20 text-right shrink-0 text-gray-700">{label}:</span>
                <div className="flex-1 win95-sunken bg-white px-2 py-0.5">
                  <span>{value}</span>
                </div>
              </div>
            ))}
          </div>
        </fieldset>

        {/* Career summary */}
        <fieldset className="win95-raised p-2">
          <legend className="px-1 text-system-caption font-bold">경력 요약</legend>
          <div className="space-y-1.5 pt-1">
            {[
              { label: "총 경력", value: `${years}년+ (${profile.careerStart.year}.${String(profile.careerStart.month).padStart(2, "0")} ~ 재직 중)` },
              { label: "주력 분야", value: profile.specialty },
              { label: "현재 상태", value: profile.status },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center gap-2 text-system-caption">
                <span className="w-20 text-right shrink-0 text-gray-700">{label}:</span>
                <div className="flex-1 win95-sunken bg-white px-2 py-0.5">
                  <span>{value}</span>
                </div>
              </div>
            ))}
          </div>
        </fieldset>

        {/* Visitor counter */}
        <fieldset className="win95-raised p-2">
          <legend className="px-1 text-system-caption font-bold">방문자 카운터</legend>
          <div className="flex gap-3 pt-1">
            <div className="flex-1 win95-sunken bg-blue-900 p-2 text-center">
              <p className="text-gray-300 text-system-caption">오늘 방문자</p>
              <p className="text-white font-bold text-system-heading tabular-nums mt-1">
                {todayCount === null ? "···" : todayCount.toLocaleString()}
              </p>
            </div>
            <div className="flex-1 win95-sunken bg-blue-900 p-2 text-center">
              <p className="text-gray-300 text-system-caption">누적 방문자</p>
              <p className="text-white font-bold text-system-heading tabular-nums mt-1">
                {totalCount === null ? "···" : totalCount.toLocaleString()}
              </p>
            </div>
          </div>
        </fieldset>
      </div>

      <Win95StatusBar>
        <span>사용자 속성 - {APP.NAME} {APP.VERSION}</span>
      </Win95StatusBar>
    </div>
  );
}
