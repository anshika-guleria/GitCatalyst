import { Activity, Code2, Sparkles, Star } from "lucide-react";

import { Card } from "@/components/ui/card";
import type { ProfileInsights } from "@/lib/developer-insights";
import { accentStyles } from "@/lib/theme";
import { cn } from "@/lib/utils";

interface AnalyticsInsightsSummaryProps {
  insights: ProfileInsights;
  peakDayLabel?: string | null;
}

export function AnalyticsInsightsSummary({
  insights,
  peakDayLabel,
}: AnalyticsInsightsSummaryProps) {
  const topLanguage = insights.languageShares[0];
  const cards = [
    {
      title: "Standout Repository",
      value: insights.mostStarredRepo?.name ?? "—",
      detail: insights.mostStarredRepo
        ? `${insights.mostStarredRepo.stargazers_count.toLocaleString()} stars · ${insights.mostStarredRepo.forks_count.toLocaleString()} forks`
        : "No public repositories loaded",
      icon: Star,
      accent: "warning" as const,
    },
    {
      title: "Maintenance Pace",
      value: `${insights.activeRepoRate}% active`,
      detail: peakDayLabel
        ? `${insights.activeRepos90d} updated in 90d · Peak: ${peakDayLabel}`
        : `${insights.activeRepos90d} repositories updated in the last 90 days`,
      icon: Activity,
      accent: "success" as const,
    },
    {
      title: "Primary Ecosystem",
      value: topLanguage?.name ?? "—",
      detail: topLanguage
        ? `${topLanguage.percentage}% share · ${insights.uniqueTopicsCount} unique topics`
        : "No language metadata detected",
      icon: Code2,
      accent: "violet" as const,
    },
    {
      title: "Portfolio Impact",
      value: insights.impactLabel,
      detail: `${insights.totalStars.toLocaleString()} stars · ${insights.totalForks.toLocaleString()} forks`,
      icon: Sparkles,
      accent: "pink" as const,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((item) => {
        const Icon = item.icon;
        const styles = accentStyles[item.accent];
        return (
          <Card key={item.title} className="p-4">
            <div className="flex items-start gap-3">
              <div className={cn("shrink-0 rounded-xl p-2", styles.bg, styles.icon)}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-muted-foreground">{item.title}</p>
                <p className="mt-0.5 truncate text-sm font-bold text-foreground">{item.value}</p>
                <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{item.detail}</p>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
