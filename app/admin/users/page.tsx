"use client";

import { Smartphone, Monitor } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import AppUsersPanel from "./AppUsersPanel";
import WebUsersPanel from "./WebUsersPanel";

// 웹 회원과 앱 회원(tb_v2_user)은 서로 다른 테이블·API라 한 목록으로 합치지 않고 탭으로 나눈다.
const tabs = [
  { id: "web", label: "웹 회원", description: "raota.net 가입 회원", icon: Monitor },
  { id: "app", label: "앱 회원", description: "모바일 앱 가입 회원", icon: Smartphone },
] as const;

export default function AdminUsersPage() {
  return (
    <div className="space-y-7">
      <header className="border-b border-stone-200 pb-7"><p className="text-[11px] font-black uppercase tracking-[0.2em] text-[#e60000]">Operations / members</p><h1 className="mt-2 text-3xl font-black tracking-[-0.04em] sm:text-4xl">회원 관리</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-stone-500">웹과 앱 회원은 따로 가입하고 따로 저장됩니다. 탭을 바꿔 각 회원의 가입 상태와 권한을 조회합니다.</p></header>
      {/* useSearchParams는 정적 렌더링 중 Suspense 경계가 있어야 빌드된다. */}
      <Suspense fallback={null}><UserTabs /></Suspense>
    </div>
  );
}

function UserTabs() {
  const router = useRouter();
  const pathname = usePathname() ?? "/admin/users";
  const searchParams = useSearchParams();
  // 탭을 주소에 남겨 새로고침·뒤로 가기·링크 공유 때 같은 탭이 열리게 한다.
  const active = searchParams?.get("tab") === "app" ? "app" : "web";

  return (
    <>
      <div role="tablist" aria-label="회원 종류" className="grid gap-2 sm:inline-grid sm:grid-cols-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const selected = tab.id === active;
          return <button key={tab.id} type="button" role="tab" id={`users-tab-${tab.id}`} aria-selected={selected} aria-controls={`users-panel-${tab.id}`} onClick={() => router.replace(tab.id === "web" ? pathname : `${pathname}?tab=${tab.id}`, { scroll: false })} className={`flex min-h-14 items-center gap-3 border px-4 py-3 text-left transition-colors ${selected ? "border-[#25282b] bg-[#25282b] text-white" : "border-stone-300 bg-white text-stone-700 hover:border-[#e60000] hover:text-[#e60000]"}`}><Icon className="h-4 w-4 shrink-0" aria-hidden="true" /><span><span className="block text-sm font-black">{tab.label}</span><span className={`block text-xs ${selected ? "text-stone-300" : "text-stone-500"}`}>{tab.description}</span></span></button>;
        })}
      </div>
      <div role="tabpanel" id={`users-panel-${active}`} aria-labelledby={`users-tab-${active}`}>
        {active === "app" ? <AppUsersPanel /> : <WebUsersPanel />}
      </div>
    </>
  );
}
