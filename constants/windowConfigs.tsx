import type { ComponentType, SVGProps, ReactNode } from "react";
import type { AppConfigType } from "@/components/contexts/configContext";
import { Icon } from "@/components/ui/icon";
import MailWindow from "@/components/windows/MailWindow";
import ReadmeWindow from "@/components/windows/ReadmeWindow";
import GithubWindow from "@/components/windows/GithubWindow";
import ResumeWindow from "@/components/windows/ResumeWindow";
import GuestbookWindow from "@/components/windows/GuestbookWindow";
import BlogWindow from "@/components/windows/BlogWindow";
import OpenFranchiseWindow from "@/components/windows/OpenFranchiseWindow";
import ShapicWindow from "@/components/windows/ShapicWindow";
import KoreaDebtClockWindow from "@/components/windows/KoreaDebtClockWindow";
import FreeLogiWindow from "@/components/windows/FreeLogiWindow";
import FilmModeWindow from "@/components/windows/FilmModeWindow";
import MyProfileWindow from "@/components/windows/MyProfileWindow";
import NotionRenderTestWindow from "@/components/windows/NotionRenderTestWindow";

type IconType = ComponentType<SVGProps<SVGSVGElement>>;

export type WindowConfigType = {
  id: string;
  label: string;
  icon: IconType;
  title: string;
  defaultSize: { width: number; height: number };
  content: ReactNode;
  readmeDesc: string;
  isHidden?: boolean;
};

export const WINDOW_CONFIGS: WindowConfigType[] = [
  {
    id: "readme",
    label: "README",
    icon: Icon.QuestionBubble,
    title: "README - 도움말",
    defaultSize: { width: 520, height: 480 },
    content: <ReadmeWindow />,
    readmeDesc: "이 포트폴리오 사이트의 구성과 사용 방법을 안내하는 도움말",
  },
  {
    id: "notion",
    label: "경력기술서",
    icon: Icon.Wordpad,
    title: "경력기술서 - Notion",
    defaultSize: { width: 780, height: 560 },
    content: <ResumeWindow />,
    readmeDesc: "Notion으로 작성한 경력기술서를 react-notion-x를 이용하여 파싱 후 렌더",
  },
  {
    id: "settings",
    label: "내 정보",
    icon: Icon.Notepad,
    title: "내 정보 — 장성우",
    defaultSize: { width: 520, height: 560 },
    content: <MyProfileWindow />,
    readmeDesc: "캐릭터 이미지, 자기소개, 방문자 수를 확인하는 프로필 창",
  },
  {
    id: "mail",
    label: "메일",
    icon: Icon.Mail,
    title: "메일 - Outlook Express",
    defaultSize: { width: 520, height: 420 },
    content: <MailWindow />,
    readmeDesc: "Outlook Express 스타일 메일 작성기 (전송 시 mailto: 실행)",
  },
  {
    id: "github",
    label: "GitHub",
    icon: Icon.Explorer100,
    title: "GitHub - devlasbe",
    defaultSize: { width: 620, height: 540 },
    content: <GithubWindow />,
    readmeDesc: "GitHub 프로필 및 오픈소스 활동을 확인하는 탐색기",
  },
  {
    id: "blog",
    label: "블로그",
    icon: Icon.Write1,
    title: "블로그 - lasbe.tistory.com",
    defaultSize: { width: 780, height: 560 },
    content: <BlogWindow />,
    readmeDesc: "개발 블로그 (Tistory)",
  },
  {
    id: "guestbook",
    label: "방명록",
    icon: Icon.Addrbook,
    title: "방명록 - Guestbook",
    defaultSize: { width: 480, height: 500 },
    content: <GuestbookWindow />,
    readmeDesc: "방문자가 이름과 댓글을 남길 수 있는 방명록",
  },
  {
    id: "openfranchise",
    label: "오픈프차",
    icon: Icon.Ie,
    title: "오픈프차 - 프랜차이즈 창업 정보 서비스",
    defaultSize: { width: 540, height: 500 },
    content: <OpenFranchiseWindow />,
    readmeDesc: "프랜차이즈 창업 정보를 한 눈에 확인하는 풀스택 사이드 프로젝트",
  },
  {
    id: "shapic",
    label: "Shapic",
    icon: Icon.Mspaint,
    title: "Shapic - SNS 이미지 최적화 앱",
    defaultSize: { width: 540, height: 520 },
    content: <ShapicWindow />,
    readmeDesc: "SNS에 최적화된 이미지 리사이징 및 변환 데스크톱 앱 (Electron)",
  },
  {
    id: "korea-debt-clock",
    isHidden: true,
    label: "K-머니",
    icon: Icon.Calculator,
    title: "K-머니 - 대한민국 국가부채",
    defaultSize: { width: 560, height: 560 },
    content: <KoreaDebtClockWindow />,
    readmeDesc: "대한민국 국가부채를 실시간 보간으로 시각화한 대시보드",
  },
  {
    id: "free-logi",
    label: "FreeLogi",
    icon: Icon.KeyboardMouse,
    title: "FreeLogi - Logitech 마우스 버튼 매핑",
    defaultSize: { width: 560, height: 560 },
    content: <FreeLogiWindow />,
    readmeDesc: "Logitech 마우스 버튼을 단축키로 매핑하는 macOS 메뉴바 앱 (Swift)",
  },
  {
    id: "film-mode",
    label: "Film Mode",
    icon: Icon.Camera,
    title: "Film Mode - 필름 카메라",
    defaultSize: { width: 560, height: 560 },
    content: <FilmModeWindow />,
    readmeDesc: "필름 시뮬레이션으로 촬영하는 필름 카메라 앱 (iOS·Android)",
  },
  {
    id: "notion-render-test",
    label: "노션 렌더러",
    icon: Icon.Joy110,
    title: "노션 렌더러",
    defaultSize: { width: 780, height: 560 },
    content: <NotionRenderTestWindow />,
    readmeDesc: "react-notion-x 렌더러 테스트용 Notion 페이지 (다양한 블록 타입 포함)",
  },
];

// config 플래그로 노출 여부를 제어하는 윈도우 id 매핑
export const CONFIG_GATED_WINDOWS: Partial<Record<string, keyof AppConfigType>> = {
  notion: "isVisibleResume",
  "notion-render-test": "isVisibleNotionTest",
};

export const VISIBLE_WINDOW_CONFIGS = WINDOW_CONFIGS.filter((config) => !config.isHidden);

export const PUBLIC_WINDOW_CONFIGS = VISIBLE_WINDOW_CONFIGS.filter((config) => !CONFIG_GATED_WINDOWS[config.id]);
