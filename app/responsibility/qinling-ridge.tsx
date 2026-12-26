import OilPaint from "@/components/oil-paint";

// Original abstract ridgeline art: weathered profiles, layered slopes and
// contour strokes. Deliberately decorative, not a cartographic elevation map.
const far = "M-20 170 L9 160 28 157 51 144 65 136 81 140 100 123 123 119 151 97 167 102 181 92 190 79 201 85 212 73 229 84 244 78 264 100 280 93 294 87 309 69 320 75 333 58 349 66 363 42 372 49 384 34 399 49 418 60 429 80 446 71 460 84 475 80 497 112 516 101 533 116 554 110 575 131 595 125 619 145 658 155";
const middle = "M-20 187 C9 174 29 175 44 164 L65 152 77 154 97 140 120 139 146 118 160 124 178 108 195 118 207 105 220 113 242 140 255 146 278 131 298 133 317 117 334 126 350 105 367 111 390 94 402 101 416 90 437 114 449 123 464 120 484 135 504 128 520 143 539 147 556 157 582 151 599 165 621 170 658 178";
const near = "M-20 199 C14 192 30 185 53 183 C80 180 95 158 119 161 L140 149 157 158 178 166 198 155 214 164 C236 176 256 171 279 166 L300 154 314 161 331 150 346 160 371 173 389 167 413 178 434 168 451 180 477 176 498 184 520 178 540 188 561 185 582 192 601 188 623 195 658 200";

export default function QinlingRidge() {
  return (
    <div className="responsibility-ridge responsibility-ridge-art" data-responsibility-reveal="ridge" aria-hidden="true">
      <div className="responsibility-ridge-pigment"><OilPaint motif="meadow" /></div>
      <svg viewBox="0 0 640 224" fill="none" focusable="false">
        <defs>
          <linearGradient id="qinling-far-fill" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="currentColor" stopOpacity=".13"/>
            <stop offset="1" stopColor="currentColor" stopOpacity="0"/>
          </linearGradient>
          <linearGradient id="qinling-mid-fill" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="currentColor" stopOpacity=".19"/>
            <stop offset="1" stopColor="currentColor" stopOpacity=".025"/>
          </linearGradient>
          <linearGradient id="qinling-fade" x1="0" y1="0" x2="1" y2="0">
            <stop stopColor="white" stopOpacity="0"/><stop offset=".09" stopColor="white"/>
            <stop offset=".92" stopColor="white"/><stop offset="1" stopColor="white" stopOpacity="0"/>
          </linearGradient>
          <mask id="qinling-edge-mask"><rect width="640" height="224" fill="url(#qinling-fade)"/></mask>
        </defs>
        <g mask="url(#qinling-edge-mask)" strokeLinecap="round" strokeLinejoin="round">
          <path d={far + " L658 224 H-20 Z"} fill="url(#qinling-far-fill)"/>
          {/* Contour lines follow the mountain relief rather than a regular sine wave. */}
          {[12, 24, 37, 50, 63].map((y, i) => <path key={y} d={far}
            transform={`translate(${(i % 2 ? -1 : 1) * (i + 1) * 2} ${y}) scale(1 ${1 - i * .045})`}
            stroke="currentColor" strokeWidth=".72" strokeOpacity={.16 - i * .019}/>)}
          <path className="responsibility-ridge-trace" pathLength="1" d={far} stroke="currentColor" strokeWidth="1.65" strokeOpacity=".87"/>
          <path d={middle + " L658 224 H-20 Z"} fill="url(#qinling-mid-fill)"/>
          {[10, 20, 30, 40].map((y, i) => <path key={y} d={middle}
            transform={`translate(${i % 2 ? 3 : -3} ${y}) scale(1 ${1 - i * .025})`}
            stroke="currentColor" strokeWidth=".85" strokeOpacity={.21 - i * .035}/>)}
          <path className="responsibility-ridge-trace responsibility-ridge-trace-second" pathLength="1" d={middle} stroke="currentColor" strokeWidth="1.9" strokeOpacity=".86"/>
          <g stroke="currentColor" strokeWidth=".9" strokeOpacity=".22">
            <path d="M384 34 L377 63 365 74 358 96 341 110 M399 49 L403 74 418 90"/>
            <path d="M363 42 L350 78 337 83 322 111 M309 69 L297 104 278 120"/>
            <path d="M212 73 L206 90 190 108 184 124 M146 118 L138 139 119 153"/>
            <path d="M416 90 L425 127 442 145 454 161 M390 94 L384 121 365 138"/>
          </g>
          <path d={near + " L658 224 H-20 Z"} fill="url(#qinling-mid-fill)"/>
          <path className="responsibility-ridge-trace responsibility-ridge-trace-third" pathLength="1" d={near} stroke="currentColor" strokeWidth="2.2"/>
          <path d={near} transform="translate(0 13)" stroke="currentColor" strokeWidth=".8" strokeOpacity=".24"/>
          <path d={near} transform="translate(0 24)" stroke="currentColor" strokeWidth=".7" strokeOpacity=".11"/>
        </g>
      </svg>
    </div>
  );
}
