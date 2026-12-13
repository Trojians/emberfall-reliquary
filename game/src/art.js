// Procedural SVG illustration: card art windows, creatures, hero, icons.
// Every motif is drawn from primitives with a per-card hue, so the whole
// game ships zero image files yet every card has its own painting.

let uid = 0;
const gid = () => `g${++uid}`;

function sky(hue, w = 200, h = 130) {
  const a = gid(), b = gid();
  return `<defs>
    <linearGradient id="${a}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="hsl(${hue} 55% 26%)"/><stop offset="0.55" stop-color="hsl(${hue} 60% 15%)"/>
      <stop offset="1" stop-color="hsl(${hue} 65% 8%)"/></linearGradient>
    <radialGradient id="${b}" cx="0.5" cy="0.42" r="0.55">
      <stop offset="0" stop-color="hsl(${hue} 95% 72%)" stop-opacity="0.95"/>
      <stop offset="0.45" stop-color="hsl(${hue} 90% 55%)" stop-opacity="0.45"/>
      <stop offset="1" stop-color="hsl(${hue} 90% 50%)" stop-opacity="0"/></radialGradient></defs>
    <rect width="${w}" height="${h}" fill="url(#${a})"/><rect width="${w}" height="${h}" fill="url(#${b})"/>`;
}
const stars = (n = 14, seed = 7) => {
  let s = '', x = seed;
  for (let i = 0; i < n; i++) { x = (x * 37 + 11) % 197; const y = (x * 13) % 70;
    s += `<circle cx="${x + 2}" cy="${y + 4}" r="${(i % 3) * 0.5 + 0.8}" fill="#ffe9c4" opacity="${0.35 + (i % 4) * 0.15}"/>`; }
  return s;
};
const ground = (hue) => `<path d="M0 108 Q50 96 100 104 T200 100 V130 H0 Z" fill="hsl(${hue} 40% 7%)"/>
  <path d="M0 108 Q50 96 100 104 T200 100" fill="none" stroke="hsl(${hue} 80% 55%)" stroke-width="1.4" opacity="0.5"/>`;
const flame = (cx, cy, s, hue = 28) => `<g transform="translate(${cx} ${cy}) scale(${s})">
  <path d="M0 -34 C14 -14 18 2 10 16 C4 26 -4 26 -10 16 C-18 2 -13 -15 0 -34Z" fill="hsl(${hue} 95% 55%)"/>
  <path d="M0 -18 C8 -6 9 4 5 12 C2 17 -3 17 -5 12 C-9 4 -7 -7 0 -18Z" fill="hsl(45 100% 72%)"/>
  <ellipse cx="0" cy="12" rx="3.4" ry="5" fill="#fff3d6"/></g>`;
const sword = (x, y, rot, hue) => `<g transform="translate(${x} ${y}) rotate(${rot})">
  <path d="M0 -46 L5 -30 V18 H-5 V-30 Z" fill="hsl(${hue} 30% 82%)"/>
  <path d="M0 -46 L5 -30 V18 H0 Z" fill="hsl(${hue} 25% 62%)"/>
  <rect x="-13" y="18" width="26" height="5" rx="2" fill="hsl(42 70% 45%)"/>
  <rect x="-3" y="23" width="6" height="14" rx="2" fill="hsl(24 45% 26%)"/>
  <circle cx="0" cy="41" r="4.5" fill="hsl(42 80% 55%)"/></g>`;
const shieldShape = (x, y, s, hue) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M0 -38 L30 -28 V6 C30 26 16 38 0 46 C-16 38 -30 26 -30 6 V-28 Z" fill="hsl(${hue} 45% 30%)" stroke="hsl(${hue} 80% 65%)" stroke-width="3"/>
  <path d="M0 -38 L30 -28 V6 C30 26 16 38 0 46 Z" fill="hsl(${hue} 45% 20%)" opacity="0.55"/>
  <path d="M0 -24 L17 -17 V4 C17 17 9 25 0 30 C-9 25 -17 17 -17 4 V-17 Z" fill="none" stroke="hsl(45 85% 62%)" stroke-width="2.4"/></g>`;

const MOTIFS = {
  spark: (h) => `${flame(100, 66, 1.25, h)}<circle cx="100" cy="66" r="34" fill="none" stroke="hsl(${h} 90% 65%)" stroke-width="1.6" stroke-dasharray="3 6" opacity="0.8"/>`,
  shield: (h) => `${shieldShape(100, 62, 1.05, h)}${flame(100, 60, 0.55, 30)}`,
  dart: (h) => `<g transform="translate(100 64) rotate(38)"><path d="M0 -48 L7 6 L0 0 L-7 6 Z" fill="hsl(${h} 85% 62%)"/><rect x="-2.4" y="4" width="4.8" height="30" fill="hsl(30 40% 30%)"/><path d="M-2 34 L-16 48 L-2 44 Z M2 34 L16 48 L2 44 Z" fill="hsl(${h} 70% 45%)"/></g><path d="M52 22 L84 46 M40 40 L70 60" stroke="hsl(${h} 90% 70%)" stroke-width="2.4" stroke-linecap="round" opacity="0.7"/>`,
  twin: (h) => `${flame(72, 70, 1.0, h)}${flame(128, 70, 1.0, h + 14)}`,
  wall: (h) => `<g>${[0,1,2,3].map(r => [0,1,2,3,4].map(c => `<rect x="${34 + c * 27 + (r % 2) * 13}" y="${44 + r * 16}" width="25" height="14" rx="2" fill="hsl(${h} 32% ${26 + ((r + c) % 3) * 6}%)" stroke="hsl(${h} 40% 12%)"/>`).join('')).join('')}</g>${flame(100, 34, 0.5, 30)}`,
  step: (h) => `<path d="M30 104 h38 v-16 h38 v-16 h38 v-16 h30" fill="none" stroke="hsl(${h} 70% 60%)" stroke-width="7" stroke-linejoin="round"/>${flame(162, 40, 0.7, 30)}<circle cx="49" cy="92" r="4" fill="#ffe9c4"/><circle cx="87" cy="76" r="4" fill="#ffe9c4" opacity="0.75"/><circle cx="125" cy="60" r="4" fill="#ffe9c4" opacity="0.5"/>`,
  kindle: (h) => `<path d="M58 96 L142 84 M62 84 L138 98" stroke="hsl(26 45% 28%)" stroke-width="9" stroke-linecap="round"/>${flame(100, 70, 1.05, h)}`,
  mark: (h) => `<circle cx="100" cy="64" r="36" fill="none" stroke="hsl(${h} 90% 60%)" stroke-width="4"/><circle cx="100" cy="64" r="20" fill="none" stroke="hsl(${h} 90% 60%)" stroke-width="3" opacity="0.7"/>${flame(100, 66, 0.8, h)}<path d="M100 14 v18 M100 96 v18 M50 64 h18 M132 64 h18" stroke="hsl(${h} 90% 65%)" stroke-width="4" stroke-linecap="round"/>`,
  bellows: (h) => `<g transform="translate(100 66)"><path d="M-44 -6 L30 -26 V26 L-44 8 Z" fill="hsl(28 42% 34%)"/><path d="M-44 -6 L30 -26 V26 L-44 8 Z" fill="none" stroke="hsl(42 70% 50%)" stroke-width="3"/><path d="M30 -12 h26 M30 0 h30 M30 12 h26" stroke="hsl(${h} 80% 65%)" stroke-width="4" stroke-linecap="round"/><rect x="-58" y="-3" width="16" height="7" rx="3" fill="hsl(24 40% 24%)"/></g>`,
  ration: (h) => `<g transform="translate(100 68)"><rect x="-34" y="-16" width="68" height="40" rx="9" fill="hsl(32 45% 36%)"/><rect x="-34" y="-16" width="68" height="14" rx="7" fill="hsl(38 55% 48%)"/><path d="M-20 -2 q20 -12 40 0" fill="none" stroke="#ffe9c4" stroke-width="3" stroke-linecap="round"/></g>${flame(150, 40, 0.45, 30)}`,
  arc: (h) => `<path d="M28 100 A86 86 0 0 1 172 100" fill="none" stroke="hsl(${h} 95% 58%)" stroke-width="9" stroke-linecap="round"/><path d="M46 100 A68 68 0 0 1 154 100" fill="none" stroke="hsl(45 100% 70%)" stroke-width="4" stroke-linecap="round"/>${flame(100, 92, 0.9, h)}`,
  dagger: (h) => `${sword(100, 62, 24, h)}<path d="M58 30 q14 8 12 22 M142 26 q-12 10 -8 24" fill="none" stroke="hsl(${h} 85% 70%)" stroke-width="2.6" stroke-linecap="round"/>`,
  heart: (h) => `<path d="M100 102 C60 74 52 48 66 34 C78 22 96 28 100 42 C104 28 122 22 134 34 C148 48 140 74 100 102Z" fill="hsl(${h} 75% 42%)"/>${flame(100, 58, 0.75, 26)}`,
  armor: (h) => `<g transform="translate(100 64)"><path d="M-34 -34 L-12 -44 H12 L34 -34 L42 6 L26 14 V40 H-26 V14 L-42 6 Z" fill="hsl(${h} 40% 34%)" stroke="hsl(${h} 75% 65%)" stroke-width="3"/><path d="M-26 -12 H26 M-26 6 H26 M-26 24 H26" stroke="hsl(${h} 60% 55%)" stroke-width="3"/></g>${flame(100, 60, 0.5, 30)}`,
  veil: (h) => `<path d="M34 104 C30 60 58 26 100 24 C142 26 170 60 166 104 C146 88 128 96 112 84 C96 96 78 86 62 96 C50 102 40 108 34 104Z" fill="hsl(${h} 45% 40%)" opacity="0.88"/><circle cx="82" cy="58" r="4" fill="#ffe9c4"/><circle cx="118" cy="58" r="4" fill="#ffe9c4"/>`,
  rain: (h) => [52, 82, 112, 142].map((x, i) => `<g transform="translate(${x} ${34 + (i % 2) * 16}) rotate(18)"><path d="M0 -16 C7 -4 8 4 4 10 C1 14 -3 14 -5 9 C-8 3 -6 -6 0 -16Z" fill="hsl(${h} 95% 58%)"/></g><path d="M${x - 16} ${8 + (i % 2) * 16} L${x - 4} ${24 + (i % 2) * 16}" stroke="hsl(${h} 90% 70%)" stroke-width="2.4" stroke-linecap="round" opacity="0.75"/>`).join(''),
  oil: (h) => `<g transform="translate(100 66)"><path d="M-12 -42 h24 l4 14 c14 6 20 16 20 30 c0 22 -16 34 -36 34 c-20 0 -36 -12 -36 -34 c0 -14 6 -24 20 -30 Z" fill="hsl(${h} 65% 34%)" stroke="hsl(${h} 85% 62%)" stroke-width="3"/></g>${flame(100, 70, 0.8, 30)}`,
  blade: (h) => `${sword(88, 62, -18, h)}<path d="M126 26 q22 30 8 62" fill="none" stroke="hsl(${h} 90% 72%)" stroke-width="4" stroke-linecap="round"/>`,
  wind: (h) => `<path d="M28 52 h74 a16 16 0 1 0 -16 -16 M20 76 h96 a16 16 0 1 1 -16 16 M36 98 h52" fill="none" stroke="hsl(${h} 75% 66%)" stroke-width="6" stroke-linecap="round"/>`,
  bell: (h) => `<g transform="translate(100 62)"><path d="M0 -44 c22 0 30 18 30 38 l6 16 H-36 l6 -16 c0 -20 8 -38 30 -38Z" fill="hsl(${h} 80% 52%)"/><circle cx="0" cy="22" r="8" fill="hsl(${h} 85% 38%)"/><rect x="-4" y="-54" width="8" height="12" rx="3" fill="hsl(${h} 70% 42%)"/></g>${[36, 164].map(x => `<path d="M${x} 30 q${x < 100 ? -12 : 12} 32 0 64" fill="none" stroke="hsl(${h} 95% 70%)" stroke-width="3.4" stroke-linecap="round"/>`).join('')}`,
  phoenix: (h) => `<path d="M100 96 C84 78 86 56 100 40 C114 56 116 78 100 96Z" fill="hsl(${h} 90% 55%)"/><path d="M96 66 C64 66 40 46 34 18 C58 26 82 40 94 58Z M104 66 C136 66 160 46 166 18 C142 26 118 40 106 58Z" fill="hsl(${h + 16} 90% 50%)"/><circle cx="100" cy="36" r="9" fill="hsl(45 100% 68%)"/><path d="M108 34 l14 3 l-13 6Z" fill="hsl(38 90% 50%)"/><path d="M92 96 q-6 16 -16 22 M100 98 v20 M108 96 q6 16 16 22" stroke="hsl(${h} 90% 58%)" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  key: (h) => `<g transform="translate(100 64) rotate(-32)"><circle cx="-30" cy="0" r="20" fill="none" stroke="hsl(${h} 85% 58%)" stroke-width="9"/><rect x="-12" y="-4.5" width="62" height="9" rx="4" fill="hsl(${h} 85% 58%)"/><rect x="34" y="4" width="8" height="18" fill="hsl(${h} 85% 58%)"/><rect x="48" y="4" width="8" height="13" fill="hsl(${h} 85% 58%)"/></g>${flame(148, 34, 0.5, 30)}`,
  star: (h) => `<path d="M100 16 L112 52 L150 52 L120 74 L131 110 L100 88 L69 110 L80 74 L50 52 L88 52Z" fill="hsl(48 95% 62%)" stroke="hsl(40 90% 45%)" stroke-width="2.4"/><path d="M40 20 L74 48 M160 14 L128 46" stroke="hsl(${h} 85% 75%)" stroke-width="3" stroke-linecap="round"/>`,
  crown: (h) => `<path d="M52 92 L42 42 L76 66 L100 30 L124 66 L158 42 L148 92Z" fill="hsl(${h} 85% 54%)" stroke="hsl(${h} 80% 38%)" stroke-width="3" stroke-linejoin="round"/><rect x="50" y="92" width="100" height="11" rx="4" fill="hsl(${h} 80% 44%)"/><circle cx="100" cy="76" r="7" fill="hsl(350 80% 55%)"/><circle cx="70" cy="82" r="5" fill="hsl(190 80% 60%)"/><circle cx="130" cy="82" r="5" fill="hsl(140 70% 55%)"/>`,
  ash: () => `<ellipse cx="100" cy="96" rx="52" ry="16" fill="hsl(0 0% 34%)"/><ellipse cx="100" cy="88" rx="36" ry="13" fill="hsl(0 0% 46%)"/><path d="M78 78 q6 -18 -4 -30 M104 76 q8 -20 -2 -34 M126 80 q5 -14 -3 -26" fill="none" stroke="hsl(0 0% 62%)" stroke-width="4" stroke-linecap="round" opacity="0.8"/>`,
};

export function cardArt(card) {
  const motif = MOTIFS[card.art] || MOTIFS.spark;
  return `<svg viewBox="0 0 200 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sky(card.hue)}${stars(12, card.hue + 3)}${motif(card.hue)}${ground(card.hue)}</svg>`;
}

// ---------- creatures (drawn on a 220x220 stage, feet at y=196) ----------
const eyes = (x1, x2, y, c = '#ffd98a', r = 4.6) =>
  `<circle cx="${x1}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${c}"/>
   <circle cx="${x1}" cy="${y}" r="${r * 1.9}" fill="${c}" opacity="0.22"/><circle cx="${x2}" cy="${y}" r="${r * 1.9}" fill="${c}" opacity="0.22"/>`;

const CREATURES = {
  imp: (h) => `<path d="M110 52 C78 52 62 82 66 118 C69 152 86 178 110 178 C134 178 151 152 154 118 C158 82 142 52 110 52Z" fill="hsl(${h} 42% 26%)"/>
    <path d="M74 62 C56 44 46 30 48 14 C64 24 76 38 82 54Z M146 62 C164 44 174 30 172 14 C156 24 144 38 138 54Z" fill="hsl(${h} 50% 36%)"/>
    <path d="M66 128 C44 134 32 150 34 168 L52 162 C52 148 58 138 68 134Z M154 128 C176 134 188 150 186 168 L168 162 C168 148 162 138 152 134Z" fill="hsl(${h} 42% 22%)"/>
    ${eyes(92, 128, 96)}<path d="M88 128 q22 14 44 0 l-6 12 h-32Z" fill="hsl(${h} 45% 14%)"/>
    <path d="M96 130 l4 10 l5 -10 M116 130 l4 10 l5 -10" fill="#f4ead2"/>
    <path d="M84 178 l-6 16 h20 l2 -14 M136 178 l6 16 h-20 l-2 -14" fill="hsl(${h} 42% 20%)"/>${flame(110, 40, 0.55, 30)}`,
  hound: (h) => `<ellipse cx="112" cy="138" rx="62" ry="40" fill="hsl(${h} 48% 26%)"/>
    <circle cx="168" cy="104" r="32" fill="hsl(${h} 50% 30%)"/>
    <path d="M188 112 l34 10 l-30 14 c-10 -6 -12 -16 -4 -24Z" fill="hsl(${h} 45% 22%)"/>
    <path d="M150 80 l-8 -30 l26 18Z M176 76 l6 -30 l18 24Z" fill="hsl(${h} 50% 20%)"/>
    ${eyes(160, 182, 100, '#ffb35c', 4)}<path d="M196 128 l5 10 l6 -9 M208 126 l4 9 l6 -8" fill="#f4ead2"/>
    <path d="M58 122 C34 108 24 84 34 62 C48 82 58 98 70 108Z" fill="hsl(${h} 55% 34%)"/>${flame(32, 54, 0.7, h)}
    <path d="M76 168 v28 h14 v-26 M140 168 v28 h14 v-26" fill="hsl(${h} 45% 20%)"/>
    <path d="M84 108 q14 -12 28 0 M104 96 q12 -10 24 0" stroke="hsl(${h} 90% 58%)" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  acolyte: (h) => `<path d="M110 30 C82 30 68 58 70 92 L58 196 h104 L150 92 C152 58 138 30 110 30Z" fill="hsl(${h} 38% 24%)"/>
    <path d="M110 30 C82 30 68 58 70 92 L66 140 L110 120 L154 140 L150 92 C152 58 138 30 110 30Z" fill="hsl(${h} 42% 30%)"/>
    <ellipse cx="110" cy="76" rx="27" ry="31" fill="hsl(${h} 30% 10%)"/>${eyes(99, 121, 74, '#9fe8ff', 3.8)}
    <path d="M70 120 C46 128 34 146 36 166 L56 160 C56 146 62 134 72 130Z" fill="hsl(${h} 38% 20%)"/>
    <path d="M150 120 C168 112 178 98 178 82" stroke="hsl(${h} 38% 20%)" stroke-width="17" fill="none" stroke-linecap="round"/>
    <g transform="translate(180 66)"><rect x="-11" y="-16" width="22" height="30" rx="4" fill="hsl(42 60% 30%)"/>${flame(0, 0, 0.42, 32)}</g>
    <path d="M84 196 l8 -52 M136 196 l-8 -52" stroke="hsl(${h} 60% 48%)" stroke-width="3" opacity="0.7"/>`,
  golem: (h) => `<path d="M62 84 L84 44 h52 l22 40 l8 66 l-18 46 H72 L54 150Z" fill="hsl(${h} 34% 30%)"/>
    <path d="M84 44 h52 l10 20 H74Z" fill="hsl(${h} 38% 38%)"/>
    <path d="M54 96 C30 104 20 130 26 156 L48 148 C46 128 50 112 60 104Z M166 96 C190 104 200 130 194 156 L172 148 C174 128 170 112 160 104Z" fill="hsl(${h} 32% 24%)"/>
    <rect x="82" y="66" width="56" height="34" rx="8" fill="hsl(${h} 30% 16%)"/>${eyes(97, 123, 82, '#ff9a3c', 5)}
    <path d="M78 128 h64 M84 150 h52" stroke="hsl(${h} 85% 52%)" stroke-width="5" stroke-linecap="round"/>
    <circle cx="110" cy="139" r="9" fill="hsl(${h} 95% 58%)"/><circle cx="110" cy="139" r="16" fill="hsl(${h} 95% 58%)" opacity="0.25"/>
    <path d="M76 196 l4 -22 h18 l2 22 M122 196 l2 -22 h18 l4 22" fill="hsl(${h} 32% 22%)"/>`,
  moth: (h) => `<path d="M104 92 C60 40 22 36 14 66 C8 92 44 118 100 116Z M116 92 C160 40 198 36 206 66 C212 92 176 118 120 116Z" fill="hsl(${h} 45% 34%)" opacity="0.92"/>
    <path d="M100 118 C66 118 44 134 46 154 C60 168 88 160 102 140Z M120 118 C154 118 176 134 174 154 C160 168 132 160 118 140Z" fill="hsl(${h} 42% 26%)"/>
    <circle cx="56" cy="78" r="11" fill="hsl(${h} 70% 58%)" opacity="0.8"/><circle cx="164" cy="78" r="11" fill="hsl(${h} 70% 58%)" opacity="0.8"/>
    <ellipse cx="110" cy="122" rx="17" ry="46" fill="hsl(${h} 40% 20%)"/><circle cx="110" cy="72" r="16" fill="hsl(${h} 42% 26%)"/>
    ${eyes(103, 117, 70, '#e6ccff', 3.6)}
    <path d="M100 60 C86 40 72 32 58 34 M120 60 C134 40 148 32 162 34" stroke="hsl(${h} 60% 55%)" stroke-width="3.4" fill="none" stroke-linecap="round"/>`,
  wraith: (h) => `<path d="M110 26 C78 26 62 56 64 96 L56 178 L78 160 L94 182 L110 162 L126 182 L142 160 L164 178 L156 96 C158 56 142 26 110 26Z" fill="hsl(${h} 42% 30%)" opacity="0.94"/>
    <ellipse cx="110" cy="74" rx="26" ry="30" fill="hsl(${h} 35% 12%)"/>${eyes(99, 121, 72, '#7df0d4', 4)}
    <ellipse cx="110" cy="96" rx="7" ry="11" fill="hsl(${h} 35% 8%)"/>
    <path d="M64 116 C42 122 30 140 32 160 L52 152 C52 138 58 126 66 122Z" fill="hsl(${h} 42% 24%)"/>
    <g transform="translate(178 118)"><rect x="-13" y="-20" width="26" height="38" rx="5" fill="hsl(42 55% 28%)"/>${flame(0, 0, 0.52, 34)}<path d="M-13 -20 q13 -14 26 0" fill="none" stroke="hsl(42 55% 28%)" stroke-width="4"/></g>
    <path d="M152 110 C166 108 174 104 178 98" stroke="hsl(${h} 42% 24%)" stroke-width="15" fill="none" stroke-linecap="round"/>`,
  tyrant: (h) => `<path d="M58 96 L78 40 h64 l20 56 l10 58 l-22 42 H70 L48 154Z" fill="hsl(${h} 40% 28%)"/>
    <path d="M78 40 h64 l8 22 H70Z" fill="hsl(${h} 45% 36%)"/>
    <path d="M70 44 C48 30 38 14 40 2 C56 12 68 26 74 38Z M150 44 C172 30 182 14 180 2 C164 12 152 26 146 38Z" fill="hsl(42 65% 42%)"/>
    <rect x="80" y="66" width="60" height="38" rx="9" fill="hsl(${h} 35% 13%)"/>${eyes(97, 123, 84, '#ff7a3c', 5.4)}
    <path d="M48 112 C20 122 10 150 18 178 L44 166 C42 144 46 126 56 118Z M172 112 C200 122 210 150 202 178 L176 166 C178 144 174 126 164 118Z" fill="hsl(${h} 38% 22%)"/>
    <path d="M72 138 h76 M80 162 h60" stroke="hsl(${h} 90% 54%)" stroke-width="6" stroke-linecap="round"/>
    ${flame(110, 150, 0.85, h)}<path d="M74 196 l4 -20 h20 l2 20 M122 196 l2 -20 h20 l4 20" fill="hsl(${h} 36% 20%)"/>`,
  widow: (h) => `<ellipse cx="110" cy="150" rx="46" ry="40" fill="hsl(${h} 40% 22%)"/>
    <circle cx="110" cy="102" r="27" fill="hsl(${h} 42% 28%)"/>
    <path d="M88 88 C70 66 72 44 88 34 C96 52 96 70 94 84Z M132 88 C150 66 148 44 132 34 C124 52 124 70 126 84Z" fill="hsl(${h} 45% 34%)"/>
    ${eyes(98, 122, 100, '#ff9ad5', 4.4)}<circle cx="110" cy="92" r="3.4" fill="#ff9ad5"/><circle cx="88" cy="108" r="3" fill="#ff9ad5"/><circle cx="132" cy="108" r="3" fill="#ff9ad5"/>
    <path d="M96 122 l5 12 l6 -11 M114 122 l5 12 l6 -11" fill="#f4ead2"/>
    ${[0, 1, 2].map(i => `<path d="M${72 - i * 4} ${132 + i * 16} C${40 - i * 6} ${126 + i * 18} ${26 - i * 4} ${150 + i * 16} ${30 - i * 2} 192" stroke="hsl(${h} 40% 18%)" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M${148 + i * 4} ${132 + i * 16} C${180 + i * 6} ${126 + i * 18} ${194 + i * 4} ${150 + i * 16} ${190 + i * 2} 192" stroke="hsl(${h} 40% 18%)" stroke-width="9" fill="none" stroke-linecap="round"/>`).join('')}
    <path d="M92 148 q18 -12 36 0 q-6 16 -18 16 q-12 0 -18 -16Z" fill="hsl(${h} 75% 48%)"/>`,
  keeper: (h) => `<path d="M110 8 C74 8 56 42 60 86 L46 196 h128 L160 86 C164 42 146 8 110 8Z" fill="hsl(230 32% 18%)"/>
    <path d="M110 8 C74 8 56 42 60 86 L54 140 L110 116 L166 140 L160 86 C164 42 146 8 110 8Z" fill="hsl(230 36% 24%)"/>
    <ellipse cx="110" cy="66" rx="30" ry="36" fill="hsl(230 30% 7%)"/>${eyes(97, 123, 62, '#ffcf6e', 5)}
    <path d="M110 78 v22" stroke="hsl(${h} 90% 58%)" stroke-width="4" stroke-linecap="round"/>
    <g transform="translate(110 138)"><rect x="-20" y="-28" width="40" height="56" rx="7" fill="hsl(42 60% 30%)"/>${flame(0, 2, 0.95, 34)}<path d="M-20 -28 q20 -20 40 0" fill="none" stroke="hsl(42 60% 30%)" stroke-width="5"/></g>
    <path d="M58 118 C34 128 22 150 26 174 L50 164 C50 146 56 132 64 126Z M162 118 C186 128 198 150 194 174 L170 164 C170 146 164 132 156 126Z" fill="hsl(230 32% 15%)"/>
    <path d="M70 196 l10 -58 M150 196 l-10 -58" stroke="hsl(${h} 85% 54%)" stroke-width="3.4" opacity="0.8"/>`,
};

export function creatureArt(enemy) {
  const fn = CREATURES[enemy.art] || CREATURES.imp;
  return `<svg viewBox="0 0 220 210" aria-hidden="true">
    <ellipse cx="110" cy="198" rx="66" ry="10" fill="#000" opacity="0.42"/>
    <circle cx="110" cy="104" r="92" fill="hsl(${enemy.hue} 80% 55%)" opacity="0.10"/>
    ${fn(enemy.hue)}</svg>`;
}

export function heroArt() {
  return `<svg viewBox="0 0 220 210" aria-hidden="true">
    <ellipse cx="110" cy="198" rx="58" ry="9" fill="#000" opacity="0.42"/>
    <circle cx="110" cy="102" r="90" fill="hsl(36 90% 55%)" opacity="0.12"/>
    <path d="M110 34 C86 34 74 56 76 84 L64 196 h92 L144 84 C146 56 134 34 110 34Z" fill="hsl(222 42% 26%)"/>
    <path d="M110 34 C86 34 74 56 76 84 L72 126 L110 108 L148 126 L144 84 C146 56 134 34 110 34Z" fill="hsl(222 46% 33%)"/>
    <ellipse cx="110" cy="72" rx="22" ry="26" fill="hsl(28 55% 72%)"/>
    <path d="M88 66 C88 44 132 44 132 66 C122 54 98 54 88 66Z" fill="hsl(24 45% 22%)"/>
    ${eyes(101, 119, 72, '#3a2415', 3)}
    <path d="M102 88 q8 5 16 0" stroke="#8a5a3a" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M76 118 C54 126 44 144 46 164 L66 156 C66 142 70 130 78 124Z" fill="hsl(222 42% 22%)"/>
    <path d="M144 112 C160 104 168 90 168 74" stroke="hsl(222 42% 22%)" stroke-width="16" fill="none" stroke-linecap="round"/>
    <g transform="translate(170 56)"><rect x="-13" y="-20" width="26" height="38" rx="5" fill="hsl(42 65% 34%)"/>${flame(0, 0, 0.55, 32)}<path d="M-13 -20 q13 -15 26 0" fill="none" stroke="hsl(42 65% 34%)" stroke-width="4"/></g>
    <path d="M88 196 l6 -56 M132 196 l-6 -56" stroke="hsl(42 80% 55%)" stroke-width="3" opacity="0.85"/>
    <rect x="92" y="126" width="36" height="9" rx="4" fill="hsl(28 50% 30%)"/><circle cx="110" cy="130" r="5" fill="hsl(45 90% 58%)"/>
  </svg>`;
}

export function lighthouseArt() {
  return `<svg viewBox="0 0 520 420" aria-hidden="true">
    <defs><linearGradient id="lh-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#131a38"/><stop offset="0.6" stop-color="#1d2347"/><stop offset="1" stop-color="#2b1e3e"/></linearGradient>
    <radialGradient id="lh-glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#ffd98a" stop-opacity="0.95"/><stop offset="0.4" stop-color="#ff9a3c" stop-opacity="0.4"/>
      <stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient></defs>
    <rect width="520" height="420" fill="url(#lh-sky)"/>
    ${stars(40, 13).replaceAll('cx="', 'data-x="').replace(/data-x="(\d+)"/g, (m, n) => `cx="${(+n * 2.6) % 510}"`)}
    <circle cx="432" cy="66" r="30" fill="#f4ead2"/><circle cx="420" cy="58" r="27" fill="#1a2044"/>
    <path d="M260 108 L36 176 L60 226 L260 140Z" fill="#ffd98a" opacity="0.30"/>
    <path d="M260 108 L484 160 L462 214 L260 140Z" fill="#ffd98a" opacity="0.24"/>
    <path d="M196 420 L226 150 h68 l30 270Z" fill="#232a52"/>
    <path d="M214 300 h92 l6 52 h-104Z M224 210 h72 l5 44 h-82Z" fill="#39406e"/>
    <path d="M226 150 h68 l4 34 h-76Z" fill="#4a5288"/>
    <rect x="222" y="96" width="76" height="56" rx="8" fill="#2c335c"/>
    <circle cx="260" cy="124" r="62" fill="url(#lh-glow)"/>
    <g transform="translate(260 126)"><rect x="-17" y="-26" width="34" height="50" rx="6" fill="#8a5a20"/>${flame(0, 2, 0.85, 32)}</g>
    <path d="M212 96 L260 58 L308 96Z" fill="#171d3d"/>
    ${[196, 252, 308].map(y => `<rect x="252" y="${y}" width="16" height="22" rx="7" fill="#ffd98a" opacity="0.92"/>`).join('')}
    <path d="M0 420 L90 356 L190 392 L300 348 L420 390 L520 352 V420Z" fill="#10142e"/>
    <path d="M0 420 L90 356 L190 392 L300 348 L420 390 L520 352" fill="none" stroke="#ff9a3c" stroke-width="2" opacity="0.45"/>
    ${[70, 150, 380, 452].map((x, i) => flame(x, 392 - (i % 2) * 14, 0.4, 30)).join('')}
  </svg>`;
}

const ICONS = {
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5 L13 13 L8.5 15.5 L11 11Z" fill="currentColor"/>',
  flame: '<path d="M12 3 C16 8 18 12 15.5 16.5 C14 19.5 10 19.5 8.5 16.5 C6 12 8 8 12 3Z" fill="currentColor"/>',
  lung: '<path d="M11 4 v7 M13 4 v7 M11 11 C7 11 4 14 4 18 a3 3 0 0 0 6 1 l1 -4 M13 11 c4 0 7 3 7 7 a3 3 0 0 1 -6 1 l-1 -4"/>',
  coal: '<path d="M6 17 L4 10 L9 5 L16 6 L20 12 L16 18 L9 19Z" fill="currentColor" opacity="0.9"/>',
  censer: '<path d="M12 3 v4 M7 9 h10 l-1.5 8 a4 4 0 0 1 -7 0Z M9 21 h6"/>',
  crown: '<path d="M4 17 L3 8 L8.5 12 L12 5 L15.5 12 L21 8 L20 17Z" fill="currentColor"/>',
  amber: '<path d="M12 3 L19 9 L15 20 H9 L5 9Z" fill="currentColor" opacity="0.9"/>',
  bell: '<path d="M12 4 c4 0 6 3 6 7 l1.5 4 h-15 L6 11 c0-4 2-7 6-7Z M10 19 a2.2 2.2 0 0 0 4 0"/>',
  flask: '<path d="M10 3 h4 M11 3 v5 l-4.5 8 a3 3 0 0 0 2.6 4.5 h5.8 A3 3 0 0 0 17.5 16 L13 8 V3"/><path d="M8 15 h8" stroke-width="2.4"/>',
  sword: '<path d="M5 19 L15 9 M14 4 l6 6 l-3 1 l-4 -4Z M5 15 l4 4"/>',
  shield: '<path d="M12 3 L19 5.5 V11 c0 5 -3 8 -7 10 c-4 -2 -7 -5 -7 -10 V5.5Z"/>',
  heart: '<path d="M12 20 C5 15 3.5 10.5 6 7.5 C8 5.2 11.4 6 12 8.4 C12.6 6 16 5.2 18 7.5 C20.5 10.5 19 15 12 20Z" fill="currentColor"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5 v9 M9.5 9.5 q2.5 -1.6 5 0 q-2.5 1.8 -5 3.4 q2.5 1.6 5 0"/>',
  deck: '<rect x="6" y="4" width="12" height="16" rx="2"/><path d="M9 8 h6 M9 12 h6"/>',
  rest: '<path d="M4 18 h16 M6 18 v-5 a6 6 0 0 1 12 0 v5 M12 5 V3"/>',
  shop: '<path d="M4 9 l1.5 -5 h13 L20 9 a3.4 3.4 0 0 1 -6.8 0 a3.4 3.4 0 0 1 -6.4 0 A3.4 3.4 0 0 1 4 9Z M5.5 13.5 V20 h13 v-6.5"/>',
  event: '<path d="M9.5 9.5 a2.8 2.8 0 1 1 4 2.6 c-.9.4 -1.5 1 -1.5 2.4"/><circle cx="12" cy="18.4" r="1.3" fill="currentColor"/>',
  skull: '<path d="M6 16 v-4 a6 6 0 1 1 12 0 v4 h-3 v3 h-6 v-3Z"/><circle cx="9.4" cy="12.4" r="1.5" fill="currentColor"/><circle cx="14.6" cy="12.4" r="1.5" fill="currentColor"/>',
  boss: '<path d="M5 20 V10 M12 20 V4 M19 20 V10 M3 10 l4 -3 l5 5 l5 -5 l4 3"/>',
  potion: '<path d="M10 3 h4 M11 3 v5 l-4.5 8 a3 3 0 0 0 2.6 4.5 h5.8 A3 3 0 0 0 17.5 16 L13 8 V3"/>',
  energy: '<path d="M13 2 L5 13.5 h5 L9.5 22 L18 10 h-5.5Z" fill="currentColor"/>',
  up: '<path d="M12 19 V5 M6 11 l6 -6 l6 6"/>',
  buff: '<path d="M12 20 V8 M6 13 l6 -6 l6 6 M5 4 h14"/>',
  debuff: '<path d="M12 4 v12 M6 11 l6 6 l6 -6 M5 20 h14"/>',
};
export function icon(name, size = 20) {
  return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.flame}</svg>`;
}
