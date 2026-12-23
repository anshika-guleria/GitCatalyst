import type { WidgetIconStyle, WidgetSize } from "@/types/github";

import { renderIcon, renderIconChip } from "./icons";
import { renderBow, renderPuffyStar } from "./motifs";
import { renderBaseStyles, renderStationeryDefs } from "./patterns";
import {
  escapeSvgText,
  estimateTextWidth,
  formatNumber,
  getScaledDimensions,
  SVG_CONTENT_WIDTH,
  SVG_PADDING,
  truncateText,
  type WidgetIconName,
  type WidgetPalette,
} from "./utils";

export function renderPostcardShell(options: {
  viewBoxWidth: number;
  viewBoxHeight: number;
  size: WidgetSize;
  title: string;
  backdrop: string;
  content: string;
  p: WidgetPalette;
  hideBorder: boolean;
}): string {
  const { viewBoxWidth, viewBoxHeight, size, title, backdrop, content, p, hideBorder } = options;
  const { width, height } = getScaledDimensions(viewBoxWidth, viewBoxHeight, size);
  const borderColor = hideBorder ? "transparent" : p.border;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${viewBoxWidth} ${viewBoxHeight}" fill="none" role="img" aria-label="${escapeSvgText(title)}">
  ${renderBaseStyles(p)}
  ${renderStationeryDefs(viewBoxWidth, viewBoxHeight, p)}
  <g clip-path="url(#gc-frame-clip)">
    ${backdrop}
    ${content}
  </g>
  <rect x="1" y="1" width="${viewBoxWidth - 2}" height="${viewBoxHeight - 2}" rx="20" fill="none" stroke="${borderColor}" stroke-width="1.5"/>
</svg>`;
}

export function renderLabelStamp(options: {
  text: string;
  x: number;
  y: number;
  color: string;
  p: WidgetPalette;
}): string {
  const { text, x, y, color, p } = options;
  const w = Math.min(130, Math.max(66, estimateTextWidth(text, 9.8, true) + 28));
  return `
    <g transform="translate(${x}, ${y})">
      <rect width="${w}" height="22" rx="11" fill="${p.cardBg}" stroke="${color}" stroke-width="1.2" stroke-dasharray="3.2 2.4"/>
      <text x="${w / 2}" y="14.5" text-anchor="middle" font-size="9.8" font-weight="700" fill="${color}">${escapeSvgText(truncateText(text, 15))}</text>
    </g>
  `;
}

export function renderPostcardHeader(options: {
  title: string;
  icon: WidgetIconName;
  badgeText?: string;
  p: WidgetPalette;
  contentWidth?: number;
  showBows?: boolean;
}): string {
  const { title, icon, badgeText, p, contentWidth = SVG_CONTENT_WIDTH, showBows = false } = options;
  const pillW = badgeText
    ? Math.min(130, Math.max(70, estimateTextWidth(badgeText, 9.8, true) + 28))
    : 0;
  const pillX = contentWidth - pillW;
  const maxTitleChars = badgeText ? Math.max(18, Math.floor((pillX - 46) / 8)) : 40;
  const safeTitle = escapeSvgText(truncateText(title, maxTitleChars));

  const rightDecoration = badgeText
    ? renderLabelStamp({ text: badgeText, x: pillX, y: 3, color: p.accent, p })
    : showBows
      ? `<g transform="translate(${contentWidth - 52}, 14)">
           ${renderBow(0, 0, 0.72, p.accent, -6)}
           ${renderBow(22, 0, 0.72, p.accent, 0)}
           ${renderBow(44, 0, 0.72, p.accent, 6)}
         </g>`
      : "";

  return `
    <g transform="translate(${SVG_PADDING}, 18)">
      <rect width="28" height="28" rx="10" fill="${p.cardBg}" stroke="${p.accent}" stroke-width="1.3" stroke-dasharray="3 2.2"/>
      ${renderIcon(icon, 6.5, 6.5, 15, p.accent, 2.1)}
      <text x="38" y="19" class="title">${safeTitle}</text>
      ${rightDecoration}
    </g>
  `;
}

export function renderMemoTile(options: {
  x: number;
  y: number;
  width?: number;
  height?: number;
  label: string;
  value: number;
  icon: WidgetIconName;
  tint: string;
  p: WidgetPalette;
  showIcons: boolean;
  iconStyle: WidgetIconStyle;
  ornament?: "bow" | "star";
}): string {
  const {
    x,
    y,
    width = 214,
    height = 70,
    label,
    value,
    icon,
    tint,
    p,
    showIcons,
    iconStyle,
    ornament,
  } = options;
  const maxLabelChars = showIcons ? 19 : 28;
  const safeLabel = escapeSvgText(truncateText(label, maxLabelChars));

  return `
    <g transform="translate(${x}, ${y})">
      <rect width="${width}" height="${height}" rx="14" fill="${p.cardBg}" stroke="${p.border}" stroke-width="1.2"/>
      <rect x="4" y="4" width="${width - 8}" height="${height - 8}" rx="11" fill="none" stroke="${tint}" stroke-opacity="0.35" stroke-width="1" stroke-dasharray="3.2 2.8"/>
      <circle cx="16" cy="24" r="2.8" fill="${tint}"/>
      <text x="24" y="27.5" class="metric-lbl">${safeLabel}</text>
      <text x="15" y="53" class="metric-val">${formatNumber(value)}</text>
      ${renderIconChip({ icon, cx: width - 30, cy: height / 2, tint, p, showIcons, iconStyle })}
      ${ornament === "bow" ? renderBow(width - 10, 4, 0.56, tint, 12, 0.85) : ""}
      ${ornament === "star" ? renderPuffyStar(width - 8, 5, 9, tint, 14, 0.78) : ""}
    </g>
  `;
}
