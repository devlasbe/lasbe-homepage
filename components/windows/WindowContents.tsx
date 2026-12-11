"use client";

import dynamic from "next/dynamic";

function WindowLoadingState() {
  return <div role="status" className="flex h-full items-center justify-center p-4 text-system-body">불러오는 중...</div>;
}

export const MailWindow = dynamic(() => import("@/components/windows/MailWindow"), { loading: WindowLoadingState });
export const ReadmeWindow = dynamic(() => import("@/components/windows/ReadmeWindow"), { loading: WindowLoadingState });
export const GithubWindow = dynamic(() => import("@/components/windows/GithubWindow"), { loading: WindowLoadingState });
export const ResumeWindow = dynamic(() => import("@/components/windows/ResumeWindow"), { loading: WindowLoadingState });
export const GuestbookWindow = dynamic(() => import("@/components/windows/GuestbookWindow"), { loading: WindowLoadingState });
export const BlogWindow = dynamic(() => import("@/components/windows/BlogWindow"), { loading: WindowLoadingState });
export const MyProfileWindow = dynamic(() => import("@/components/windows/MyProfileWindow"), { loading: WindowLoadingState });
export const NotionRenderTestWindow = dynamic(() => import("@/components/windows/NotionRenderTestWindow"), { loading: WindowLoadingState });
export const ProjectWindow = dynamic(() => import("@/components/windows/ProjectWindow"), { loading: WindowLoadingState });
