"use client";

import Image from "next/image";
import { FormEvent, useEffect, useRef, useState } from "react";
import type { AdminPage } from "@/lib/api/admin";
import { getAdminV2User, getAdminV2Users, readAdminV2Error, type AdminV2OAuthProvider, type AdminV2UserDetail, type AdminV2UserRow, type AdminV2UserStatus } from "@/lib/api/admin-v2";
import { formatDateTime } from "../app-ramen-logs/ramen-log-labels";
import { DetailDrawer, DetailLoadingOverlay, DetailSection, FilterSelect, KeywordInput, ListHeader, LoadingRows, MemberCell, OpenDetailCell, Pagination, RoleBadge, SearchButton, SummaryGrid, formatDate } from "./user-ui";

const PAGE_SIZE = 30;

// 앱(raota-app)의 계정 상태를 운영자가 읽는 말로 옮긴다.
const statusLabels: Record<AdminV2UserStatus, string> = {
  ONBOARDING: "가입 진행 중",
  ACTIVE: "활성",
  SUSPENDED: "이용 정지",
  WITHDRAW_PENDING: "탈퇴 유예",
  WITHDRAWN: "탈퇴 완료",
};
const statusClass: Record<AdminV2UserStatus, string> = {
  ONBOARDING: "text-amber-600",
  ACTIVE: "text-emerald-600",
  SUSPENDED: "text-rose-600",
  WITHDRAW_PENDING: "text-rose-600",
  WITHDRAWN: "text-stone-500",
};
const providerLabels: Record<AdminV2OAuthProvider, string> = { KAKAO: "카카오", GOOGLE: "구글", APPLE: "애플" };
const statusOptions = [["", "전체"], ...(Object.keys(statusLabels) as AdminV2UserStatus[]).map((status) => [status, statusLabels[status]])];

export default function AppUsersPanel() {
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState("");
  const [result, setResult] = useState<AdminPage<AdminV2UserRow> | null>(null);
  const [selected, setSelected] = useState<AdminV2UserDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState("");
  // 페이지를 빠르게 넘기면 늦게 온 이전 응답이 최신 목록을 덮지 않게 마지막 요청만 반영한다.
  const latestRequest = useRef(0);

  const loadUsers = async (targetPage: number) => {
    const request = ++latestRequest.current;
    setLoading(true);
    setError("");
    try {
      const response = await getAdminV2Users({
        keyword: keyword.trim() || undefined,
        status: (status || undefined) as AdminV2UserStatus | undefined,
        page: targetPage,
        size: PAGE_SIZE,
      });
      if (request === latestRequest.current) setResult(response);
    } catch (cause) {
      if (request === latestRequest.current) setError(readAdminV2Error(cause, "앱 회원 목록을 불러오지 못했습니다."));
    } finally {
      if (request === latestRequest.current) setLoading(false);
    }
  };

  useEffect(() => {
    void loadUsers(0);
    // 최초 진입 시에만 조회하고 필터 변경은 검색 버튼으로 확정한다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    void loadUsers(0);
  };

  const openDetail = async (userId: string) => {
    setDetailLoading(true);
    setError("");
    try {
      setSelected(await getAdminV2User(userId));
    } catch (cause) {
      setError(readAdminV2Error(cause, "앱 회원 정보를 불러오지 못했습니다."));
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="space-y-7">
      <form onSubmit={submitSearch} className="border border-stone-200 bg-white p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_11rem_auto] md:items-end">
          <KeywordInput label="닉네임·이메일·회원 ID 검색" value={keyword} onChange={setKeyword} />
          <FilterSelect label="계정 상태" value={status} onChange={setStatus} options={statusOptions} />
          <SearchButton />
        </div>
      </form>

      {error && <div className="whitespace-pre-line border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">{error}</div>}

      <section className="border border-stone-200 bg-white">
        <ListHeader title="앱 회원 목록" page={result?.page} source="app members" />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm"><thead className="bg-stone-50 text-xs font-bold text-stone-500"><tr><th className="px-5 py-3 sm:px-6">회원</th><th className="px-4 py-3">권한</th><th className="px-4 py-3">로그인 수단</th><th className="px-4 py-3">상태</th><th className="px-4 py-3">라멘로그</th><th className="px-4 py-3">가입일</th><th className="px-4 py-3">최근 로그인</th><th className="px-5 py-3 text-right sm:px-6">상세</th></tr></thead><tbody className="divide-y divide-stone-100">{loading ? <LoadingRows columns={8} /> : result?.items.length ? result.items.map((user) => <UserRow key={user.id} user={user} onOpen={() => void openDetail(user.id)} />) : <tr><td colSpan={8} className="px-5 py-14 text-center text-sm text-stone-500">조건에 맞는 앱 회원이 없습니다.</td></tr>}</tbody></table>
        </div>
        <Pagination page={result?.page} onChange={(nextPage) => void loadUsers(nextPage)} />
      </section>

      {selected && <UserDetailDrawer user={selected} onClose={() => setSelected(null)} />}
      {detailLoading && <DetailLoadingOverlay />}
    </div>
  );
}

function StatusText({ user }: { user: AdminV2UserRow }) {
  return <span className={`text-xs font-bold ${statusClass[user.status]}`}>{statusLabels[user.status]}{user.status === "WITHDRAW_PENDING" && user.purgeScheduledAt && <span className="mt-0.5 block font-normal text-stone-500">{formatDate(user.purgeScheduledAt)} 삭제 예정</span>}</span>;
}

function UserRow({ user, onOpen }: { user: AdminV2UserRow; onOpen: () => void }) {
  return <tr className="transition-colors hover:bg-stone-50"><MemberCell id={user.id} nickname={user.nickname} email={user.email} /><td className="px-4 py-4"><RoleBadge role={user.role} /></td><td className="px-4 py-4 text-xs text-stone-600">{user.providers.length ? user.providers.map((provider) => providerLabels[provider]).join(", ") : "–"}</td><td className="px-4 py-4"><StatusText user={user} /></td><td className="px-4 py-4 text-xs font-bold text-stone-700">{user.logCount.toLocaleString("ko-KR")}</td><td className="whitespace-nowrap px-4 py-4 text-xs text-stone-500">{formatDate(user.createdAt)}</td><td className="whitespace-nowrap px-4 py-4 text-xs text-stone-500">{formatDate(user.lastLoginAt)}</td><OpenDetailCell onOpen={onOpen} /></tr>;
}

function UserDetailDrawer({ user, onClose }: { user: AdminV2UserDetail; onClose: () => void }) {
  const summaryItems: Array<[string, string]> = [["회원 ID", `#${user.id}`], ["권한", user.role], ["이메일", user.email || "없음"], ["상태", statusLabels[user.status]], ["라멘로그", `${user.logCount.toLocaleString("ko-KR")}건`], ["좋아하는 라멘", user.favoriteRamenType || "없음"]];
  const timelineItems: Array<[string, string | null]> = [["가입 시작", user.createdAt], ["온보딩 완료", user.onboardingCompletedAt], ["탈퇴 요청", user.withdrawalRequestedAt], ["삭제 예정", user.purgeScheduledAt], ["최근 로그인", user.lastLoginAt], ["마지막 수정", user.updatedAt]];
  return <DetailDrawer eyebrow="App member detail" title={user.nickname || "이름 없음"} onClose={onClose}>
    <SummaryGrid items={summaryItems} />
    <DetailSection title="프로필"><div className="flex items-start gap-4">{user.avatarUrl ? <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full bg-stone-100"><Image src={user.avatarUrl} alt="" fill sizes="64px" unoptimized className="object-cover" /></div> : <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-stone-100 text-[11px] text-stone-500">사진 없음</div>}<p className="min-w-0 whitespace-pre-wrap break-words text-sm leading-6 text-stone-700">{user.bio || "소개 없음"}</p></div></DetailSection>
    <DetailSection title="계정 이력"><dl className="divide-y divide-stone-100 border border-stone-200 text-sm">{timelineItems.map(([label, value]) => <div key={label} className="flex items-center justify-between gap-3 px-3 py-2"><dt className="text-stone-500">{label}</dt><dd className="font-bold">{formatDateTime(value)}</dd></div>)}</dl></DetailSection>
    <DetailSection title="연결된 로그인 수단">{user.oauthAccounts.length ? <div className="divide-y divide-stone-100 border border-stone-200">{user.oauthAccounts.map((account) => <div key={`${account.provider}-${account.linkedAt}`} className="px-3 py-3 text-sm"><div className="flex items-center justify-between gap-3"><span className="font-bold">{providerLabels[account.provider]}</span><span className="truncate text-xs text-stone-500">{account.email || "이메일 없음"}</span></div><p className="mt-1 text-xs text-stone-500">연결 {formatDateTime(account.linkedAt)} · 최근 로그인 {formatDateTime(account.lastLoginAt)}</p></div>)}</div> : <p className="text-sm text-stone-500">연결된 로그인 수단이 없습니다.</p>}</DetailSection>
  </DetailDrawer>;
}
