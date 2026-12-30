"use client";

import { useMemo } from "react";
import qrcode from "qrcode-generator";

// 把文本编码成二维码并输出单条 path 的 SVG。
// 白底黑码写死在这里：暗色模式下二维码也不能反色，否则扫码器识别不了。
export default function CoffeeQr({ text, label }: { text: string; label: string }) {
  const { count, path } = useMemo(() => {
    const qr = qrcode(0, "M");
    qr.addData(text);
    qr.make();
    const n = qr.getModuleCount();
    let d = "";
    for (let row = 0; row < n; row++) {
      let col = 0;
      while (col < n) {
        if (!qr.isDark(row, col)) {
          col++;
          continue;
        }
        let run = 1;
        while (col + run < n && qr.isDark(row, col + run)) run++;
        d += `M${col} ${row}h${run}v1h-${run}z`;
        col += run;
      }
    }
    return { count: n, path: d };
  }, [text]);

  return (
    <svg
      viewBox={`0 0 ${count} ${count}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      className="block h-full w-full"
    >
      <rect width={count} height={count} fill="#ffffff" />
      <path d={path} fill="#0b0b0d" />
    </svg>
  );
}
