import OilPaint from "@/components/oil-paint";
import type { Metadata } from "next";
import { team } from "@/data/team";
import Navbar from "@/components/navbar";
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
      <Navbar current="/team" />

      <main className="relative overflow-x-clip">
        <OilPaint motif="meadow"/>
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
          <div className="rise mb-14 flex items-center justify-between border-b border-line pb-5 font-mono text-[15.5px] tracking-[0.22em] text-dim">
            <span>
              
              {String(team.length).padStart(2, "0")} 人
            </span>
            <span className="hidden sm:inline">创始团队</span>
          </div>

          <h1 className="rise rise-2 font-serifcn text-[clamp(2.8rem,6vw,5.2rem)] font-black leading-[1.08] tracking-[-0.015em]">
            创始团队
          </h1>
          <p className="rise rise-3 mt-5 font-serifcn text-[22px] font-semibold tracking-wide text-accent-soft">
            西安明旸信息技术有限公司 · 创始成员
          </p>

          <p className="rise rise-3 mt-6 max-w-2xl leading-8 text-mute">
            从开发者提交代码到老师写下课后点评，我们关注工具在日常工作中怎样被使用。团队成员分工涵盖产品、研发、技术顾问和经营管理，共同推进墨鉴与学桥两条产品线。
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
