'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { trackEvent } from '@/lib/utils/analytics';

const APP_STORE_URL = 'https://apps.apple.com/kr/app/raota/id6825202179';

// 화면을 바꾸면 파일 이름도 바꾼다. 이미지가 같은 주소로 7일 캐시돼(next.config minimumCacheTTL) 이름이 같으면 예전 화면이 계속 보인다
const APP_SCREENS = [
  { src: '/app-preview/home-20261030.webp', label: '홈', alt: '라오타 앱 홈 화면: AI 라멘 추천과 오늘의 큐레이션' },
  { src: '/app-preview/map-20261030.webp', label: '지도', alt: '라오타 앱 지도 화면: 주변 라멘집 핀과 영업 중인 매장 카드' },
  { src: '/app-preview/my-20261030.webp', label: '마이', alt: '라오타 앱 마이 화면: 라멘로그 수, 등급, 종류별 기록' },
];

/** 지금 앱에서 되는 것만 적는다 */
const AVAILABLE_FEATURES = [
  'AI 큐레이터가 오늘의 한 곳을 골라드려요',
  '지도에서 영업 여부와 라스트오더까지 확인',
  '먹은 라멘을 그릇마다 기록해요',
];

const OPEN_EVENT = 'raota:open-ramen-log-app-prompt';

/** 웹의 모든 "기록하기" 버튼이 쓴다. 웹은 새 기록을 받지 않고 앱으로 안내한다. source로 어느 버튼에서 안내를 봤는지 남긴다 */
export function openRamenLogAppPrompt(source: string) {
  trackEvent('ramen_log_app_prompt_opened', { source });
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export default function RamenLogAppPromptModal() {
  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const open = () => setIsOpen(true);
    window.addEventListener(OPEN_EVENT, open);
    return () => window.removeEventListener(OPEN_EVENT, open);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center md:items-center md:p-6">
      <div className="absolute inset-0 bg-black/60 motion-safe:animate-fade-in" onClick={() => setIsOpen(false)} />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ramen-log-app-prompt-title"
        tabIndex={-1}
        className="relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-md bg-white focus:outline-none focus-visible:outline-none motion-safe:animate-sheet-up md:max-h-[90dvh] md:max-w-[920px] md:flex-row md:rounded-sm md:motion-safe:animate-slide-up"
      >
        {/* 데스크톱은 오른쪽 열만 스크롤한다. 화면이 낮아도 아래 고정 버튼 줄에 가리지 않게 한다 */}
        <div className="overflow-y-auto md:flex md:min-h-0 md:flex-1 md:flex-row md:overflow-visible">
          {/* 실제 앱 화면 */}
          <figure className="relative bg-[#25282b] px-5 pb-3 pt-4 md:flex md:w-[440px] md:shrink-0 md:flex-col md:justify-center md:px-6 md:py-10">
            <div className="mx-auto flex max-w-[216px] items-start justify-center md:max-w-none">
              {APP_SCREENS.map((screen, index) => (
                <div
                  key={screen.src}
                  className={index === 1 ? 'relative z-10 w-[37%]' : `w-[31.5%] pt-3 md:pt-9 ${index === 0 ? '-mr-1.5' : '-ml-1.5'}`}
                >
                  <Image
                    src={screen.src}
                    alt={screen.alt}
                    width={480}
                    height={1044}
                    sizes="(min-width: 768px) 160px, 90px"
                    priority={index === 1}
                    className="h-auto w-full rounded-[10px] ring-1 ring-white/15"
                  />
                  <p className="mt-1.5 text-center text-xs font-semibold text-white/70 md:mt-2">{screen.label}</p>
                </div>
              ))}
            </div>
            <figcaption className="mt-2 text-center text-xs text-white/60 md:mt-6">
              실제 앱 화면이에요
            </figcaption>
          </figure>

          {/* 안내, App Store 링크 */}
          <div className="flex flex-1 flex-col px-5 pb-5 pt-5 md:min-h-0 md:overflow-y-auto md:px-9 md:pb-[80px] md:pt-10">
            <h2
              id="ramen-log-app-prompt-title"
              className="text-[24px] font-bold leading-[1.3] tracking-[-0.02em] text-[#25282b] md:text-[28px]"
            >
              라멘로그는 이제
              <br />
              앱에서 기록해요
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-stone-600">
              앱에서 사진과 맛 노트까지 편하게 기록하고 관리할 수 있어요.
            </p>

            {/* 모바일은 위 앱 화면 3장이 기능을 대신 보여주고, 시트가 한 화면에 들어오도록 목록을 뺀다 */}
            <div className="mt-5 hidden border-y border-stone-200 py-4 md:block">
              <h3 className="mb-2.5 text-xs font-bold text-stone-500">지금 앱에서</h3>
              <ul className="space-y-2">
                {AVAILABLE_FEATURES.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-[13px] font-semibold leading-snug text-[#25282b]">
                    <span aria-hidden="true" className="mt-[6px] h-1.5 w-1.5 shrink-0 bg-[#e60000]" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            {/* Apple 공식 한국어 검정 배지를 폭에 맞춰 늘린 모양. 로고·글자(app-store-badge-ko-mark.svg)는 배지 그대로 두고,
                배지의 회색 테두리(#a6a6a6)와 검정 바탕만 버튼이 그린다(사용자 결정 2026.11.01) */}
            <a
              href={APP_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                trackEvent('app_store_clicked', { source: 'ramen-log' });
                setIsOpen(false);
              }}
              className="mt-4 flex h-[52px] w-full items-center justify-center rounded-[10px] border border-[#a6a6a6] bg-black transition-opacity hover:opacity-85 active:opacity-85 md:mt-5"
            >
              <Image src="/app-store-badge-ko-mark.svg" alt="App Store에서 다운로드하기" width={130} height={40} unoptimized className="h-12 w-auto" />
              <span className="sr-only"> (새 창)</span>
            </a>
          </div>
        </div>

        {/* 모바일: 시트 하단 고정 / 데스크톱: 안내 열 하단 */}
        <div className="flex shrink-0 border-t border-stone-200 pb-[env(safe-area-inset-bottom)] md:absolute md:bottom-0 md:left-[440px] md:right-0 md:pb-0">
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="h-12 flex-1 text-sm font-medium text-stone-600 hover:bg-stone-50 hover:text-[#25282b]"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
