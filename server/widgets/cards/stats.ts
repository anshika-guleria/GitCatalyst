import type { RenderContext } from "../data";
import { renderMemoTile, renderPostcardHeader, renderPostcardShell } from "../svg/components";
import { renderPuffyStar, renderSwirl } from "../svg/motifs";
import { escapeSvgText, SVG_CARD_WIDTH, SVG_PADDING, truncateText } from "../svg/utils";

/** Stats — Diagonal gingham header & footer + speckled center + 3 bows. */
export function renderStatsCard(ctx: RenderContext): string {
  const { profile, p, size, hideBorder, showIcons, iconStyle, rawUsername } = ctx;
  const displayName = profile.name || rawUsername;
  const h = 258;
  const colW = 214;
  const gap = 16;
  const tileH = 70;

  const backdrop = `
    <rect width="${SVG_CARD_WIDTH}" height="${h}" fill="url(#zk-speckle)"/>
    <rect width="${SVG_CARD_WIDTH}" height="60" fill="url(#zk-diag-a)"/>
    <rect y="${h - 40}" width="${SVG_CARD_WIDTH}" height="40" fill="url(#zk-diag-b)"/>
    <line x1="0" y1="60" x2="${SVG_CARD_WIDTH}" y2="60" stroke="${p.border}" stroke-width="1" stroke-dasharray="4 3"/>
    <line x1="0" y1="${h - 40}" x2="${SVG_CARD_WIDTH}" y2="${h - 40}" stroke="${p.border}" stroke-width="1" stroke-dasharray="4 3"/>
    ${renderSwirl(14, 118, 0.9, p.accent, 0.55)}
    ${renderSwirl(SVG_CARD_WIDTH - 13, 182, 0.85, p.accent2, 0.55)}
    ${renderPuffyStar(13, 198, 12, p.accent2, -16, 0.55)}
    ${renderPuffyStar(SVG_CARD_WIDTH - 14, 96, 11, p.accent, 18, 0.52)}
    ${renderPuffyStar(42, h - 18, 10, p.accent, -10, 0.55)}
    ${renderPuffyStar(SVG_CARD_WIDTH - 52, h - 18, 11, p.accent2, 12, 0.55)}
  `;

  const content = `
    ${renderPostcardHeader({
      title: `${displayName}'s GitHub`,
      icon: "sparkles",
      showBows: true,
      p,
    })}
    <g transform="translate(${SVG_PADDING}, 74)">
      ${renderMemoTile({ x: 0, y: 0, width: colW, height: tileH, label: "Public Repos", value: profile.public_repos, icon: "repo", tint: p.accent, p, showIcons, iconStyle, ornament: "star" })}
      ${renderMemoTile({ x: colW + gap, y: 0, width: colW, height: tileH, label: "Followers", value: profile.followers, icon: "followers", tint: p.accent2, p, showIcons, iconStyle, ornament: "bow" })}
      ${renderMemoTile({ x: 0, y: tileH + 13, width: colW, height: tileH, label: "Following", value: profile.following, icon: "following", tint: p.accent2, p, showIcons, iconStyle, ornament: "bow" })}
      ${renderMemoTile({ x: colW + gap, y: tileH + 13, width: colW, height: tileH, label: "Public Gists", value: profile.public_gists, icon: "gists", tint: p.accent, p, showIcons, iconStyle, ornament: "star" })}
    </g>
    <text x="${SVG_CARD_WIDTH / 2}" y="${h - 14}" text-anchor="middle" font-size="9.8" font-weight="700" fill="${p.subtext}" opacity="0.9">♡ GitCatalyst · @${escapeSvgText(truncateText(rawUsername, 26))}</text>
  `;

  return renderPostcardShell({
    viewBoxWidth: SVG_CARD_WIDTH,
    viewBoxHeight: h,
    size,
    title: `${displayName}'s GitHub Stats`,
    backdrop,
    content,
    p,
    hideBorder,
  });
}
