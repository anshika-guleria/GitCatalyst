import type { RenderContext } from "../data";
import { renderPostcardHeader, renderPostcardShell } from "../svg/components";
import { renderIcon } from "../svg/icons";
import { renderBow, renderCrossStitches, renderDaisy, renderPuffyStar } from "../svg/motifs";
import {
  escapeSvgText,
  estimateTextWidth,
  formatCompactNumber,
  getLanguageHexColor,
  isDarkBackground,
  SVG_CARD_WIDTH,
  SVG_CONTENT_WIDTH,
  SVG_PADDING,
  truncateText,
  wrapText,
  type WidgetIconName,
} from "../svg/utils";

/** Repo — Fabric patchwork quilt with cross-stitch seams. */
export function renderRepoCard(ctx: RenderContext): string {
  const { repos, p, size, hideBorder } = ctx;
  const h = 258;
  const isDark = isDarkBackground(p.bg);
  const topRepo = [...repos].sort((a, b) => b.stargazers_count - a.stargazers_count)[0];
  const repoName = truncateText(topRepo?.name ?? "No public repositories", 30);
  const rawDescription =
    topRepo?.description ||
    (topRepo ? "No public description provided." : "This profile has no public repositories.");
  const descriptionLines = wrapText(rawDescription, 56, 2);

  const langColor = topRepo?.language ? getLanguageHexColor(topRepo.language, p.accent2) : null;
  const langPillW = topRepo?.language
    ? Math.min(120, Math.max(58, estimateTextWidth(topRepo.language, 10, true) + 28))
    : 0;

  const statItems: { icon: WidgetIconName; value: string; tint: string }[] = [
    { icon: "star", value: formatCompactNumber(topRepo?.stargazers_count ?? 0), tint: p.accent },
    { icon: "fork", value: formatCompactNumber(topRepo?.forks_count ?? 0), tint: p.accent2 },
    { icon: "issue", value: `${formatCompactNumber(topRepo?.open_issues_count ?? 0)} open`, tint: p.subtext },
  ];

  let statCursor = 0;
  const statsMarkup = statItems
    .map((item) => {
      const pillW = Math.max(56, estimateTextWidth(item.value, 10.5, true) + 34);
      const x = statCursor;
      statCursor += pillW + 8;
      return `
        <g transform="translate(${x}, 0)">
          <rect width="${pillW}" height="26" rx="13" fill="${p.bg}" stroke="${p.border}" stroke-width="1"/>
          ${renderIcon(item.icon, 10, 7, 12, item.tint, 2.1)}
          <text x="26" y="16.5" font-size="10.5" font-weight="700" fill="${p.text}">${escapeSvgText(item.value)}</text>
        </g>
      `;
    })
    .join("");

  const topics = topRepo?.topics.slice(0, 3) ?? [];
  let topicCursor = 0;
  const topicChips = topics
    .map((topic) => {
      const label = `#${truncateText(topic, 15)}`;
      const chipW = Math.max(46, estimateTextWidth(label, 9.5, true) + 18);
      if (topicCursor + chipW > SVG_CONTENT_WIDTH - 40) return "";
      const x = topicCursor;
      topicCursor += chipW + 6;
      return `
        <g transform="translate(${x}, 0)">
          <rect width="${chipW}" height="19" rx="9.5" fill="${p.accent}" fill-opacity="${isDark ? "0.14" : "0.10"}" stroke="${p.accent}" stroke-opacity="0.3" stroke-width="1" stroke-dasharray="2.5 2"/>
          <text x="${chipW / 2}" y="12.5" text-anchor="middle" font-size="9.5" font-weight="700" fill="${p.accent}">${escapeSvgText(label)}</text>
        </g>
      `;
    })
    .join("");

  const backdrop = `
    <rect x="0" y="0" width="246" height="128" fill="url(#zk-grid)"/>
    <rect x="246" y="0" width="246" height="128" fill="url(#zk-stripes)"/>
    <rect x="0" y="128" width="246" height="130" fill="url(#zk-diag-a)"/>
    <rect x="246" y="128" width="246" height="130" fill="url(#zk-speckle)"/>
    ${renderCrossStitches(246, 8, 22, 11.5, true, p.accent, 0.55)}
    ${renderCrossStitches(8, 128, 42, 11.5, false, p.accent2, 0.55)}
    ${renderBow(464, 18, 0.85, p.accent2, 14, 0.9)}
    ${renderPuffyStar(26, 238, 15, p.cardBg, -12, 0.9, p.accent)}
    ${renderDaisy(466, 238, 16, p.accent, p.cardBg, 8, 0.88)}
  `;

  const content = `
    ${renderPostcardHeader({
      title: "Featured Repository",
      icon: "repo",
      badgeText: "Top pick ♡",
      p,
    })}
    <g transform="translate(${SVG_PADDING}, 64)">
      <rect width="${SVG_CONTENT_WIDTH}" height="168" rx="18" fill="${p.cardBg}" stroke="${p.border}" stroke-width="1.4"/>
      <rect x="6" y="6" width="${SVG_CONTENT_WIDTH - 12}" height="156" rx="14" fill="none" stroke="${p.accent2}" stroke-opacity="0.4" stroke-width="1" stroke-dasharray="4 3"/>

      <g transform="translate(22, 22)">
        <rect x="0" y="0" width="24" height="24" rx="8" fill="${p.bg}" stroke="${p.accent}" stroke-width="1.1"/>
        ${renderIcon("repo", 5.5, 5.5, 13, p.accent, 2.1)}
        <text x="32" y="17" font-size="16" font-weight="800" fill="${p.text}" letter-spacing="-0.02em">${escapeSvgText(repoName)}</text>
        ${
          topRepo?.language && langColor
            ? `<g transform="translate(${SVG_CONTENT_WIDTH - 44 - langPillW}, 1)">
                <rect width="${langPillW}" height="22" rx="11" fill="${p.bg}" stroke="${langColor}" stroke-width="1.1" stroke-dasharray="3 2"/>
                <circle cx="11.5" cy="11" r="4.2" fill="${langColor}"/>
                <text x="21" y="14.5" font-size="10" font-weight="700" fill="${p.text}">${escapeSvgText(truncateText(topRepo.language, 14))}</text>
              </g>`
            : ""
        }
      </g>

      <text x="22" y="69" class="body">${descriptionLines.map((line, i) => `<tspan x="22" dy="${i ? 17 : 0}">${escapeSvgText(line)}</tspan>`).join("")}</text>
      <g transform="translate(22, 102)">${statsMarkup}</g>
      ${topicChips ? `<g transform="translate(22, 136)">${topicChips}</g>` : ""}
    </g>
  `;

  return renderPostcardShell({
    viewBoxWidth: SVG_CARD_WIDTH,
    viewBoxHeight: h,
    size,
    title: `Top Public Repository: ${repoName}`,
    backdrop,
    content,
    p,
    hideBorder,
  });
}
