"use client";

import Image from "next/image";
import { projectWindows } from "@/constants/project";
import { Win95StatusBar, Win95TechBadgeList } from "../ui";
import Win95Button from "../ui/Win95Button";

const APP_ICON_SIZE = 40;
const QR_SIZE = 140;

type ProjectWindowPropsType = { projectKey: keyof typeof projectWindows };

export default function ProjectWindow({ projectKey }: ProjectWindowPropsType) {
  const config = projectWindows[projectKey];
  const data = config.data;
  return (
    <div className="flex flex-col h-full text-system-body">
      <div className="flex-1 overflow-y-auto bg-white win95-sunken">
        <div className="bg-blue-900 text-white px-4 py-3 flex items-center gap-3">
          <Image
            src={data.icon}
            alt={`${data.title} 앱 아이콘`}
            width={APP_ICON_SIZE}
            height={APP_ICON_SIZE}
            className="rounded-sm"
          />
          <div>
            <p className="font-bold text-system-heading">{data.title}</p>
            <p className="text-system-caption opacity-75">{data.period} · {config.subtitle}</p>
          </div>
        </div>
        <div className="p-4 space-y-4">
          {"cover" in data && <Image src={data.cover.src} alt={data.cover.alt} width={data.cover.width} height={data.cover.height} className="win95-sunken w-full h-auto" />}
          <section>
            <p className="font-bold text-system-body border-b border-gray-500 pb-0.5 mb-2">■ 서비스 소개</p>
            <p className="text-system-body leading-relaxed text-gray-700">{data.desc}</p>
          </section>
          {"screenshots" in data && <section>
            <p className="font-bold text-system-body border-b border-gray-500 pb-0.5 mb-2">■ 게임 화면</p>
            <div className="flex gap-2 overflow-x-auto snap-x snap-mandatory" tabIndex={0} aria-label="게임 화면 갤러리">
              {data.screenshots.map((screenshot) => <Image key={screenshot.src} src={screenshot.src} alt={screenshot.alt} width={screenshot.width} height={screenshot.height} loading="lazy" className="win95-sunken shrink-0 snap-start w-auto max-w-none h-screenshot md:h-screenshot-md" />)}
            </div>
          </section>}
          {"stores" in data && <section>
            <p className="font-bold text-system-body border-b border-gray-500 pb-0.5 mb-2">■ 다운로드</p>
            <div className="flex flex-wrap justify-center gap-x-8 gap-y-3">
              {data.stores.map((store) => <div key={store.platform} className="flex flex-col items-center gap-2">
                <p className="font-bold text-system-body">{store.platform}</p>
                <Image src={store.qr} alt={`${store.name} QR 코드`} width={QR_SIZE} height={QR_SIZE} className="hidden md:block" />
                <Win95Button href={store.url} target="_blank" rel="noopener noreferrer" size="lg" weight="bold">{store.name}에서 보기</Win95Button>
              </div>)}
            </div>
          </section>}
          <section>
            <p className="font-bold text-system-body border-b border-gray-500 pb-0.5 mb-2">■ 주요 특징</p>
            <ul className="space-y-1">
              {data.subDesc.map((item) => <li key={item} className="flex items-start gap-1.5 text-system-body text-gray-700"><span className="shrink-0 text-blue-900">▶</span><span>{item}</span></li>)}
            </ul>
          </section>
          {"architecture" in data && <section>
            <p className="font-bold text-system-body border-b border-gray-500 pb-0.5 mb-2">■ 기술 구조</p>
            <ul className="space-y-1">
              {data.architecture.map((item) => <li key={item} className="flex items-start gap-1.5 text-system-body text-gray-700"><span className="shrink-0 text-blue-900">▶</span><span>{item}</span></li>)}
            </ul>
          </section>}
          <section>
            <p className="font-bold text-system-body border-b border-gray-500 pb-0.5 mb-2">■ 기술 스택</p>
            <Win95TechBadgeList items={data.stack} />
          </section>
          {config.links.length > 0 && <section>
            <p className="font-bold text-system-body border-b border-gray-500 pb-0.5 mb-2">■ 바로가기</p>
            <div className="flex flex-wrap gap-2">
              {config.links.map((link) => <Win95Button key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" size="lg" weight="bold">{link.label}</Win95Button>)}
            </div>
          </section>}
        </div>
      </div>
      <Win95StatusBar><span>{config.statusLabel}</span><span>{config.status}</span></Win95StatusBar>
    </div>
  );
}
