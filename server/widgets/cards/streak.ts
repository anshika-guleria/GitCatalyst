import type { RenderContext } from "../data";
import { renderLabelStamp, renderPostcardShell } from "../svg/components";
import { renderBow, renderDaisy, renderMiniHeart, renderPuffyStar } from "../svg/motifs";
import {
  escapeSvgText,
  formatNumber,
  getBadgeIconColor,
  SVG_CARD_WIDTH,
  truncateText,
} from "../svg/utils";

/** Streak — Speckled paper + hand-drawn dashed doodle border + daisies & bows. */
export function renderStreakCard(ctx: RenderContext): string {
  const { events, rawUsername, p, size, hideBorder } = ctx;
  const h = 216;
  const now = new Date();
  const activeDays = new Set(events.map((event) => event.created_at.slice(0, 10)));

  const streakCursor = new Date(now);
  streakCursor.setUTCHours(0, 0, 0, 0);
  if (!activeDays.has(streakCursor.toISOString().slice(0, 10))) {
    streakCursor.setUTCDate(streakCursor.getUTCDate() - 1);
  }
  let streakDays = 0;
  while (activeDays.has(streakCursor.toISOString().slice(0, 10))) {
    streakDays += 1;
    streakCursor.setUTCDate(streakCursor.getUTCDate() - 1);
  }

  const weekdayLetters = ["S", "M", "T", "W", "T", "F", "S"];
  const activeFg = getBadgeIconColor(p.accent);
  const dayCells = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now);
    date.setUTCHours(0, 0, 0, 0);
    date.setUTCDate(date.getUTCDate() - (6 - index));
    const active = activeDays.has(date.toISOString().slice(0, 10));
    const dayLabel = weekdayLetters[date.getUTCDay()];
    const x = index * 37;
    const isToday = index === 6;

    return `
      <g transform="translate(${x}, 0)">
        ${
          active
            ? `<rect width="30" height="30" rx="11" fill="${index % 2 === 0 ? p.accent : p.accent2}"/>
               <circle cx="8" cy="7" r="2.2" fill="#ffffff" opacity="0.32"/>
               ${renderMiniHeart(15, 15.5, 12, activeFg, 0.96)}`
            : `<rect width="30" height="30" rx="11" fill="${p.bg}" stroke="${isToday ? p.accent : p.border}" stroke-width="${isToday ? "1.4" : "1.1"}" stroke-dasharray="${isToday ? "none" : "3 2.5"}"/>
               <circle cx="15" cy="15" r="2.5" fill="${p.border}"/>`
        }
        <text x="15" y="45" text-anchor="middle" font-size="9.5" font-weight="${isToday ? "800" : "700"}" fill="${isToday ? p.accent : p.subtext}">${dayLabel}</text>
        ${isToday ? renderMiniHeart(15, 52, 6, p.accent, 0.85) : ""}
      </g>
    `;
  }).join("");

  const latestActivity = events.map((event) => event.created_at).sort().at(-1);
  const numText = formatNumber(streakDays);
  const numFontSize = numText.length >= 4 ? 19 : numText.length === 3 ? 22 : 28;
  const headline =
    streakDays >= 7
      ? "Every day, blooming bright!"
      : streakDays > 0
        ? "Sweet streak in progress"
        : "Ready for a fresh chapter";

  const backdrop = `
    <rect width="${SVG_CARD_WIDTH}" height="${h}" fill="url(#zk-speckle)"/>
    <rect x="13" y="13" width="${SVG_CARD_WIDTH - 26}" height="${h - 26}" rx="18" fill="none" stroke="${p.accent2}" stroke-width="1.6" stroke-dasharray="6 4 2 4" opacity="0.65"/>
    ${renderBow(24, 15, 0.92, p.accent, -18, 0.9)}
    ${renderDaisy(SVG_CARD_WIDTH - 26, 22, 18, p.accent2, p.cardBg, 10, 0.88)}
    ${renderDaisy(24, h - 22, 17, p.accent, p.cardBg, -15, 0.85)}
    ${renderPuffyStar(SVG_CARD_WIDTH - 24, h - 20, 16, p.accent, 14, 0.8)}
    ${renderPuffyStar(SVG_CARD_WIDTH - 48, 15, 11, p.accent2, -10, 0.65)}
    ${renderBow(SVG_CARD_WIDTH - 56, h - 14, 0.68, p.accent2, 10, 0.8)}
  `;

  const content = `
    <g transform="translate(36, 28)">
      <text x="0" y="18" class="title">${escapeSvgText(truncateText(`${rawUsername}'s Streak Diary`, 30))}</text>
      ${renderLabelStamp({ text: "Last 7 days", x: 326, y: 0, color: p.accent, p })}
    </g>

    <g transform="translate(96, 126)">
      <circle r="48" fill="url(#zk-diag-a)" opacity="0.95"/>
      <circle r="42" fill="${p.cardBg}" stroke="${p.accent}" stroke-width="1.5" stroke-dasharray="3.5 2.5"/>
      ${renderBow(0, -44, 0.82, p.accent, 0, 0.95)}
      <text y="5" text-anchor="middle" font-size="${numFontSize}" font-weight="800" fill="${p.text}" letter-spacing="-0.03em">${numText}</text>
      <text y="21" text-anchor="middle" font-size="9" font-weight="800" fill="${p.accent}" letter-spacing="0.14em">${streakDays === 1 ? "DAY" : "DAYS"}</text>
    </g>

    <g transform="translate(174, 84)">
      <text x="0" y="8" class="strong" font-size="13">${escapeSvgText(headline)}</text>
      <text x="0" y="24" class="subtitle">${latestActivity ? `Last event · ${escapeSvgText(latestActivity.slice(0, 10))}` : "No recent public events yet"}</text>
      <g transform="translate(0, 38)">${dayCells}</g>
    </g>
  `;

  return renderPostcardShell({
    viewBoxWidth: SVG_CARD_WIDTH,
    viewBoxHeight: h,
    size,
    title: `${rawUsername}'s Public Activity Streak`,
    backdrop,
    content,
    p,
    hideBorder,
  });
}
