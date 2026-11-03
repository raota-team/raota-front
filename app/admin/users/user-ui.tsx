"use client";

import { Search, UserRound, X } from "lucide-react";
import type { ReactNode } from "react";
import type { AdminPage } from "@/lib/api/admin";

export function KeywordInput({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label className="block"><span className="mb-1.5 block text-xs font-bold text-stone-500">{label}</span><span className="flex min-h-11 items-center gap-2 border border-stone-300 px-3 focus-within:border-[#e60000]"><Search className="h-4 w-4 shrink-0 text-stone-400" /><input value={value} maxLength={100} onChange={(event) => onChange(event.target.value)} placeholder="검색어를 입력하세요" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-stone-400" /></span></label>;
}

export function FilterSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: string[][] }) {
  return <label className="block"><span className="mb-1.5 block text-xs font-bold text-stone-500">{label}</span><select value={value} onChange={(event) => onChange(event.target.value)} className="min-h-11 w-full border border-stone-300 bg-white px-3 text-sm font-bold text-stone-700 outline-none focus:border-[#e60000]">{options.map(([optionValue, optionLabel]) => <option key={optionValue} value={optionValue}>{optionLabel}</option>)}</select></label>;
}

export function SearchButton() {
  return <button type="submit" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-sm bg-[#25282b] px-5 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90"><Search className="h-4 w-4" />조회</button>;
}

export function ListHeader({ title, page, source }: { title: string; page?: AdminPage<unknown>["page"]; source: string }) {
  return <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 px-5 py-4 sm:px-6"><div><h2 className="text-lg font-black tracking-[-0.03em]">{title}</h2><p className="mt-1 text-xs text-stone-500">{page ? `총 ${page.totalElements.toLocaleString("ko-KR")}명 · ${page.number + 1} / ${Math.max(page.totalPages, 1)}페이지` : "조회 중"}</p></div><span className="text-[10px] font-black uppercase tracking-[0.18em] text-stone-400">{source}</span></div>;
}

export function Pagination({ page, onChange }: { page?: AdminPage<unknown>["page"]; onChange: (page: number) => void }) {
  if (!page || page.totalPages <= 1) return null;
  return <div className="flex items-center justify-between border-t border-stone-200 px-5 py-4 sm:px-6"><button type="button" disabled={!page.hasPrevious} onClick={() => onChange(page.number - 1)} className="min-h-10 rounded-sm border border-stone-300 px-3 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-40">이전</button><span className="text-xs font-bold text-stone-500">{page.number + 1} / {page.totalPages}</span><button type="button" disabled={!page.hasNext} onClick={() => onChange(page.number + 1)} className="min-h-10 rounded-sm border border-stone-300 px-3 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-40">다음</button></div>;
}

export function LoadingRows({ columns }: { columns: number }) {
  return <>{Array.from({ length: 5 }).map((_, index) => <tr key={index} aria-hidden="true"><td colSpan={columns} className="px-5 py-5 sm:px-6"><div className="h-4 animate-pulse bg-stone-100" /></td></tr>)}</>;
}

export function DetailLoadingOverlay() {
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/20" role="status"><div className="border border-stone-200 bg-white px-5 py-4 text-sm font-bold">회원 정보를 불러오는 중…</div></div>;
}

export function DetailDrawer({ eyebrow, title, onClose, children }: { eyebrow: string; title: string; onClose: () => void; children: ReactNode }) {
  return <div className="fixed inset-0 z-40 flex justify-end bg-stone-950/25" role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) onClose(); }}><aside className="h-full w-full max-w-xl overflow-y-auto border-l border-stone-200 bg-white" role="dialog" aria-modal="true" aria-label="회원 상세 정보"><div className="sticky top-0 flex items-center justify-between border-b border-stone-200 bg-white px-5 py-4 sm:px-7"><div><p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#e60000]">{eyebrow}</p><h2 className="mt-1 text-lg font-black">{title}</h2></div><button type="button" onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-sm border border-stone-300 text-stone-500 hover:border-[#e60000] hover:text-[#e60000]" aria-label="회원 상세 닫기"><X className="h-5 w-5" /></button></div><div className="space-y-6 px-5 py-6 sm:px-7">{children}</div></aside></div>;
}

export function SummaryGrid({ items }: { items: Array<[string, string]> }) {
  return <section className="grid grid-cols-2 gap-3">{items.map(([label, value]) => <div key={label} className="bg-stone-50 p-3"><p className="text-[11px] text-stone-500">{label}</p><p className="mt-1 break-words text-sm font-bold">{value}</p></div>)}</section>;
}

export function DetailSection({ title, children }: { title: string; children: ReactNode }) {
  return <section><h3 className="mb-3 text-sm font-black">{title}</h3>{children}</section>;
}

export function formatDate(value: string | null) {
  return value ? new Date(value).toLocaleDateString("ko-KR") : "–";
}

export function MemberCell({ id, nickname, email }: { id: string | number; nickname: string | null; email: string | null }) {
  return <td className="px-5 py-4 sm:px-6"><div className="flex items-center gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-stone-100 text-xs font-black text-stone-500"><UserRound className="h-4 w-4" /></span><span className="min-w-0"><span className="block truncate font-bold">{nickname || "이름 없음"}</span><span className="mt-0.5 block max-w-56 truncate text-xs text-stone-500">{email || "이메일 없음"} · #{id}</span></span></div></td>;
}

export function RoleBadge({ role }: { role: "USER" | "ADMIN" }) {
  return <span className={`rounded-full px-2 py-1 text-[10px] font-black ${role === "ADMIN" ? "bg-red-50 text-[#e60000]" : "bg-stone-100 text-stone-600"}`}>{role}</span>;
}

export function OpenDetailCell({ onOpen }: { onOpen: () => void }) {
  return <td className="px-5 py-4 text-right sm:px-6"><button type="button" onClick={onOpen} className="rounded-sm border border-stone-300 px-3 py-2 text-xs font-bold text-stone-700 hover:border-[#e60000] hover:text-[#e60000]">상세 보기</button></td>;
}
