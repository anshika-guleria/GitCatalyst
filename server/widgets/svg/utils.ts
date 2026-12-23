export interface WidgetPalette {
  bg: string;
  cardBg: string;
  text: string;
  accent: string;
  accent2: string;
  subtext: string;
  border: string;
}

export type WidgetIconName =
  | "repo"
  | "followers"
  | "following"
  | "gists"
  | "push"
  | "pr"
  | "issue"
  | "release"
  | "star"
  | "fork"
  | "streak"
  | "trophy"
  | "languages"
  | "user"
  | "sparkles"
  | "check"
  | "heart"
  | "branch";

export const SVG_CARD_WIDTH = 492;
export const SVG_PADDING = 24;
export const SVG_CONTENT_WIDTH = SVG_CARD_WIDTH - SVG_PADDING * 2;

export const FONT_FAMILY =
  "'Quicksand', 'Nunito', 'SF Pro Rounded', 'Comic Neue', 'Segoe UI', Ubuntu, -apple-system, Arial, sans-serif";

const SIZE_SCALES = {
  compact: 0.875,
  standard: 1,
  wide: 1.25,
} as const;

/** Soft stationery-friendly GitHub language colors (standalone SVG safe). */
const LANGUAGE_HEX_COLORS: Record<string, string> = {
  TypeScript: "#5b9bd5",
  JavaScript: "#f2c94c",
  Python: "#5c8fb8",
  Rust: "#e09f7d",
  Go: "#48b9c7",
  HTML: "#eb7b63",
  CSS: "#b48ae2",
  SCSS: "#d97ca6",
  Vue: "#5cc392",
  Svelte: "#f07c56",
  Java: "#cc9254",
  "C++": "#ec7fa9",
  C: "#8a94a6",
  "C#": "#5cb077",
  PHP: "#8b8ec2",
  Ruby: "#d86b82",
  Swift: "#ef8568",
  Kotlin: "#b197fc",
  Dart: "#4ec5d4",
  Shell: "#88d4ab",
  Dockerfile: "#688292",
  Jupyter: "#f2aa4c",
  "Jupyter Notebook": "#f2aa4c",
  MDX: "#f4c95d",
  Astro: "#f2846b",
};

export function escapeSvgText(value: string = ""): string {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

export function formatCompactNumber(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (value >= 10_000) return `${(value / 1_000).toFixed(1).replace(/\.0$/, "")}k`;
  return formatNumber(value);
}

export function truncateText(value: string, maxChars: number): string {
  const cleaned = value.trim().replace(/\s+/g, " ");
  if (cleaned.length <= maxChars) return cleaned;
  return `${cleaned.slice(0, Math.max(1, maxChars - 1)).trimEnd()}…`;
}

export function wrapText(value: string, maxCharacters: number, maxLines: number): string[] {
  const words = value.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxCharacters) {
      current = candidate;
      continue;
    }

    if (current) {
      lines.push(current);
      if (lines.length === maxLines) {
        lines[maxLines - 1] = truncateText(`${lines[maxLines - 1]} ${word}`, maxCharacters);
        return lines;
      }
      current = word.length > maxCharacters ? truncateText(word, maxCharacters) : word;
    } else {
      lines.push(truncateText(word, maxCharacters));
      if (lines.length === maxLines) return lines;
      current = "";
    }
  }

  if (current) lines.push(truncateText(current, maxCharacters));
  return lines.slice(0, maxLines);
}

export function estimateTextWidth(text: string, fontSize: number, bold = false): number {
  let width = 0;
  for (const char of text) {
    if ("ilI.,:;!'| ".includes(char)) width += 0.34;
    else if ("mwMW@%#".includes(char)) width += 0.88;
    else if (/[A-Z]/.test(char)) width += 0.68;
    else if (/[0-9]/.test(char)) width += 0.58;
    else width += 0.54;
  }
  return Math.ceil(width * fontSize * (bold ? 1.05 : 1));
}

export function getLanguageHexColor(name: string, fallback: string): string {
  return LANGUAGE_HEX_COLORS[name] ?? fallback;
}

function getRelativeLuminance(hex: string): number {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return 0;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function isDarkBackground(hex: string): boolean {
  return getRelativeLuminance(hex) < 0.32;
}

export function getBadgeIconColor(hex: string): string {
  return getRelativeLuminance(hex) > 0.42 ? "#1f1d2e" : "#ffffff";
}

export function getScaledDimensions(
  viewBoxWidth: number,
  viewBoxHeight: number,
  size: keyof typeof SIZE_SCALES
): { width: number; height: number } {
  const scale = SIZE_SCALES[size] ?? 1;
  return {
    width: Math.round(viewBoxWidth * scale),
    height: Math.round(viewBoxHeight * scale),
  };
}
