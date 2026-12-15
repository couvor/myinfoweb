import type { Metadata } from "next";
import Link from "next/link";
import { team } from "@/data/team";
import ThemeToggle from "@/components/theme-toggle";
import TeamMember from "@/components/team-member";
import Footer from "@/components/footer";

export const metadata: Metadata = {
  title: "创始团队 — 明旸信息",
  description: "西安明旸信息技术有限公司创始团队介绍。",
};

// 团队介绍独立页：首页关于区暂不展示团队信息，入口在导航「公司人事」
export default function TeamPage() {
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
        <nav
          aria-label="团队页导航"
          className="glass mx-auto flex h-14 max-w-[1360px] items-center justify-between rounded-2xl px-4 sm:px-6"
        >
          <Link
            href="/"
            className="group relative z-10 flex items-baseline gap-3"
            aria-label="明旸信息 — 返回首页"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-icon.svg?v=2"
              alt=""
              width={30}
              height={25}
              className="translate-y-[3px] transition-transform duration-700 ease-out group-hover:rotate-[10deg]"
            />
            <span className="font-serifcn text-[17px] font-semibold tracking-[0.1em] text-fg">
              明旸信息
            </span>
            <span className="hidden font-mono text-[10px] tracking-[0.34em] text-dim sm:inline">
              MINGYANGINFO
            </span>
          </Link>
          <div className="relative z-10 flex items-center gap-2">
            <Link href="/" className="ui-pill-btn">
              返回 <span aria-hidden>↩</span>
            </Link>
            <ThemeToggle />
          </div>
        </nav>
      </header>

      <main className="relative">
        {/* 氛围：单个 accent 光斑 + 渐隐精细网格（与成员页同族） */}
        <div
          aria-hidden
          className="ambient parallax right-[-12vw] top-[-14%] h-[56vh] w-[62vw] bg-accent opacity-[0.11]"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_80%_62%_at_50%_16%,black_25%,transparent_100%)]"
        />

        <div className="relative mx-auto max-w-[1440px] px-6 pb-28 pt-32 lg:px-12 lg:pb-44 lg:pt-44">
          <div className="rise mb-14 flex items-center justify-between border-b border-line pb-5 font-mono text-[10.5px] tracking-[0.22em] text-dim">
            <span>
              <span className="text-accent-soft">TEAM</span> —{" "}
              {String(team.length).padStart(2, "0")} 人
            </span>
            <span className="hidden sm:inline">FOUNDING TEAM · 创始团队</span>
          </div>

          <h1 className="rise rise-2 font-serifcn text-[clamp(2.8rem,6vw,5.2rem)] font-black leading-[1.08] tracking-[-0.015em]">
            创始团队
          </h1>
          <p className="rise rise-3 mt-5 font-serifcn text-[22px] font-semibold tracking-wide text-accent-soft">
            西安明旸信息技术有限公司 · 创始成员
          </p>
          <p className="rise rise-3 mt-1.5 font-serif text-[clamp(1.4rem,2.4vw,1.9rem)] italic leading-tight text-dim">
            Founding Team
          </p>

          {/* 成员卡：悬停浮出简介浮窗，点击进入个人主页 */}
          <div className="rise rise-4 mt-16 grid grid-cols-2 gap-x-8 gap-y-12 md:grid-cols-3 lg:gap-x-12">
            {team.map((p, i) => (
              <TeamMember key={p.name} p={p} i={i} />
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
