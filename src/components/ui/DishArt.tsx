import { useId, useState, type ReactNode } from "react";
import type { ArtPreset, CategoryArt, DishImage } from "../../types";

/**
 * Plated Indian dishes drawn in SVG, standing in for food photography.
 * The table/backdrop reads theme variables (--art-*) so Night mode gets a
 * dark wood table; the food keeps fixed colours so it stays appetising.
 * Uploaded or linked images (including GIFs) render as a cover-fit <img>.
 */

export type Ambient = "steam" | "ember" | "sheen";

export const ART_PRESETS: { id: CategoryArt; label: string }[] = [
  { id: "tandoori", label: "Tandoori" },
  { id: "tikka", label: "Tikka on sizzler" },
  { id: "naan", label: "Naan" },
  { id: "biryani", label: "Biryani handi" },
  { id: "dal", label: "Dal" },
  { id: "makhani", label: "Curry" },
  { id: "meen", label: "Coastal curry" },
  { id: "dosa", label: "Dosa" },
  { id: "thali", label: "Thali" },
  { id: "jamun", label: "Gulab jamun" },
  { id: "kulfi", label: "Kulfi" },
];

/** Which procedural loop suits each preset (used by MediaSlot). */
export const PRESET_AMBIENT: Record<ArtPreset, Ambient | null> = {
  tandoori: "ember",
  tikka: "ember",
  naan: "sheen",
  biryani: "steam",
  dal: "steam",
  makhani: "steam",
  meen: "steam",
  dosa: "sheen",
  thali: "steam",
  jamun: "sheen",
  kulfi: null,
  marinade: "sheen",
  "tandoor-oven": "ember",
  tiffin: "steam",
};

type PlateKind = "brass" | "steel" | "copper" | "iron" | "ceramic" | "none";

const PLATE: Record<Exclude<PlateKind, "none">, { rim: string; well1: string; well2: string; edge: string }> = {
  brass: { rim: "#C99A44", well1: "#E2BC6E", well2: "#B98736", edge: "#F1D592" },
  steel: { rim: "#CFCDC7", well1: "#EDECE8", well2: "#BDBBB4", edge: "#F7F6F2" },
  copper: { rim: "#B0613A", well1: "#C97B4E", well2: "#8E4626", edge: "#DE9A6C" },
  iron: { rim: "#2B2623", well1: "#3D3531", well2: "#221D1A", edge: "#4A413B" },
  ceramic: { rim: "#F2EDE4", well1: "#F7F3EC", well2: "#E4DCCF", edge: "#FFFFFF" },
};

const PRESET_PLATE: Record<ArtPreset, PlateKind> = {
  tandoori: "brass",
  tikka: "iron",
  naan: "brass",
  biryani: "none",
  dal: "steel",
  makhani: "brass",
  meen: "none",
  dosa: "steel",
  thali: "none",
  jamun: "steel",
  kulfi: "ceramic",
  marinade: "none",
  "tandoor-oven": "none",
  tiffin: "none",
};

/* ---------------------------- helpers ------------------------------ */

function rng(seedStr: string) {
  let seed = 0;
  for (const ch of seedStr) seed = (seed * 31 + ch.charCodeAt(0)) % 2147483647;
  seed = seed || 1;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function scatter(seed: string, n: number, cx: number, cy: number, r: number) {
  const rand = rng(seed);
  return Array.from({ length: n }, () => {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * r;
    return { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, s: rand(), t: rand() };
  });
}

function Dots({ seed, n, cx = 200, cy = 250, r, size, fill, opacity = 1 }: { seed: string; n: number; cx?: number; cy?: number; r: number; size: number; fill: string; opacity?: number }) {
  return (
    <g fill={fill} opacity={opacity}>
      {scatter(seed, n, cx, cy, r).map((p, i) => (
        <ellipse key={i} cx={p.x} cy={p.y} rx={size * (0.6 + p.s * 0.8)} ry={size * (0.45 + p.t * 0.5)} transform={`rotate(${p.s * 180} ${p.x} ${p.y})`} />
      ))}
    </g>
  );
}

function Katori({ x, y, r, fill, children }: { x: number; y: number; r: number; fill: string; children?: ReactNode }) {
  return (
    <g>
      <circle cx={x + 3} cy={y + 5} r={r + 2} fill="#000" opacity={0.18} />
      <circle cx={x} cy={y} r={r} fill="#D4D2CC" />
      <circle cx={x} cy={y} r={r - 2} fill="#F3F2EE" opacity={0.6} />
      <circle cx={x} cy={y} r={r - 5} fill={fill} />
      {children}
    </g>
  );
}

function Leaf({ x, y, rot, len = 16, fill = "#3F6A2A" }: { x: number; y: number; rot: number; len?: number; fill?: string }) {
  return <ellipse cx={x} cy={y} rx={len} ry={len * 0.42} fill={fill} transform={`rotate(${rot} ${x} ${y})`} />;
}

/* ------------------------------ food ------------------------------- */

function Food({ preset, uid }: { preset: ArtPreset; uid: string }): ReactNode {
  switch (preset) {
    case "tandoori":
      return (
        <g>
          {[
            [160, 230, -25],
            [242, 212, 20],
            [212, 296, -5],
          ].map(([x, y, r], i) => (
            <g key={i} transform={`rotate(${r} ${x} ${y})`}>
              <rect x={x + 34} y={y - 6} width={30} height={12} rx={6} fill="#EAD9BE" />
              <path d={`M${x - 52} ${y} C ${x - 50} ${y - 40}, ${x + 30} ${y - 44}, ${x + 40} ${y - 4} C ${x + 44} ${y + 26}, ${x - 40} ${y + 44}, ${x - 52} ${y} Z`} fill="#B4381C" />
              <path d={`M${x - 40} ${y - 10} C ${x - 30} ${y - 30}, ${x + 10} ${y - 34}, ${x + 26} ${y - 16}`} stroke="#D9643A" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.75} />
              <Dots seed={`td-${i}`} n={9} cx={x - 6} cy={y} r={34} size={4.5} fill="#4A160A" opacity={0.65} />
            </g>
          ))}
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={128 + i * 22} cy={318 + (i % 2) * 8} r={17} fill="none" stroke="#C9839E" strokeWidth={4} opacity={0.9} />
          ))}
          <g transform="translate(292 312) rotate(-28)">
            <path d="M-30 0 A 30 30 0 0 1 30 0 Z" fill="#D7D24E" />
            <path d="M-24 0 A 24 24 0 0 1 24 0 Z" fill="#EFEA9A" />
          </g>
          <Katori x={286} y={170} r={30} fill="#5E8A2E">
            <circle cx={280} cy={164} r={8} fill="#7FA84A" opacity={0.7} />
          </Katori>
          <Dots seed="td-coriander" n={16} r={110} size={3} fill="#4F7A2A" />
        </g>
      );
    case "tikka":
      return (
        <g>
          <ellipse cx={200} cy={258} rx={140} ry={104} fill="#1C1816" />
          <ellipse cx={200} cy={258} rx={126} ry={92} fill="#2E2825" />
          {[-14, 10].map((rot, i) => (
            <g key={i} transform={`translate(0 ${i * 56 - 28}) rotate(${rot} 200 258)`}>
              <line x1={80} y1={258} x2={330} y2={258} stroke="#B9935F" strokeWidth={4} strokeLinecap="round" />
              {[0, 1, 2, 3, 4].map((k) => {
                const x = 104 + k * 44;
                const kind = k % 2 === 0 ? "paneer" : k === 1 ? "pepper" : "onion";
                const fill = kind === "paneer" ? "#F2E4C4" : kind === "pepper" ? (i ? "#B4301C" : "#4E7A2A") : "#C9879E";
                return (
                  <g key={k}>
                    <rect x={x} y={240} width={36} height={36} rx={kind === "paneer" ? 7 : 10} fill={fill} />
                    {kind === "paneer" && (
                      <>
                        <rect x={x} y={240} width={36} height={8} rx={4} fill="#9B6430" opacity={0.75} />
                        <line x1={x + 8} y1={252} x2={x + 26} y2={268} stroke="#6E3E1A" strokeWidth={3} opacity={0.5} strokeLinecap="round" />
                      </>
                    )}
                  </g>
                );
              })}
            </g>
          ))}
          <Dots seed="tk-masala" n={30} r={110} size={2.4} fill="#C8562A" opacity={0.85} />
        </g>
      );
    case "naan":
      return (
        <g>
          <ellipse cx={200} cy={252} rx={132} ry={118} fill="#F4ECDC" />
          {Array.from({ length: 6 }, (_, i) => (
            <line key={i} x1={78} x2={322} y1={176 + i * 30} y2={176 + i * 30} stroke="#E1D3BA" strokeWidth={1.5} />
          ))}
          <path d="M118 300 C 96 230, 150 150, 228 150 C 296 152, 318 214, 296 262 C 276 306, 214 342, 160 336 C 136 332, 124 318, 118 300 Z" fill="#DDAA62" />
          <path d="M138 292 C 124 236, 166 174, 226 172 C 278 174, 294 220, 278 256 C 262 290, 212 318, 170 314 C 152 312, 142 304, 138 292 Z" fill="#EAC283" />
          <Dots seed="nn-blister" n={18} cx={212} cy={244} r={78} size={8} fill="#8A5226" opacity={0.55} />
          <ellipse cx={192} cy={222} rx={46} ry={16} fill="#F8E6A6" opacity={0.6} transform="rotate(-24 192 222)" />
          <Dots seed="nn-garlic" n={18} cx={212} cy={244} r={74} size={3} fill="#FBF4E0" />
          <Dots seed="nn-cori" n={22} cx={212} cy={244} r={80} size={3} fill="#3F7A2A" />
        </g>
      );
    case "biryani":
      return (
        <g>
          <circle cx={208} cy={262} r={162} fill="#000" opacity={0.25} filter={`url(#sh-${uid})`} />
          <circle cx={200} cy={250} r={156} fill="#8E4626" />
          <circle cx={200} cy={250} r={150} fill="#B0613A" />
          <circle cx={200} cy={250} r={150} fill="none" stroke="#DE9A6C" strokeWidth={3} opacity={0.7} />
          <circle cx={200} cy={250} r={130} fill="none" stroke="#E6D1A4" strokeWidth={16} />
          <circle cx={200} cy={250} r={130} fill="none" stroke="#C9AE7A" strokeWidth={2} strokeDasharray="3 9" />
          <circle cx={200} cy={250} r={120} fill="#F1E5C6" />
          <Dots seed="by-white" n={150} r={114} size={3.4} fill="#FBF6EA" />
          <Dots seed="by-saffron" n={70} r={110} size={3.4} fill="#E8A23A" />
          <Dots seed="by-orange" n={40} r={104} size={3.2} fill="#D9772F" />
          {scatter("by-lamb", 6, 200, 250, 72).map((p, i) => (
            <rect key={i} x={p.x - 14} y={p.y - 11} width={28} height={22} rx={9} fill="#6E3A1E" transform={`rotate(${p.s * 90} ${p.x} ${p.y})`} />
          ))}
          {scatter("by-birista", 14, 200, 250, 96).map((p, i) => (
            <path key={i} d={`M${p.x} ${p.y} q 8 -10 18 -2`} stroke="#7A3E16" strokeWidth={3} fill="none" strokeLinecap="round" />
          ))}
          <g transform="translate(236 222)">
            <ellipse rx={22} ry={16} fill="#FBFAF4" />
            <circle r={9} fill="#F2B629" />
          </g>
          {scatter("by-mint", 7, 200, 250, 92).map((p, i) => (
            <Leaf key={i} x={p.x} y={p.y} rot={p.s * 180} len={10} fill="#3F7A2A" />
          ))}
        </g>
      );
    case "dal":
      return (
        <g>
          <circle cx={200} cy={250} r={112} fill="#3B2417" />
          <circle cx={186} cy={234} r={86} fill="#57351F" opacity={0.6} />
          <path d="M126 252 C 160 214, 210 290, 248 246 S 290 236, 296 256" stroke="#F2E6CF" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.92} />
          <path d="M150 288 C 180 270, 220 300, 250 282" stroke="#F2E6CF" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />
          <ellipse cx={212} cy={226} rx={20} ry={14} fill="#F3D27A" />
          <ellipse cx={208} cy={222} rx={8} ry={5} fill="#FFF2C4" />
          <Dots seed="dl-cori" n={20} r={88} size={3.2} fill="#4F8A2E" />
        </g>
      );
    case "makhani":
      return (
        <g>
          <circle cx={200} cy={250} r={120} fill="#8E4626" />
          <circle cx={200} cy={250} r={108} fill="#C1461E" />
          <circle cx={178} cy={228} r={70} fill="#D8622E" opacity={0.55} />
          {scatter("mk-chicken", 7, 200, 250, 66).map((p, i) => (
            <rect key={i} x={p.x - 15} y={p.y - 12} width={30} height={24} rx={10} fill="#9B3A1A" transform={`rotate(${p.s * 120} ${p.x} ${p.y})`} />
          ))}
          <path d="M132 262 C 172 230, 208 296, 252 250 S 286 248, 292 266" stroke="#F6EBDA" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.9} />
          <rect x={196} y={206} width={22} height={18} rx={4} fill="#F7DB86" transform="rotate(12 207 215)" />
          <Dots seed="mk-methi" n={40} r={96} size={2} fill="#4E6A26" />
        </g>
      );
    case "meen":
      return (
        <g>
          <circle cx={208} cy={262} r={156} fill="#000" opacity={0.25} filter={`url(#sh-${uid})`} />
          <circle cx={200} cy={250} r={150} fill="#6E3A20" />
          <circle cx={200} cy={250} r={142} fill="#8A4A2A" />
          <circle cx={200} cy={250} r={142} fill="none" stroke="#A86440" strokeWidth={4} opacity={0.8} />
          <circle cx={200} cy={250} r={122} fill="#D98A2B" />
          <circle cx={180} cy={232} r={82} fill="#E8A645" opacity={0.6} />
          <path d="M110 262 C 150 236, 196 296, 240 260 S 288 250, 300 270" stroke="#F7EBD3" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.85} />
          {[
            [168, 220, -20],
            [244, 240, 25],
            [196, 296, 5],
          ].map(([x, y, r], i) => (
            <g key={i} transform={`rotate(${r} ${x} ${y})`}>
              <rect x={x - 34} y={y - 20} width={68} height={40} rx={18} fill="#EAD5B2" />
              <rect x={x - 34} y={y - 20} width={68} height={10} rx={5} fill="#C99A62" opacity={0.6} />
              <circle cx={x} cy={y + 2} r={4} fill="#B89466" />
            </g>
          ))}
          <Dots seed="mn-kokum" n={6} r={92} size={8} fill="#5A1E3A" />
          {scatter("mn-curry", 9, 200, 250, 100).map((p, i) => (
            <Leaf key={i} x={p.x} y={p.y} rot={p.s * 180} len={13} fill="#2F4A1E" />
          ))}
        </g>
      );
    case "dosa":
      return (
        <g>
          <path d="M62 330 C 80 200, 220 120, 344 150 C 352 260, 230 372, 62 330 Z" fill="#4E7A2E" />
          <path d="M70 324 C 160 250, 260 190, 338 156" stroke="#7FA14A" strokeWidth={4} fill="none" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M${110 + i * 36} ${300 - i * 22} l ${-18 + i} ${-40}`} stroke="#6E9440" strokeWidth={1.6} opacity={0.7} />
          ))}
          <g transform="rotate(-24 200 248)">
            <rect x={70} y={220} width={260} height={58} rx={29} fill="#C98A3A" />
            <rect x={78} y={226} width={244} height={30} rx={15} fill="#E3B46A" />
            <rect x={78} y={226} width={244} height={10} rx={5} fill="#F2CF8C" opacity={0.7} />
            <Dots seed="ds-podi" n={30} cx={200} cy={250} r={90} size={2.2} fill="#8A2E14" opacity={0.75} />
          </g>
          <Katori x={126} y={176} r={28} fill="#F4EFE2" />
          <Katori x={292} y={320} r={28} fill="#C8401E" />
          <Katori x={300} y={250} r={24} fill="#D9822E">
            <Dots seed="ds-sambar" n={6} cx={300} cy={250} r={12} size={3} fill="#5E7A2E" />
          </Katori>
        </g>
      );
    case "thali": {
      const katoris = [
        { fill: "#D9A43A", dots: "#8A5A1A" }, // dal
        { fill: "#C9632A", dots: "#F2E4C4" }, // paneer sabzi
        { fill: "#5E7A2E", dots: "#8FAE5A" }, // palak
        { fill: "#F1EBDD", dots: "#5E8A2E" }, // raita
        { fill: "#A3321D", dots: "#E8A23A" }, // achar
        { fill: "#EADBB8", dots: "#8FA84A" }, // kheer
      ];
      return (
        <g>
          <circle cx={210} cy={262} r={170} fill="#000" opacity={0.25} filter={`url(#sh-${uid})`} />
          <circle cx={200} cy={250} r={168} fill="#B98736" />
          <circle cx={200} cy={250} r={160} fill={`url(#brass-${uid})`} />
          <circle cx={200} cy={250} r={160} fill="none" stroke="#F1D592" strokeWidth={2} opacity={0.7} />
          {katoris.map((k, i) => {
            const a = (-90 + i * 50) * (Math.PI / 180);
            const x = 200 + Math.cos(a - 0.9) * 112;
            const y = 250 + Math.sin(a - 0.9) * 112;
            return (
              <Katori key={i} x={x} y={y} r={30} fill={k.fill}>
                <Dots seed={`th-${i}`} n={6} cx={x} cy={y} r={14} size={3} fill={k.dots} />
              </Katori>
            );
          })}
          <circle cx={226} cy={268} r={48} fill="#D9B27A" />
          <Dots seed="th-phulka" n={12} cx={226} cy={268} r={38} size={5} fill="#8A5226" opacity={0.5} />
          <path d="M160 300 C 140 280, 150 240, 182 236 C 214 234, 222 268, 206 296 C 196 312, 172 314, 160 300 Z" fill="#F4EEDC" />
          <Dots seed="th-jeera" n={22} cx={184} cy={274} r={28} size={2} fill="#7A5A2A" />
          <circle cx={150} cy={214} r={36} fill="#EEDDB0" opacity={0.95} />
          <Dots seed="th-papad" n={20} cx={150} cy={214} r={30} size={2} fill="#9C7A3E" />
        </g>
      );
    }
    case "jamun":
      return (
        <g>
          <circle cx={200} cy={250} r={112} fill="#F1E3C4" />
          <circle cx={200} cy={250} r={112} fill="#E8D3A8" opacity={0.5} />
          {[
            [168, 232],
            [234, 226],
            [204, 286],
          ].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x + 3} cy={y + 6} r={34} fill="#000" opacity={0.15} />
              <circle cx={x} cy={y} r={34} fill="#5A2A14" />
              <circle cx={x} cy={y} r={34} fill={`url(#jm-${uid})`} />
              <ellipse cx={x - 12} cy={y - 14} rx={10} ry={6} fill="#FFE6C2" opacity={0.55} transform={`rotate(-30 ${x - 12} ${y - 14})`} />
            </g>
          ))}
          {scatter("jm-pista", 14, 200, 250, 84).map((p, i) => (
            <rect key={i} x={p.x - 6} y={p.y - 2} width={12} height={4} rx={2} fill="#8FA84A" transform={`rotate(${p.s * 180} ${p.x} ${p.y})`} />
          ))}
          <Dots seed="jm-rose" n={6} r={96} size={6} fill="#C9527A" />
        </g>
      );
    case "kulfi":
      return (
        <g>
          {Array.from({ length: 7 }, (_, i) => (
            <path key={i} d={`M${110 + i * 8} ${300 + i * 4} q 30 -20 60 0 t 60 0 t 60 0`} stroke={i % 2 ? "#E79AB0" : "#F4EBD8"} strokeWidth={3} fill="none" opacity={0.9} />
          ))}
          <g transform="rotate(-28 210 230)">
            <rect x={203} y={300} width={14} height={64} rx={6} fill="#D9B98A" />
            <path d="M168 172 C 168 150, 252 150, 252 172 L 236 304 C 232 318, 188 318, 184 304 Z" fill="#C9D9A0" />
            <path d="M178 180 C 180 166, 210 162, 214 178 L 206 290" stroke="#E2EDC4" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.7} />
            <Dots seed="kf-pista" n={22} cx={210} cy={226} r={40} size={3.4} fill="#6E8A2E" />
          </g>
          <path d="M140 210 C 170 236, 160 270, 196 282 S 250 300, 262 330" stroke="#C9426A" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.8} />
          {scatter("kf-sabja", 26, 200, 300, 70).map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r={4} fill="#FFFFFF" opacity={0.7} />
              <circle cx={p.x} cy={p.y} r={1.6} fill="#1A1A1A" />
            </g>
          ))}
        </g>
      );

    /* ------------------------- prep scenes ------------------------- */
    case "marinade":
      return (
        <g>
          <circle cx={210} cy={262} r={150} fill="#000" opacity={0.22} filter={`url(#sh-${uid})`} />
          <circle cx={200} cy={250} r={146} fill="#9A5634" />
          <circle cx={200} cy={250} r={134} fill="#7E4226" />
          <circle cx={200} cy={250} r={118} fill="#B4381C" />
          <circle cx={182} cy={232} r={80} fill="#C9502A" opacity={0.6} />
          {scatter("mr-chicken", 6, 200, 250, 64).map((p, i) => (
            <path key={i} d={`M${p.x - 26} ${p.y} C ${p.x - 24} ${p.y - 20}, ${p.x + 18} ${p.y - 22}, ${p.x + 24} ${p.y - 2} C ${p.x + 26} ${p.y + 14}, ${p.x - 20} ${p.y + 22}, ${p.x - 26} ${p.y} Z`} fill="#A42E16" stroke="#7A1E0C" strokeWidth={2} transform={`rotate(${p.s * 180} ${p.x} ${p.y})`} />
          ))}
          <path d="M120 230 C 160 210, 200 260, 250 230" stroke="#F2E6CF" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7} />
          <g transform="rotate(30 300 160)">
            <ellipse cx={300} cy={160} rx={26} ry={18} fill="#D4D2CC" />
            <rect x={296} y={60} width={8} height={90} rx={4} fill="#C7C4BC" />
          </g>
          <Dots seed="mr-spice" n={26} r={108} size={2.4} fill="#F2C14A" opacity={0.8} />
        </g>
      );
    case "tandoor-oven":
      return (
        <g>
          <circle cx={200} cy={250} r={176} fill="#6B3820" />
          <circle cx={200} cy={250} r={164} fill="#8A4A2A" />
          <circle cx={200} cy={250} r={164} fill="none" stroke="#A86440" strokeWidth={6} />
          <circle cx={200} cy={250} r={118} fill="#4A2412" />
          <circle cx={200} cy={250} r={104} fill="#2A120A" />
          <circle cx={200} cy={250} r={104} fill={`url(#glow-${uid})`} />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2 + 0.3;
            const x1 = 200 + Math.cos(a) * 30;
            const y1 = 250 + Math.sin(a) * 30;
            const x2 = 200 + Math.cos(a) * 150;
            const y2 = 250 + Math.sin(a) * 150;
            return (
              <g key={i}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#B9B6AE" strokeWidth={4} strokeLinecap="round" />
                {[0.42, 0.58, 0.74].map((t) => (
                  <circle key={t} cx={x1 + (x2 - x1) * t} cy={y1 + (y2 - y1) * t} r={11} fill={i % 2 ? "#B4381C" : "#E9D3A8"} />
                ))}
              </g>
            );
          })}
          <Dots seed="to-coal" n={20} r={60} size={5} fill="#FF7A1A" opacity={0.6} />
        </g>
      );
    case "tiffin":
      return (
        <g>
          <ellipse cx={208} cy={414} rx={130} ry={22} fill="#000" opacity={0.25} filter={`url(#sh-${uid})`} />
          <path d="M130 120 C 130 50, 270 50, 270 120" stroke="#B98736" strokeWidth={12} fill="none" strokeLinecap="round" />
          <rect x={186} y={100} width={28} height={300} rx={8} fill="#A87A2E" />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={106} y={130 + i * 92} width={188} height={84} rx={20} fill={`url(#brass-${uid})`} />
              <rect x={106} y={130 + i * 92} width={188} height={14} rx={7} fill="#F1D592" opacity={0.6} />
              <rect x={124} y={150 + i * 92} width={30} height={46} rx={10} fill="#FFFFFF" opacity={0.16} />
            </g>
          ))}
          <rect x={186} y={100} width={28} height={300} rx={8} fill="#8E6420" opacity={0.85} />
          <circle cx={200} cy={170} r={8} fill="#F1D592" />
          <circle cx={200} cy={262} r={8} fill="#F1D592" />
          <circle cx={200} cy={354} r={8} fill="#F1D592" />
        </g>
      );
  }
}

function PresetSvg({ preset, className }: { preset: ArtPreset; className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const plateKind = PRESET_PLATE[preset];
  const plate = plateKind === "none" ? null : PLATE[plateKind];
  return (
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <defs>
        <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: "var(--art-bg-1)" }} />
          <stop offset="1" style={{ stopColor: "var(--art-bg-2)" }} />
        </linearGradient>
        <filter id={`sh-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        {plate && (
          <radialGradient id={`well-${uid}`} cx="0.4" cy="0.35" r="0.75">
            <stop offset="0" stopColor={plate.well1} />
            <stop offset="1" stopColor={plate.well2} />
          </radialGradient>
        )}
        <radialGradient id={`brass-${uid}`} cx="0.35" cy="0.3" r="0.85">
          <stop offset="0" stopColor="#EBCB82" />
          <stop offset="0.55" stopColor="#C99A44" />
          <stop offset="1" stopColor="#9C7228" />
        </radialGradient>
        <radialGradient id={`jm-${uid}`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#9A4A22" stopOpacity="0.9" />
          <stop offset="1" stopColor="#3A160A" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`glow-${uid}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFB347" stopOpacity="0.95" />
          <stop offset="0.45" stopColor="#E0601A" stopOpacity="0.6" />
          <stop offset="1" stopColor="#2A120A" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="500" fill={`url(#bg-${uid})`} />
      {/* khadi cloth runner */}
      <g transform="rotate(-12 60 430)" opacity="0.6">
        <rect x="-40" y="392" width="230" height="150" style={{ fill: "var(--art-cloth)" }} />
        {Array.from({ length: 9 }, (_, i) => (
          <line key={i} x1="-40" x2="190" y1={400 + i * 16} y2={400 + i * 16} style={{ stroke: "var(--art-cloth-line)" }} strokeWidth="1.5" />
        ))}
      </g>
      {plate && (
        <>
          <ellipse cx="214" cy="272" rx="160" ry="154" fill="#1A0F06" opacity="0.3" filter={`url(#sh-${uid})`} />
          <circle cx="200" cy="250" r="158" fill={plate.rim} />
          <circle cx="200" cy="250" r="158" fill="none" stroke={plate.edge} strokeOpacity="0.6" strokeWidth="2" />
          <circle cx="200" cy="250" r="126" fill={`url(#well-${uid})`} />
        </>
      )}
      <Food preset={preset} uid={uid} />
      <ellipse cx="120" cy="110" rx="190" ry="120" fill="#FFFFFF" opacity="0.07" />
    </svg>
  );
}

interface DishArtProps {
  image: DishImage;
  className?: string;
  /** Text alternative. Omit when the art sits next to the dish name (decorative). */
  alt?: string;
}

export function DishArt({ image, className = "", alt }: DishArtProps) {
  const [broken, setBroken] = useState<string | null>(null);
  const src = image.kind === "preset" ? null : image.src;
  const showImg = src && broken !== src;
  return (
    <div className={`relative h-full w-full overflow-hidden bg-paper-2 ${className}`} role={alt ? "img" : undefined} aria-label={alt}>
      {showImg ? (
        <img src={src} alt="" className="h-full w-full object-cover" loading="lazy" decoding="async" onError={() => setBroken(src)} />
      ) : (
        <PresetSvg preset={image.kind === "preset" ? image.preset : "thali"} className="block h-full w-full" />
      )}
    </div>
  );
}

export function ambientFor(image: DishImage): Ambient | null {
  return image.kind === "preset" ? PRESET_AMBIENT[image.preset] : null;
}
