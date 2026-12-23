import type { RenderContext } from "../data";
import { renderPostcardShell } from "../svg/components";
import { renderIcon } from "../svg/icons";
import { renderBow, renderMiniHeart, renderPuffyStar } from "../svg/motifs";
import {
  escapeSvgText,
  estimateTextWidth,
  formatNumber,
  getBadgeIconColor,
  SVG_CARD_WIDTH,
  truncateText,
  wrapText,
  type WidgetIconName,
} from "../svg/utils";

/** Banner — Diagonal lattice plaid + scattered mini bows & gingham stars. */
export function renderBannerCard(ctx: RenderContext): string {
  const { profile, statusText, rawUsername, p, size, hideBorder, showIcons } = ctx;
  const h = 256;
  const displayName = truncateText(profile.name || rawUsername, 26);
  const handle = `@${truncateText(rawUsername, 26)}`;
  const bioLines = wrapText(profile.bio || "No public bio set yet.", 56, 2);

  const safeStatus = truncateText(statusText || "Coding with calm focus", 30);
  const statusPillW = Math.min(276, Math.max(112, estimateTextWidth(safeStatus, 10.5, true) + 34));
  const initial = (displayName.charAt(0) || "G").toUpperCase();
  const initialColor = getBadgeIconColor(p.accent);

  const tileW = 128;
  const tileGap = 12;
  const renderMiniStat = (x: number, label: string, value: number, icon: WidgetIconName, tint: string) => `
    <g transform="translate(${x}, 0)">
      <rect width="${tileW}" height="54" rx="13" fill="${p.bg}" stroke="${tint}" stroke-opacity="0.38" stroke-width="1.1" stroke-dasharray="3.5 2.5"/>
      ${showIcons ? renderIcon(icon, tileW - 22, 10, 12.5, tint, 2.1) : ""}
      <circle cx="14" cy="17" r="2.5" fill="${tint}"/>
      <text x="21" y="20.5" class="metric-lbl" font-size="10">${label}</text>
      <text x="13" y="42" font-size="17" font-weight="800" fill="${p.text}" letter-spacing="-0.02em">${formatNumber(value)}</text>
    </g>
  `;

  const backdrop = `
    <rect width="${SVG_CARD_WIDTH}" height="${h}" fill="url(#zk-lattice)"/>
    ${renderPuffyStar(20, 22, 19, "url(#zk-gingham-b)", -12, 0.9, p.cardBg)}
    ${renderPuffyStar(SVG_CARD_WIDTH - 22, 24, 21, "url(#zk-gingham-a)", 14, 0.9, p.cardBg)}
    ${renderPuffyStar(20, h - 22, 20, "url(#zk-gingham-a)", 16, 0.9, p.cardBg)}
    ${renderPuffyStar(SVG_CARD_WIDTH - 20, h - 20, 18, "url(#zk-gingham-b)", -14, 0.9, p.cardBg)}
    ${renderBow(96, 12, 0.62, p.accent, -6, 0.85)}
    ${renderBow(SVG_CARD_WIDTH - 96, 12, 0.62, p.accent2, 6, 0.85)}
    ${renderBow(96, h - 12, 0.62, p.accent2, 6, 0.85)}
    ${renderBow(SVG_CARD_WIDTH - 96, h - 12, 0.62, p.accent, -6, 0.85)}
  `;

  const content = `
    <g transform="translate(22, 22)">
      <rect width="${SVG_CARD_WIDTH - 44}" height="${h - 44}" rx="20" fill="${p.cardBg}" stroke="${p.border}" stroke-width="1.3"/>
      <rect x="6" y="6" width="${SVG_CARD_WIDTH - 56}" height="${h - 56}" rx="15" fill="none" stroke="${p.accent}" stroke-opacity="0.32" stroke-width="1" stroke-dasharray="4 3"/>

      <g transform="translate(20, 20)">
        <circle cx="32" cy="32" r="32" fill="${p.bg}" stroke="${p.accent}" stroke-width="1.2" stroke-dasharray="3.5 2.5"/>
        <circle cx="32" cy="32" r="26" fill="url(#gc-accent-diag)"/>
        <circle cx="22" cy="21" r="4.5" fill="#ffffff" opacity="0.24"/>
        <text x="32" y="33" text-anchor="middle" dominant-baseline="central" font-size="22" font-weight="800" fill="${initialColor}">${escapeSvgText(initial)}</text>
        ${renderBow(53, 8, 0.92, p.accent, 22, 0.95)}

        <text x="78" y="21" font-size="17" font-weight="800" fill="${p.text}" letter-spacing="-0.02em">${escapeSvgText(displayName)}</text>
        <text x="78" y="36" class="subtitle">${escapeSvgText(handle)}</text>

        <g transform="translate(78, 44)">
          <rect width="${statusPillW}" height="22" rx="11" fill="${p.bg}" stroke="${p.accent2}" stroke-width="1.1" stroke-dasharray="3.2 2.2"/>
          ${renderMiniHeart(13, 11, 8, p.accent, 0.9)}
          <text x="23" y="14.5" font-size="10.2" font-weight="700" fill="${p.text}">${escapeSvgText(safeStatus)}</text>
        </g>

        <text x="2" y="92" class="body">${bioLines.map((line, i) => `<tspan x="2" dy="${i ? 16 : 0}">${escapeSvgText(line)}</tspan>`).join("")}</text>

        <g transform="translate(0, 122)">
          ${renderMiniStat(0, "Repos", profile.public_repos, "repo", p.accent)}
          ${renderMiniStat(tileW + tileGap, "Followers", profile.followers, "followers", p.accent2)}
          ${renderMiniStat((tileW + tileGap) * 2, "Following", profile.following, "following", p.accent)}
        </g>
      </g>
    </g>
  `;

  return renderPostcardShell({
    viewBoxWidth: SVG_CARD_WIDTH,
    viewBoxHeight: h,
    size,
    title: `${displayName}'s Profile Banner`,
    backdrop,
    content,
    p,
    hideBorder,
  });
}
