import { MailWindow, ReadmeWindow, GithubWindow, ResumeWindow, GuestbookWindow, BlogWindow, MyProfileWindow, NotionRenderTestWindow, ProjectWindow } from "@/components/windows/WindowContents";
import type { ComponentType, SVGProps, ReactNode } from "react";
import type { WindowSizeType } from "@/components/contexts/windowContext";
import type { AppConfigType } from "@/components/contexts/configContext";
import { Icon } from "@/components/ui/icon";
import { project } from "@/constants/project";







type IconType = ComponentType<SVGProps<SVGSVGElement>>;

function CoffeeGameIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} viewBox="0 0 1 1">
      <image href={project.COFFEE_GAME.icon} width="1" height="1" style={{ imageRendering: "pixelated" }} />
    </svg>
  );
}

export type WindowConfigType = {
  id: string;
  label: string;
  icon: IconType;
  title: string;
  defaultSize: WindowSizeType;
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
    readmeDesc: "이 포트폴리오의 구성과 사용 방법을 안내하는 도움말",
  },
  {
    id: "notion",
    label: "경력기술서",
    icon: Icon.Wordpad,
    title: "경력기술서 - Notion",
    defaultSize: { width: 780, height: 560 },
    content: <ResumeWindow />,
    readmeDesc: "Notion으로 작성한 경력기술서를 react-notion-x로 파싱해 표시",
  },
  {
    id: "settings",
    label: "내 정보",
    icon: Icon.Notepad,
    title: "내 정보 - 장성우",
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
    readmeDesc: "Outlook Express 스타일 메일 작성기 (보내기 시 mailto: 실행)",
  },
  {
    id: "github",
    label: "GitHub",
    icon: Icon.Explorer100,
    title: "GitHub - devlasbe",
    defaultSize: { width: 620, height: 540 },
    content: <GithubWindow />,
    readmeDesc: "GitHub 프로필과 오픈소스 활동을 확인하는 탐색기",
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
    readmeDesc: "방문자가 이름과 댓글을 남기는 방명록",
  },
  {
    id: "openfranchise",
    label: "오픈프차",
    icon: Icon.Ie,
    title: "오픈프차 - 프랜차이즈 창업 정보 서비스",
    defaultSize: { width: 540, height: 500 },
    content: <ProjectWindow projectKey="OPEN_FRANCHISE" />,
    readmeDesc: "프랜차이즈 창업 정보를 한눈에 확인하는 풀스택 사이드 프로젝트",
  },
  {
    id: "shapic",
    label: "Shapic",
    icon: Icon.Mspaint,
    title: "Shapic - SNS 이미지 최적화 앱",
    defaultSize: { width: 540, height: 520 },
    content: <ProjectWindow projectKey="SHAPIC" />,
    readmeDesc: "SNS용 이미지 크기 조절과 변환 데스크톱 앱 (Electron)",
  },
  {
    id: "korea-debt-clock",
    isHidden: true,
    label: "K-머니",
    icon: Icon.Calculator,
    title: "K-머니 - 대한민국 국가부채",
    defaultSize: { width: 560, height: 560 },
    content: <ProjectWindow projectKey="KOREA_DEBT_CLOCK" />,
    readmeDesc: "대한민국 국가부채를 실시간 보간으로 시각화한 대시보드",
  },
  {
    id: "free-logi",
    label: "FreeLogi",
    icon: Icon.KeyboardMouse,
    title: "FreeLogi - Logitech 마우스 버튼 매핑",
    defaultSize: { width: 560, height: 560 },
    content: <ProjectWindow projectKey="FREE_LOGI" />,
    readmeDesc: "Logitech 마우스 버튼을 단축키로 매핑하는 macOS 메뉴바 앱 (Swift)",
  },
  {
    id: "film-mode",
    label: "Film Mode",
    icon: Icon.Camera,
    title: "Film Mode - 필름 카메라",
    defaultSize: { width: 560, height: 560 },
    content: <ProjectWindow projectKey="FILM_MODE" />,
    readmeDesc: "필름 시뮬레이션으로 촬영하는 필름 카메라 앱 (iOS·Android)",
  },
  {
    id: "coffee-game",
    label: "커피 게임",
    icon: CoffeeGameIcon,
    title: "커피 게임 - 커피 내기 파티게임",
    defaultSize: { width: 540, height: 500 },
    content: <ProjectWindow projectKey="COFFEE_GAME" />,
    readmeDesc: "여러 명이 함께 커피 내기를 하는 웹 파티게임",
  },
  {
    id: "notion-render-test",
    label: "노션 렌더러",
    icon: Icon.Joy110,
    title: "노션 렌더러",
    defaultSize: { width: 780, height: 560 },
    content: <NotionRenderTestWindow />,
    readmeDesc: "react-notion-x 렌더러 테스트용 Notion 페이지 (여러 블록 유형 포함)",
  },
];

// config 플래그로 노출 여부를 제어하는 윈도우 id 매핑
export const CONFIG_GATED_WINDOWS: Partial<Record<string, keyof AppConfigType>> = {
  notion: "isVisibleResume",
  "notion-render-test": "isVisibleNotionTest",
};

export const VISIBLE_WINDOW_CONFIGS = WINDOW_CONFIGS.filter((config) => !config.isHidden);

export const PUBLIC_WINDOW_CONFIGS = VISIBLE_WINDOW_CONFIGS.filter((config) => !CONFIG_GATED_WINDOWS[config.id]);
