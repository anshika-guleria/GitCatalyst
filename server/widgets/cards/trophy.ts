import type { RenderContext } from "../data";
import { renderLabelStamp, renderPostcardShell } from "../svg/components";
import { renderIcon } from "../svg/icons";
import { renderBow, renderDaisy, renderPuffyStar } from "../svg/motifs";
import {
  escapeSvgText,
  formatCompactNumber,
  formatNumber,
  getBadgeIconColor,
  SVG_CARD_WIDTH,
  truncateText,
  type WidgetIconName,
} from "../svg/utils";

/** Trophy — Collector sticker sheet with dashed border, flowers & bows. */
export function renderTrophyCard(ctx: RenderContext): string {
  const { profile, repos, rawUsername, p, size, hideBorder } = ctx;
  const h = 258;
  const totalStars = repos.reduce((total, repo) => total + repo.stargazers_count, 0);
  const languageCount = new Set(repos.map((repo) => repo.language).filter(Boolean)).size;

  const milestones: {
    title: string;
    detail: string;
    icon: WidgetIconName;
    earned: boolean;
    progress: number;
    tint: string;
  }[] = [
    {
      title: "First Repository",
      detail: `${formatNumber(profile.public_repos)} public repos`,
      icon: "repo",
      earned: profile.public_repos > 0,
      progress: Math.min(1, profile.public_repos / 1),
      tint: p.accent,
    },
    {
      title: "Community Builder",
      detail: `${formatCompactNumber(profile.followers)} / 100 followers`,
      icon: "followers",
      earned: profile.followers >= 100,
      progress: Math.min(1, profile.followers / 100),
      tint: p.accent2,
    },
    {
      title: "Star Collector",
      detail: `${formatCompactNumber(totalStars)} / 100 stars`,
      icon: "star",
      earned: totalStars >= 100,
      progress: Math.min(1, totalStars / 100),
      tint: p.accent,
    },
    {
      title: "Polyglot",
      detail: `${languageCount} / 5 languages`,
      icon: "languages",
      earned: languageCount >= 5,
      progress: Math.min(1, languageCount / 5),
      tint: p.accent2,
    },
  ];

  const unlockedCount = milestones.filter((m) => m.earned).length;
  const colW = 206;
  const gap = 14;
  const tileH = 72;

  const badgesMarkup = milestones
    .map((m, index) => {
      const x = (index % 2) * (colW + gap);
      const y = Math.floor(index / 2) * (tileH + 14);
      const barWidth = colW - 30;
      const fillWidth = Math.max(m.progress > 0 ? 8 : 0, Math.round(barWidth * m.progress));
      const iconFg = m.earned ? getBadgeIconColor(m.tint) : p.subtext;

      return `
        <g transform="translate(${x}, ${y})">
          <rect width="${colW}" height="${tileH}" rx="15" fill="${p.cardBg}" stroke="${m.earned ? m.tint : p.border}" stroke-opacity="${m.earned ? "0.7" : "1"}" stroke-width="1.3" stroke-dasharray="${m.earned ? "none" : "4 3"}"/>
          ${m.earned ? `<rect x="4" y="4" width="${colW - 8}" height="${tileH - 8}" rx="12" fill="none" stroke="${m.tint}" stroke-opacity="0.28" stroke-width="1" stroke-dasharray="3 2.5"/>` : ""}
          <rect x="13" y="13" width="32" height="32" rx="11" fill="${m.earned ? m.tint : p.border}" fill-opacity="${m.earned ? "1" : "0.28"}"/>
          ${m.earned ? `<circle cx="20" cy="20" r="2.4" fill="#ffffff" opacity="0.32"/>` : ""}
          ${renderIcon(m.icon, 21, 21, 16, iconFg, 2.1)}
          <text x="53" y="27" font-size="11.5" font-weight="800" fill="${p.text}">${escapeSvgText(m.title)}</text>
          <text x="53" y="42" class="metric-lbl" font-size="9.8">${escapeSvgText(truncateText(m.detail, 22))}</text>
          ${
            m.earned
              ? renderBow(colW - 14, 10, 0.72, m.tint, 14, 0.95)
              : renderPuffyStar(colW - 15, 16, 10, "none", 12, 0.65, p.border)
          }
          <rect x="15" y="${tileH - 14}" width="${barWidth}" height="5" rx="2.5" fill="${p.border}" fill-opacity="0.4"/>
          ${
            fillWidth > 0
              ? `<rect x="15" y="${tileH - 14}" width="${fillWidth}" height="5" rx="2.5" fill="${m.earned ? m.tint : p.accent2}"/>`
              : ""
          }
        </g>
      `;
    })
    .join("");

  const backdrop = `
    <rect width="${SVG_CARD_WIDTH}" height="${h}" fill="url(#zk-speckle)"/>
    <rect x="12" y="12" width="${SVG_CARD_WIDTH - 24}" height="${h - 24}" rx="18" fill="none" stroke="${p.accent}" stroke-width="1.5" stroke-dasharray="6 4 2 4" opacity="0.58"/>
    ${renderDaisy(22, 22, 16, p.accent, p.cardBg, -12, 0.85)}
    ${renderBow(SVG_CARD_WIDTH - 24, 18, 0.82, p.accent2, 16, 0.9)}
    ${renderPuffyStar(22, h - 18, 15, p.accent2, -16, 0.8)}
    ${renderDaisy(SVG_CARD_WIDTH - 22, h - 22, 16, p.accent2, p.cardBg, 14, 0.85)}
  `;

  const content = `
    <g transform="translate(34, 24)">
      <text x="0" y="19" class="title">${escapeSvgText(truncateText(`Stickers · ${rawUsername}`, 28))}</text>
      ${renderLabelStamp({ text: `${unlockedCount} / ${milestones.length} collected`, x: 306, y: 1, color: p.accent, p })}
    </g>
    <g transform="translate(33, 66)">
      ${badgesMarkup}
    </g>
  `;

  return renderPostcardShell({
    viewBoxWidth: SVG_CARD_WIDTH,
    viewBoxHeight: h,
    size,
    title: `GitCatalyst Milestones for ${rawUsername}`,
    backdrop,
    content,
    p,
    hideBorder,
  });
}
