import type { Request, Response } from "express";

import { getMockRepos, getMockUser } from "@/lib/github";
import { getWidgetThemeColors } from "@/lib/widget-themes";
import { widgetCardTypeIds } from "@/types/github";
import type { WidgetIconStyle, WidgetSize, WidgetTheme } from "@/types/github";

import { cardRenderers } from "./cards";
import { getDemoActivityEvents, loadWidgetSnapshot } from "./data";

export async function renderWidget(request: Request, response: Response) {
  const { searchParams } = new URL(request.url, "http://localhost");
  const rawUsername = (searchParams.get("username") || "anshika-guleria").trim();
  const isDemoPreview = searchParams.get("demo") === "true";
  const requestedType = searchParams.get("type") || "stats";
  const type = widgetCardTypeIds.find((candidate) => candidate === requestedType);
  if (!type) {
    return response.status(400).json({ error: "Unsupported widget type" });
  }

  const theme = (searchParams.get("theme") || "pastel-dream") as WidgetTheme;
  const hideBorder = searchParams.get("border") === "false";
  const statusText = searchParams.get("status") || "Coding with calm focus";
  const requestedSize = searchParams.get("size") || "standard";
  const size: WidgetSize =
    requestedSize === "compact" || requestedSize === "wide" ? requestedSize : "standard";
  const showIcons = searchParams.get("icons") !== "false";
  const requestedIconStyle = searchParams.get("iconStyle") || "badge";
  const iconStyle: WidgetIconStyle =
    requestedIconStyle === "emoji" || requestedIconStyle === "minimal"
      ? requestedIconStyle
      : "badge";

  const snapshot = isDemoPreview
    ? {
        profile: getMockUser(rawUsername),
        repos: getMockRepos(rawUsername),
        events: getDemoActivityEvents(),
      }
    : await loadWidgetSnapshot(rawUsername);

  const svg = cardRenderers[type]({
    rawUsername,
    profile: snapshot.profile,
    repos: snapshot.repos,
    events: snapshot.events,
    statusText,
    p: getWidgetThemeColors(theme),
    hideBorder,
    size,
    showIcons,
    iconStyle,
    isDemoPreview,
  });

  return response
    .status(200)
    .set({
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=300, s-maxage=300",
    })
    .send(svg);
}
