/** Cute hand-drawn dainty tied ribbon bow. */
export function renderBow(
  cx: number,
  cy: number,
  scale: number,
  color: string,
  rotate = 0,
  opacity = 0.9
): string {
  return `<g transform="translate(${cx} ${cy}) rotate(${rotate}) scale(${scale})" opacity="${opacity}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <path d="M0 0 C-5 -6, -12 -4, -10 1.5 C-8.5 5, -3.5 3.5, 0 0 Z"/>
    <path d="M0 0 C5 -6, 12 -4, 10 1.5 C8.5 5, 3.5 3.5, 0 0 Z"/>
    <path d="M-1.5 1.5 C-3.5 5.5, -5.5 7.5, -7.5 9.5"/>
    <path d="M1.5 1.5 C3.5 5.5, 5.5 7.5, 7.5 9.5"/>
    <circle cx="0" cy="0" r="1.8" fill="${color}" stroke="none"/>
  </g>`;
}

/** Puffy rounded 5-point star (solid, outlined, or gingham-filled). */
export function renderPuffyStar(
  cx: number,
  cy: number,
  size: number,
  fill: string,
  rotate = 0,
  opacity = 0.9,
  stroke?: string
): string {
  const s = size / 24;
  return `<g transform="translate(${cx} ${cy}) rotate(${rotate}) scale(${s.toFixed(4)})" opacity="${opacity}">
    <path d="M0 -13 C2 -6, 4.5 -4.5, 12.5 -4 C6 0.5, 5 3, 7.8 11 C1.5 6.5, -1.5 6.5, -7.8 11 C-5 3, -6 0.5, -12.5 -4 C-4.5 -4.5, -2 -6, 0 -13 Z" fill="${fill}" ${stroke ? `stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"` : ""}/>
  </g>`;
}

/** Hand-drawn 5-petal doodle daisy flower. */
export function renderDaisy(
  cx: number,
  cy: number,
  size: number,
  petalColor: string,
  centerColor: string,
  rotate = 0,
  opacity = 0.85
): string {
  const s = size / 20;
  return `<g transform="translate(${cx} ${cy}) rotate(${rotate}) scale(${s.toFixed(4)})" opacity="${opacity}" fill="none" stroke="${petalColor}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M0 -3 C-4 -10, 4 -10, 0 -3 Z" fill="${petalColor}" fill-opacity="0.16"/>
    <path d="M3 -1 C10 -4, 10 3, 3 -1 Z" fill="${petalColor}" fill-opacity="0.16"/>
    <path d="M2 3 C6 10, -2 11, 2 3 Z" fill="${petalColor}" fill-opacity="0.16"/>
    <path d="M-2 3 C2 11, -6 10, -2 3 Z" fill="${petalColor}" fill-opacity="0.16"/>
    <path d="M-3 -1 C-10 3, -10 -4, -3 -1 Z" fill="${petalColor}" fill-opacity="0.16"/>
    <circle cx="0" cy="0" r="2.6" fill="${centerColor}" stroke="${petalColor}" stroke-width="1.2"/>
  </g>`;
}

/** Playful spiral swirl doodle. */
export function renderSwirl(
  cx: number,
  cy: number,
  scale: number,
  color: string,
  opacity = 0.72
): string {
  return `<g transform="translate(${cx} ${cy}) scale(${scale})" opacity="${opacity}" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round">
    <path d="M0 0 C2 -2, 4 0, 3 2.5 C2 5, -2.5 5, -4 1.5 C-5.5 -2.5, -2 -6.5, 2.5 -6 C6 -5.5, 7 -1.5, 6 2"/>
  </g>`;
}

/** Filled rounded mini heart ornament. */
export function renderMiniHeart(
  cx: number,
  cy: number,
  size: number,
  color: string,
  opacity = 0.85
): string {
  const s = size / 16;
  return `<g transform="translate(${(cx - size / 2).toFixed(1)} ${(cy - size / 2).toFixed(1)}) scale(${s.toFixed(4)})" opacity="${opacity}"><path d="M8 14s-5.5-3.4-5.5-7.4C2.5 4.4 4.1 3 6 3c1.1 0 1.7.6 2 1.2C8.3 3.6 8.9 3 10 3c1.9 0 3.5 1.4 3.5 3.6C13.5 10.6 8 14 8 14Z" fill="${color}"/></g>`;
}

/** Cross-stitch seam line (× × ×) for patchwork quilt cards. */
export function renderCrossStitches(
  x: number,
  y: number,
  count: number,
  step: number,
  vertical: boolean,
  color: string,
  opacity = 0.65
): string {
  return Array.from({ length: count }, (_, i) => {
    const cx = vertical ? x : x + i * step;
    const cy = vertical ? y + i * step : y;
    return `<path d="M${cx - 2.6} ${cy - 2.6}L${cx + 2.6} ${cy + 2.6}M${cx + 2.6} ${cy - 2.6}L${cx - 2.6} ${cy + 2.6}" stroke="${color}" stroke-width="1.2" stroke-linecap="round" opacity="${opacity}"/>`;
  }).join("");
}
