import { profile } from "@/constants/profile";
import { project } from "@/constants/project";

export const MENU_LABELS = {
  refresh: "새로 고침",
  arrange: "아이콘 정렬",
  cascade: "계단식 정렬",
  preview: "화면 보호기 미리 보기",
  properties: "속성",
  open: "열기",
  site: "사이트 열기",
  github: "GitHub",
  restore: "복원",
  minimize: "최소화",
  maximize: "최대화",
  close: "닫기",
};

export const DESKTOP_LINKS = [
  { label: "블로그", href: profile.blog.url },
  { label: "깃허브", href: profile.github.url },
  { label: "오픈프차", href: project.OPEN_FRANCHISE.link },
  { label: "Shapic", href: project.SHAPIC.readme },
];

type WindowLinksType = { site?: string; github?: string };

export const WINDOW_LINKS: Record<string, WindowLinksType> = {
  blog: { site: profile.blog.url },
  github: { github: profile.github.url },
  openfranchise: { site: project.OPEN_FRANCHISE.link, github: project.OPEN_FRANCHISE.readme },
  shapic: { site: project.SHAPIC.link, github: project.SHAPIC.readme },
  "free-logi": { site: project.FREE_LOGI.link, github: project.FREE_LOGI.readme },
  "coffee-game": { site: project.COFFEE_GAME.link },
};
