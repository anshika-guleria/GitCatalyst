import type { WidgetCardType } from "@/types/github";

import type { RenderContext } from "../data";
import { renderActivityCard } from "./activity";
import { renderBannerCard } from "./banner";
import { renderLanguagesCard } from "./languages";
import { renderRepoCard } from "./repo";
import { renderStatsCard } from "./stats";
import { renderStreakCard } from "./streak";
import { renderTrophyCard } from "./trophy";

export const cardRenderers: Record<WidgetCardType, (ctx: RenderContext) => string> = {
  stats: renderStatsCard,
  activity: renderActivityCard,
  streak: renderStreakCard,
  banner: renderBannerCard,
  trophy: renderTrophyCard,
  repo: renderRepoCard,
  languages: renderLanguagesCard,
};
