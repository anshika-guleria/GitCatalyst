import type { RenderContext } from "../data";
import { renderMemoTile, renderPostcardHeader, renderPostcardShell } from "../svg/components";
import { renderBow, renderPuffyStar } from "../svg/motifs";
import { SVG_CARD_WIDTH, SVG_PADDING } from "../svg/utils";

/** Activity — Soft vertical awning stripes + scattered puffy stars. */
export function renderActivityCard(ctx: RenderContext): string {
  const { events, isDemoPreview, rawUsername, p, size, hideBorder, showIcons, iconStyle } = ctx;
  const now = Date.now();
  const withinDays = (days: number) => {
    const threshold = now - days * 24 * 60 * 60 * 1000;
    return events.filter((event) => new Date(event.created_at).getTime() >= threshold);
  };
  const weekEvents = withinDays(7);
  const monthEvents = withinDays(30);

  const pushCount = isDemoPreview
    ? weekEvents.reduce((total, e) => total + (e.payload?.demoCommits ?? 0), 0)
    : weekEvents.filter((e) => e.type === "PushEvent").length;
  const prCount = isDemoPreview
    ? weekEvents.reduce((total, e) => total + (e.payload?.demoPullRequests ?? 0), 0)
    : weekEvents.filter((e) => e.type === "PullRequestEvent").length;
  const issueCount = isDemoPreview
    ? monthEvents.reduce((total, e) => total + (e.payload?.demoIssues ?? 0), 0)
    : monthEvents.filter((e) => e.type === "IssuesEvent" && e.payload?.action === "closed").length;
  const releaseCount = monthEvents.filter((e) => e.type === "ReleaseEvent").length;

  const h = 256;
  const colW = 214;
  const gap = 16;
  const tileH = 70;

  const backdrop = `
    <rect width="${SVG_CARD_WIDTH}" height="${h}" fill="url(#zk-stripes)"/>
    ${renderPuffyStar(16, 68, 12, p.accent, -14, 0.55)}
    ${renderPuffyStar(SVG_CARD_WIDTH - 16, 64, 13, p.accent2, 16, 0.58)}
    ${renderPuffyStar(14, 198, 13, p.accent2, 12, 0.5)}
    ${renderPuffyStar(SVG_CARD_WIDTH - 16, 200, 11, p.accent, -18, 0.55)}
    ${renderPuffyStar(90, h - 13, 10, p.accent, 8, 0.55)}
    ${renderPuffyStar(SVG_CARD_WIDTH - 96, h - 14, 10, p.accent2, -12, 0.55)}
    ${renderBow(SVG_CARD_WIDTH / 2, h - 16, 0.72, p.accent, 0, 0.85)}
  `;

  const content = `
    ${renderPostcardHeader({
      title: `${rawUsername}'s Activity`,
      icon: "heart",
      badgeText: "Weekly vibe",
      p,
    })}
    <g transform="translate(${SVG_PADDING}, 66)">
      ${renderMemoTile({ x: 0, y: 0, width: colW, height: tileH, label: "Push events · 7d", value: pushCount, icon: "push", tint: p.accent, p, showIcons, iconStyle, ornament: "bow" })}
      ${renderMemoTile({ x: colW + gap, y: 0, width: colW, height: tileH, label: "Pull requests · 7d", value: prCount, icon: "pr", tint: p.accent2, p, showIcons, iconStyle, ornament: "star" })}
      ${renderMemoTile({ x: 0, y: tileH + 14, width: colW, height: tileH, label: "Issues closed · 30d", value: issueCount, icon: "issue", tint: p.accent2, p, showIcons, iconStyle, ornament: "star" })}
      ${renderMemoTile({ x: colW + gap, y: tileH + 14, width: colW, height: tileH, label: "Releases · 30d", value: releaseCount, icon: "release", tint: p.accent, p, showIcons, iconStyle, ornament: "bow" })}
    </g>
  `;

  return renderPostcardShell({
    viewBoxWidth: SVG_CARD_WIDTH,
    viewBoxHeight: h,
    size,
    title: `${rawUsername}'s Activity Pulse`,
    backdrop,
    content,
    p,
    hideBorder,
  });
}
