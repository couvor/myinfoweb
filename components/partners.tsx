"use client";

import { useEffect, useRef } from "react";
import type { PointerEvent } from "react";

type Partner = {
  name: string;
  file: string;
  cls: string;
  width: number;
  height: number;
};

const PARTNERS: Partner[] = [
  { name: "腾讯云 Tencent Cloud", file: "tencent-cloud", cls: "logo-tencent", width: 1053, height: 720 },
  { name: "OpenAI", file: "openai", cls: "logo-openai", width: 270, height: 73 },
  { name: "华为昇腾 Ascend", file: "ascend", cls: "logo-ascend", width: 600, height: 229 },
  { name: "阿里云 Alibaba Cloud", file: "alibaba-cloud", cls: "logo-alibaba", width: 595, height: 75 },
  { name: "浦发银行 SPD Bank", file: "spdb", cls: "logo-spdb", width: 555, height: 156 },
  { name: "Alphabet", file: "alphabet", cls: "logo-alphabet", width: 297, height: 72 },
  { name: "Cloudflare", file: "cloudflare", cls: "logo-cloudflare", width: 101, height: 34 },
  { name: "Tailscale", file: "tailscale", cls: "logo-tailscale", width: 375, height: 120 },
];

export default function Partners() {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      el.classList.add("is-ready");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          el.classList.add("is-ready");
          io.disconnect();
        }
      },
      { rootMargin: "220px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--lx", `${((e.clientX - rect.left) / rect.width) * 100}%`);
  };

  return (
    <aside className="partners" aria-label="明旸伙伴">
      <div className="partners-head">
        <i aria-hidden="true" />
        明旸伙伴
      </div>
      <div className="partners-logos" ref={listRef}>
        {PARTNERS.map((partner) => (
          <div className="partner" key={partner.file} onPointerMove={handleMove}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className={`partner-logo partner-logo-light ${partner.cls}`}
              src={`/partners/${partner.file}.svg`}
              alt={partner.name}
              width={partner.width}
              height={partner.height}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className={`partner-logo partner-logo-dark ${partner.cls}`}
              src={`/partners/dark/${partner.file}.svg`}
              alt=""
              aria-hidden="true"
              width={partner.width}
              height={partner.height}
            />
          </div>
        ))}
      </div>
    </aside>
  );
}
