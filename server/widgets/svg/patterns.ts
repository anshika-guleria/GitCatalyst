import { FONT_FAMILY, isDarkBackground, type WidgetPalette } from "./utils";

export function renderBaseStyles(p: WidgetPalette): string {
  return `
    <style>
      text { font-family: ${FONT_FAMILY}; }
      .title { font-size: 15px; font-weight: 800; fill: ${p.text}; letter-spacing: -0.015em; }
      .subtitle { font-size: 11px; font-weight: 600; fill: ${p.subtext}; }
      .pill-text { font-size: 9.8px; font-weight: 700; fill: ${p.subtext}; }
      .metric-lbl { font-size: 10.5px; font-weight: 700; fill: ${p.subtext}; }
      .metric-val { font-size: 21px; font-weight: 800; fill: ${p.text}; letter-spacing: -0.025em; }
      .body { font-size: 11.5px; font-weight: 600; fill: ${p.subtext}; }
      .strong { font-size: 12.5px; font-weight: 800; fill: ${p.text}; }
    </style>
  `;
}

/** Shared stationery pattern library (gingham, diagonal gingham, stripes, lattice, speckle, grid). */
export function renderStationeryDefs(width: number, height: number, p: WidgetPalette): string {
  const isDark = isDarkBackground(p.bg);
  const gA = isDark ? "0.18" : "0.24";
  const gB = isDark ? "0.14" : "0.19";
  const stripeOp = isDark ? "0.16" : "0.18";
  const dotOp = isDark ? "0.18" : "0.26";

  return `
    <defs>
      <linearGradient id="gc-accent" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="${p.accent}"/>
        <stop offset="100%" stop-color="${p.accent2}"/>
      </linearGradient>
      <linearGradient id="gc-accent-diag" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${p.accent}"/>
        <stop offset="100%" stop-color="${p.accent2}"/>
      </linearGradient>
      <pattern id="zk-plaid" width="32" height="32" patternUnits="userSpaceOnUse">
        <rect width="32" height="32" fill="${p.cardBg}"/>
        <rect x="0" y="0" width="16" height="32" fill="${p.accent2}" fill-opacity="${gB}"/>
        <rect x="0" y="0" width="32" height="16" fill="${p.accent}" fill-opacity="${gA}"/>
      </pattern>
      <pattern id="zk-gingham-a" width="10" height="10" patternUnits="userSpaceOnUse">
        <rect width="10" height="10" fill="${p.cardBg}"/>
        <rect width="5" height="10" fill="${p.accent}" fill-opacity="${isDark ? "0.38" : "0.42"}"/>
        <rect width="10" height="5" fill="${p.accent}" fill-opacity="${isDark ? "0.38" : "0.42"}"/>
      </pattern>
      <pattern id="zk-gingham-b" width="10" height="10" patternUnits="userSpaceOnUse">
        <rect width="10" height="10" fill="${p.cardBg}"/>
        <rect width="5" height="10" fill="${p.accent2}" fill-opacity="${isDark ? "0.34" : "0.38"}"/>
        <rect width="10" height="5" fill="${p.accent2}" fill-opacity="${isDark ? "0.34" : "0.38"}"/>
      </pattern>
      <pattern id="zk-diag-a" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="18" height="18" fill="${p.bg}"/>
        <rect width="9" height="18" fill="${p.accent}" fill-opacity="${gA}"/>
        <rect width="18" height="9" fill="${p.accent}" fill-opacity="${gA}"/>
      </pattern>
      <pattern id="zk-diag-b" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="18" height="18" fill="${p.bg}"/>
        <rect width="9" height="18" fill="${p.accent2}" fill-opacity="${gB}"/>
        <rect width="18" height="9" fill="${p.accent2}" fill-opacity="${gB}"/>
      </pattern>
      <pattern id="zk-stripes" width="18" height="18" patternUnits="userSpaceOnUse">
        <rect width="18" height="18" fill="${p.cardBg}"/>
        <rect width="8" height="18" fill="${p.accent2}" fill-opacity="${stripeOp}"/>
      </pattern>
      <pattern id="zk-lattice" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="24" height="24" fill="${p.cardBg}"/>
        <rect width="6" height="24" fill="${p.accent}" fill-opacity="0.14"/>
        <rect width="24" height="6" fill="${p.accent2}" fill-opacity="0.14"/>
      </pattern>
      <pattern id="zk-speckle" width="20" height="20" patternUnits="userSpaceOnUse">
        <rect width="20" height="20" fill="${p.cardBg}"/>
        <circle cx="4" cy="5" r="1.05" fill="${p.accent}" opacity="${dotOp}"/>
        <circle cx="14" cy="13" r="0.95" fill="${p.accent2}" opacity="${dotOp}"/>
        <circle cx="16" cy="4" r="0.7" fill="${p.border}" opacity="${dotOp}"/>
        <circle cx="6" cy="16" r="0.75" fill="${p.border}" opacity="${dotOp}"/>
      </pattern>
      <pattern id="zk-grid" width="12" height="12" patternUnits="userSpaceOnUse">
        <rect width="12" height="12" fill="${p.cardBg}"/>
        <path d="M12 0V12M0 12H12" stroke="${p.accent}" stroke-width="0.9" opacity="${isDark ? "0.28" : "0.24"}"/>
      </pattern>
      <clipPath id="gc-frame-clip">
        <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="20"/>
      </clipPath>
    </defs>
  `;
}
