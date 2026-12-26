"use client";

import Link from "next/link";
import type { TeamPerson } from "@/data/team";

export default function TeamMember({ p, i }: { p: TeamPerson; i: number }) {
  const mobileAlign = i % 2 === 0 ? "left-0" : "right-0";
  const desktopAlign = [
    "md:left-0 md:right-auto",
    "md:left-1/2 md:right-auto md:-translate-x-1/2",
    "md:left-auto md:right-0",
  ][i % 3];
  return (
    <div className="group/p relative">
      <Link
        href={`/${p.slug}`}
        aria-describedby={`person-tip-${i}`}
        className="member-link block cursor-pointer text-left"
      >
        <span className="name-hover block font-serifcn text-[22px] font-semibold leading-tight text-fg/90 transition-colors duration-300 group-hover/p:text-accent-soft">
          {p.name}<span aria-hidden className="ml-1 inline-block align-top font-sans text-sm text-accent-soft">↗</span>
        </span>
        <span className="mt-1.5 block font-mono text-[13px] tracking-[0.06em] text-dim transition-colors duration-300 group-hover/p:text-mute">
          {p.role}
        </span>
      </Link>
      <span
        role="tooltip"
        id={`person-tip-${i}`}
        className={`pointer-events-none absolute z-30 w-[440px] max-w-[min(440px,calc(100vw-40px))] rounded-2xl border border-line bg-bg p-7 opacity-0 shadow-[0_28px_90px_rgb(0_0_0/0.34)] transition-all duration-300 ease-out group-hover/p:pointer-events-auto group-hover/p:opacity-100 group-hover/p:translate-y-0 group-focus-within/p:pointer-events-auto group-focus-within/p:opacity-100 group-focus-within/p:translate-y-0 ${mobileAlign} translate-y-2.5 bottom-[calc(100%+16px)] ${desktopAlign}`}
      >
        <span className="flex items-center gap-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={p.photo}
            alt={`${p.name} 照片`}
            width={120}
            height={120}
            className="h-[120px] w-[120px] shrink-0 rounded-xl object-cover"
            onError={(e) => {
              // 偶发加载失败时自动重试一次
              const img = e.currentTarget;
              if (!img.dataset.retried) {
                img.dataset.retried = "1";
                img.src = `${p.photo}?r=1`;
              }
            }}
          />
          <span className="min-w-0">
            <span className="block font-serifcn text-[24px] font-semibold leading-tight text-fg">
              {p.name}
            </span>
            <span className="mt-2 block font-sans text-[12.5px] tracking-wide text-accent-soft">
              {p.role}
            </span>
            <span className="mt-1.5 block text-[13.5px] leading-snug text-mute">
              {p.school}
            </span>
          </span>
        </span>
        <span className="mt-5 block border-t border-line pt-4 text-[13.5px] leading-[1.9] text-mute">
          {p.bio}
        </span>
        <span className="mt-4 flex items-center gap-1.5 font-mono text-[11px] tracking-[0.24em] text-dim transition-colors duration-300 group-hover/p:text-accent-soft">
          VIEW PROFILE <span aria-hidden>→</span>
        </span>
      </span>
    </div>
  );
}
