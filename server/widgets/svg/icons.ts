import type { WidgetIconStyle } from "@/types/github";

import { isDarkBackground, type WidgetIconName, type WidgetPalette } from "./utils";

/** Crisp 24x24 rounded Lucide-style stroke icons. */
const ICON_PATHS: Record<WidgetIconName, string> = {
  repo: `<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/>`,
  followers: `<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>`,
  following: `<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/>`,
  gists: `<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="m10 13-2 2 2 2"/><path d="m14 13 2 2-2 2"/>`,
  push: `<circle cx="12" cy="12" r="3"/><line x1="3" y1="12" x2="9" y2="12"/><line x1="15" y1="12" x2="21" y2="12"/>`,
  pr: `<circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M13 6h3a2 2 0 0 1 2 2v7"/><line x1="6" y1="9" x2="6" y2="21"/>`,
  issue: `<circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/>`,
  release: `<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r="1"/>`,
  star: `<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>`,
  fork: `<circle cx="12" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><path d="M18 9v2c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1V9"/><path d="M12 12v3"/>`,
  streak: `<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>`,
  trophy: `<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>`,
  languages: `<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>`,
  user: `<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>`,
  sparkles: `<path d="M12 3c.6 4.4 4.6 8.4 9 9-4.4.6-8.4 4.6-9 9-.6-4.4-4.6-8.4-9-9 4.4-.6 8.4-4.6 9-9Z"/>`,
  check: `<polyline points="20 6 9 17 4 12"/>`,
  heart: `<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>`,
  branch: `<circle cx="6" cy="4" r="2.5"/><circle cx="18" cy="7" r="2.5"/><circle cx="6" cy="20" r="2.5"/><path d="M6 6.5v11"/><path d="M18 9.5a8.5 8.5 0 0 1-8.5 8.5"/>`,
};

const EMOJI_MAP: Partial<Record<WidgetIconName, string>> = {
  repo: "📒",
  followers: "🌷",
  following: "🎀",
  gists: "💌",
  push: "🚀",
  pr: "🌸",
  issue: "🍓",
  release: "🎁",
  star: "⭐",
  fork: "🌿",
  streak: "🔥",
  trophy: "🏆",
  languages: "💻",
  user: "🧸",
  sparkles: "✨",
  heart: "💖",
};

export function renderIcon(
  name: WidgetIconName,
  x: number,
  y: number,
  size: number,
  color: string,
  strokeWidth = 2.1
): string {
  const scale = size / 24;
  return `<g transform="translate(${x} ${y}) scale(${scale.toFixed(4)})" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS[name]}</g>`;
}

export function renderIconChip(options: {
  icon: WidgetIconName;
  cx: number;
  cy: number;
  tint: string;
  p: WidgetPalette;
  showIcons: boolean;
  iconStyle: WidgetIconStyle;
}): string {
  const { icon, cx, cy, tint, p, showIcons, iconStyle } = options;
  if (!showIcons) return "";

  const isDark = isDarkBackground(p.bg);

  if (iconStyle === "minimal") {
    return `
      <circle cx="${cx}" cy="${cy}" r="9" fill="${tint}" fill-opacity="0.16"/>
      <circle cx="${cx}" cy="${cy}" r="3.8" fill="${tint}"/>
    `;
  }

  if (iconStyle === "emoji") {
    const emoji = EMOJI_MAP[icon] ?? "✨";
    return `
      <circle cx="${cx}" cy="${cy}" r="18" fill="${tint}" fill-opacity="${isDark ? "0.2" : "0.12"}"/>
      <circle cx="${cx}" cy="${cy}" r="14.5" fill="${p.cardBg}" stroke="${tint}" stroke-opacity="0.35" stroke-width="1" stroke-dasharray="2.5 2"/>
      <text x="${cx}" y="${cy + 0.5}" text-anchor="middle" dominant-baseline="central" font-size="15.5">${emoji}</text>
    `;
  }

  return `
    <rect x="${cx - 17}" y="${cy - 17}" width="34" height="34" rx="12" fill="${tint}" fill-opacity="${isDark ? "0.2" : "0.12"}" stroke="${tint}" stroke-opacity="${isDark ? "0.5" : "0.4"}" stroke-width="1.2" stroke-dasharray="3 2.2"/>
    ${renderIcon(icon, cx - 8, cy - 8, 16, tint, 2.1)}
  `;
}
