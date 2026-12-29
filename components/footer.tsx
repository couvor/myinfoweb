import OilPaint from "@/components/oil-paint";
import Link from "next/link";

const nav = [
  { href: "/#about", label: "关于" },
  { href: "/#products", label: "产品" },
  { href: "/#tech", label: "技术" },
  { href: "/responsibility", label: "明旸责任" },
  { href: "/#questions", label: "常见问题" },
  { href: "/#contact", label: "联系" },
];

export default function Footer() {
  return (
    <footer className="border-t border-line">
        <OilPaint motif="meadow"/>
      <div className="mx-auto max-w-[1440px] px-6 py-14 lg:px-12">
        <div className="flex flex-col gap-12 md:flex-row md:items-start md:justify-between">
          <div>
            <Link href="/" className="group inline-flex items-center" aria-label="明旸信息 — 返回首页">
              {/* 中英组合横版 logo：亮底/深底两套，按主题切换（见 globals.css .nav-logo） */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo-lockup-light.svg"
                alt=""
                width={684}
                height={176}
                className="nav-logo nav-logo-light"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo-lockup-dark.svg"
                alt=""
                width={684}
                height={176}
                className="nav-logo nav-logo-dark"
              />
            </Link>
            <p className="mt-5 text-[16.5px] leading-[1.9] text-dim">
              西安明旸信息技术有限公司
              <br />
              XI&rsquo;AN MINGYANG INFORMATION TECHNOLOGY CO., LTD.
            </p>
          </div>

          <nav aria-label="页脚导航" className="flex flex-wrap gap-x-10 gap-y-3">
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className="link-slide font-mono text-[16px] tracking-[0.2em] text-mute transition-colors hover:text-fg"
              >
                {n.label}
              </Link>
            ))}
            <a
              href="https://github.com/xamyinfo/monitus"
              target="_blank"
              rel="noreferrer"
              className="link-slide font-mono text-[16px] tracking-[0.2em] text-mute transition-colors hover:text-fg"
            >
              MONITUS ↗
            </a>
          </nav>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-line pt-6 font-mono text-[15.5px] tracking-[0.18em] text-dim sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 MINGYANG INFO · ALL RIGHTS RESERVED</span>
          <a
            href="https://beian.miit.gov.cn/"
            target="_blank"
            rel="noreferrer"
            className="transition-colors duration-300 hover:text-fg"
          >
            陕ICP备2026028201号
          </a>
        </div>
      </div>
    </footer>
  );
}
