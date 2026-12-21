"use client";

import dynamic from "next/dynamic";
import MailWindow from "@/components/windows/MailWindow";
import ReadmeWindow from "@/components/windows/ReadmeWindow";
import GithubWindow from "@/components/windows/GithubWindow";
import GuestbookWindow from "@/components/windows/GuestbookWindow";
import BlogWindow from "@/components/windows/BlogWindow";
import MyProfileWindow from "@/components/windows/MyProfileWindow";
import ProjectWindow from "@/components/windows/ProjectWindow";

function WindowLoadingState() {
  return <div role="status" className="flex h-full items-center justify-center p-4 text-system-body">불러오는 중...</div>;
}

// 공개 창은 서버 HTML에 내용이 바로 들어가도록 정적 import. 게이팅되는 무거운 창만 lazy 로딩
export { MailWindow, ReadmeWindow, GithubWindow, GuestbookWindow, BlogWindow, MyProfileWindow, ProjectWindow };
export const ResumeWindow = dynamic(() => import("@/components/windows/ResumeWindow"), { loading: WindowLoadingState });
export const NotionRenderTestWindow = dynamic(() => import("@/components/windows/NotionRenderTestWindow"), { loading: WindowLoadingState });
