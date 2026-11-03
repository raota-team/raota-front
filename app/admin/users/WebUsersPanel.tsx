"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  getAdminUser,
  getAdminUsers,
  type AdminPage,
  type AdminUserDetail,
  type AdminUserSummary,
} from "@/lib/api/admin";
import { ApiClientError } from "@/lib/api/client";
import { DetailDrawer, DetailLoadingOverlay, DetailSection, FilterSelect, KeywordInput, ListHeader, LoadingRows, MemberCell, OpenDetailCell, Pagination, RoleBadge, SearchButton, SummaryGrid, formatDate } from "./user-ui";

const PAGE_SIZE = 30;

export default function WebUsersPanel() {
  const [keyword, setKeyword] = useState("");
  const [registrationCompleted, setRegistrationCompleted] = useState("");
  const [deleted, setDeleted] = useState("");
  const [page, setPage] = useState(0);
  const [result, setResult] = useState<AdminPage<AdminUserSummary> | null>(null);
  const [selected, setSelected] = useState<AdminUserDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState("");

  const loadUsers = async (targetPage = page) => {
    setLoading(true);
    setError("");
    try {
      const response = await getAdminUsers({
        keyword: keyword.trim() || undefined,
        registrationCompleted: registrationCompleted === "" ? undefined : registrationCompleted === "true",
        deleted: deleted === "" ? undefined : deleted === "true",
        page: targetPage,
        size: PAGE_SIZE,
      });
      setResult(response);
      setPage(targetPage);
    } catch (cause) {
      setError(readError(cause));
    } finally {
      setLoading(false);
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

  const openDetail = async (memberId: number) => {
    setDetailLoading(true);
    setError("");
    try {
      setSelected(await getAdminUser(memberId));
    } catch (cause) {
      setError(readError(cause));
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="space-y-7">
      <form onSubmit={submitSearch} className="border border-stone-200 bg-white p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_11rem_11rem_auto] md:items-end">
          <KeywordInput label="닉네임·이메일 검색" value={keyword} onChange={setKeyword} />
          <FilterSelect label="가입 완료" value={registrationCompleted} onChange={setRegistrationCompleted} options={[["", "전체"], ["true", "완료"], ["false", "미완료"]]} />
          <FilterSelect label="탈퇴 상태" value={deleted} onChange={setDeleted} options={[["", "전체"], ["false", "활성 회원"], ["true", "탈퇴 회원"]]} />
          <SearchButton />
        </div>
      </form>

      {error && <div className="border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">{error}</div>}

      <section className="border border-stone-200 bg-white">
        <ListHeader title="웹 회원 목록" page={result?.page} source="web members" />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-stone-50 text-xs font-bold text-stone-500"><tr><th className="px-5 py-3 sm:px-6">회원</th><th className="px-4 py-3">권한</th><th className="px-4 py-3">소셜 계정</th><th className="px-4 py-3">가입일</th><th className="px-4 py-3">상태</th><th className="px-5 py-3 text-right sm:px-6">상세</th></tr></thead><tbody className="divide-y divide-stone-100">{loading ? <LoadingRows columns={6} /> : result?.items.length ? result.items.map((user) => <UserRow key={user.id} user={user} onOpen={() => void openDetail(user.id)} />) : <tr><td colSpan={6} className="px-5 py-14 text-center text-sm text-stone-500">조건에 맞는 회원이 없습니다.</td></tr>}</tbody></table>
        </div>
        <Pagination page={result?.page} onChange={(nextPage) => void loadUsers(nextPage)} />
      </section>

      {selected && <UserDetailDrawer user={selected} onClose={() => setSelected(null)} />}
      {detailLoading && <DetailLoadingOverlay />}
    </div>
  );
}

function UserRow({ user, onOpen }: { user: AdminUserSummary; onOpen: () => void }) {
  return <tr className="transition-colors hover:bg-stone-50"><MemberCell id={user.id} nickname={user.nickname} email={user.email} /><td className="px-4 py-4"><RoleBadge role={user.role} /></td><td className="px-4 py-4 text-xs text-stone-600">{user.providers || "–"}</td><td className="whitespace-nowrap px-4 py-4 text-xs text-stone-500">{formatDate(user.createdAt)}</td><td className="px-4 py-4"><span className={`text-xs font-bold ${user.deleted ? "text-rose-600" : user.registrationCompleted ? "text-emerald-600" : "text-amber-600"}`}>{user.deleted ? "탈퇴" : user.registrationCompleted ? "활성" : "가입 진행 중"}</span></td><OpenDetailCell onOpen={onOpen} /></tr>;
}

function UserDetailDrawer({ user, onClose }: { user: AdminUserDetail; onClose: () => void }) {
  const profile = user.profile;
  const summaryItems: Array<[string, string]> = [["회원 ID", `#${profile.memberId}`], ["권한", profile.role], ["이메일", profile.email || "없음"], ["상태", profile.deleted ? "탈퇴" : profile.registrationCompleted ? "활성" : "가입 진행 중"]];
  const activityItems: Array<[string, number]> = [["방문", user.activityStats.visitedRestaurantCount], ["사진", user.activityStats.photoCount], ["북마크", user.activityStats.bookmarkCount], ["게시글", user.activityStats.postCount], ["댓글", user.activityStats.commentCount]];
  const visibilityItems: Array<[string, boolean]> = [["라멘로그", user.activityVisibility.logsPublic], ["방문 기록", user.activityVisibility.visitsPublic], ["게시글", user.activityVisibility.postsPublic], ["댓글", user.activityVisibility.commentsPublic]];
  return <DetailDrawer eyebrow="Web member detail" title={profile.nickname || "이름 없음"} onClose={onClose}><SummaryGrid items={summaryItems} /><DetailSection title="활동 요약"><div className="grid grid-cols-2 gap-3 sm:grid-cols-5">{activityItems.map(([label, value]) => <div key={label} className="border border-stone-200 bg-stone-50 px-3 py-2"><p className="text-xs text-stone-500">{label}</p><p className="mt-1 text-lg font-black">{value.toLocaleString("ko-KR")}</p></div>)}</div></DetailSection><DetailSection title="연결된 소셜 계정">{user.socialAccounts.length ? <div className="divide-y divide-stone-100 border border-stone-200">{user.socialAccounts.map((account) => <div key={`${account.provider}-${account.providerUserId}`} className="flex items-center justify-between gap-3 px-3 py-3 text-sm"><span className="font-bold">{account.provider}</span><span className="truncate text-xs text-stone-500">{account.email || account.providerUserId || "식별자 없음"}</span></div>)}</div> : <p className="text-sm text-stone-500">연결된 소셜 계정이 없습니다.</p>}</DetailSection><DetailSection title="활동 공개 설정"><div className="grid grid-cols-2 gap-2 text-sm">{visibilityItems.map(([label, value]) => <div key={label} className="flex items-center justify-between border border-stone-200 px-3 py-2"><span>{label}</span><span className={value ? "font-bold text-emerald-600" : "font-bold text-stone-400"}>{value ? "공개" : "비공개"}</span></div>)}</div></DetailSection></DetailDrawer>;
}

function readError(cause: unknown) {
  if (cause instanceof ApiClientError) {
    if (cause.status === 401) return "로그인이 필요합니다.";
    if (cause.status === 403) return "관리자 권한이 필요합니다.";
  }
  return cause instanceof Error ? cause.message : "회원 정보를 불러오지 못했습니다.";
}
