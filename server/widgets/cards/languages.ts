import type { RenderContext } from "../data";
import { renderPostcardHeader, renderPostcardShell } from "../svg/components";
import { renderBow, renderPuffyStar } from "../svg/motifs";
import {
  escapeSvgText,
  getLanguageHexColor,
  SVG_CARD_WIDTH,
  SVG_CONTENT_WIDTH,
  SVG_PADDING,
  truncateText,
} from "../svg/utils";

/** Languages — Classic two-tone plaid + gingham-filled puffy stars + bows. */
export function renderLanguagesCard(ctx: RenderContext): string {
  const { repos, rawUsername, p, size, hideBorder } = ctx;
  const languageCounts = new Map<string, number>();
  for (const repo of repos) {
    if (repo.language) {
      languageCounts.set(repo.language, (languageCounts.get(repo.language) ?? 0) + 1);
    }
  }
  const totalTagged = [...languageCounts.values()].reduce((sum, count) => sum + count, 0);
  const sorted = [...languageCounts.entries()].sort((a, b) => b[1] - a[1]);
  const fallbackPalette = [p.accent, p.accent2, p.subtext, "#5b9bd5", "#5cc392", "#f2c94c"];

  const items: { name: string; percentage: number; color: string }[] = sorted
    .slice(0, 5)
    .map(([name, count], index) => ({
      name,
      percentage: totalTagged ? (count / totalTagged) * 100 : 0,
      color: getLanguageHexColor(name, fallbackPalette[index % fallbackPalette.length]),
    }));

  if (sorted.length > 5 && totalTagged > 0) {
    const otherCount = sorted.slice(5).reduce((sum, [, count]) => sum + count, 0);
    items.push({
      name: "Other",
      percentage: (otherCount / totalTagged) * 100,
      color: p.subtext,
    });
  }

  const barWidth = SVG_CONTENT_WIDTH - 40;
  const segmentGap = items.length > 1 ? 2.5 : 0;
  const usableBarWidth = barWidth - segmentGap * (items.length - 1);

  let cursor = 0;
  const segmentsMarkup = items
    .map((item) => {
      const segW = Math.max(6, (item.percentage / 100) * usableBarWidth);
      const x = cursor;
      cursor += segW + segmentGap;
      return `<rect x="${x.toFixed(1)}" y="0" width="${segW.toFixed(1)}" height="14" fill="${item.color}"/>`;
    })
    .join("");

  const rowsCount = Math.max(1, Math.ceil(items.length / 2));
  const rowStep = 28;
  const colW = 192;
  const colGap = 20;

  const legendMarkup = items
    .map((item, index) => {
      const col = index % 2;
      const row = Math.floor(index / 2);
      const x = col * (colW + colGap);
      const y = row * rowStep;
      return `
        <g transform="translate(${x}, ${y})">
          <rect x="0" y="3" width="12" height="12" rx="4.5" fill="${item.color}"/>
          <circle cx="4" cy="7" r="1.4" fill="#ffffff" opacity="0.45"/>
          <text x="19" y="13" font-size="11.5" font-weight="700" fill="${p.text}">${escapeSvgText(truncateText(item.name, 14))}</text>
          <rect x="${colW - 46}" y="0.5" width="46" height="17" rx="8.5" fill="${p.bg}" stroke="${p.border}" stroke-width="0.9" stroke-dasharray="2.5 2"/>
          <text x="${colW - 23}" y="12.5" text-anchor="middle" font-size="9.5" font-weight="700" fill="${p.subtext}">${item.percentage.toFixed(0)}%</text>
        </g>
      `;
    })
    .join("");

  const innerHeight = 76 + rowsCount * rowStep;
  const h = 68 + innerHeight + 30;

  const backdrop = `
    <rect width="${SVG_CARD_WIDTH}" height="${h}" fill="url(#zk-plaid)"/>
    ${renderPuffyStar(26, 20, 26, "url(#zk-gingham-a)", -14, 0.95, p.cardBg)}
    ${renderPuffyStar(SVG_CARD_WIDTH - 24, 24, 24, "url(#zk-gingham-b)", 16, 0.95, p.cardBg)}
    ${renderPuffyStar(22, h - 18, 22, "url(#zk-gingham-b)", 12, 0.95, p.cardBg)}
    ${renderPuffyStar(SVG_CARD_WIDTH - 24, h - 20, 25, "url(#zk-gingham-a)", -12, 0.95, p.cardBg)}
    ${renderBow(96, 14, 0.65, p.accent2, -8, 0.85)}
    ${renderBow(SVG_CARD_WIDTH - 104, h - 14, 0.65, p.accent, 8, 0.85)}
  `;

  const content = `
    ${renderPostcardHeader({
      title: `${rawUsername}'s Languages`,
      icon: "languages",
      badgeText: `${languageCounts.size} langs`,
      p,
    })}
    <g transform="translate(${SVG_PADDING}, 62)">
      <rect width="${SVG_CONTENT_WIDTH}" height="${innerHeight}" rx="18" fill="${p.cardBg}" stroke="${p.border}" stroke-width="1.3"/>
      <rect x="5" y="5" width="${SVG_CONTENT_WIDTH - 10}" height="${innerHeight - 10}" rx="14" fill="none" stroke="${p.accent}" stroke-opacity="0.35" stroke-width="1" stroke-dasharray="4 3"/>
      <g transform="translate(20, 22)">
        <defs>
          <clipPath id="gc-lang-bar-clip">
            <rect width="${barWidth}" height="14" rx="7"/>
          </clipPath>
        </defs>
        <rect width="${barWidth}" height="14" rx="7" fill="${p.border}" fill-opacity="0.4"/>
        <g clip-path="url(#gc-lang-bar-clip)">
          ${segmentsMarkup}
          <rect width="${barWidth}" height="5" fill="#ffffff" opacity="0.24"/>
        </g>
        <g transform="translate(0, 30)">
          ${
            legendMarkup ||
            `<text x="0" y="14" class="subtitle">No language data in listed public repositories</text>`
          }
        </g>
      </g>
    </g>
  `;

  return renderPostcardShell({
    viewBoxWidth: SVG_CARD_WIDTH,
    viewBoxHeight: h,
    size,
    title: `${rawUsername}'s Primary Languages`,
    backdrop,
    content,
    p,
    hideBorder,
  });
}
