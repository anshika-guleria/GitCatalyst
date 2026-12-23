import {
  Flame,
  GitCommit,
  GitPullRequest,
  Star,
} from "lucide-react";

import { StatCard } from "@/components/shared/StatCard";
import type { AccentVariant } from "@/lib/theme";

interface OverviewStatsGridProps {
  isDemoMode: boolean;
  totalContributions: number;
  currentStreak: number;
  longestStreak: number;
  totalStars: number;
  pullRequestsMerged: number | null;
  pullRequestsLoading: boolean;
  pullRequestsError: string | null;
}

export function OverviewStatsGrid({
  isDemoMode,
  totalContributions,
  currentStreak,
  longestStreak,
  totalStars,
  pullRequestsMerged,
  pullRequestsLoading,
  pullRequestsError,
}: OverviewStatsGridProps) {
  const stats: {
    title: string;
    value: string;
    change: string;
    icon: React.ElementType;
    accent: AccentVariant;
  }[] = [
    {
      title: "Total Contributions",
      value: totalContributions.toLocaleString(),
      change: isDemoMode ? "Sample estimate: +12.4% this month" : "From connected GitHub data",
      icon: GitCommit,
      accent: "violet",
    },
    {
      title: "Current Streak",
      value: `${currentStreak} Days`,
      change: `Longest: ${longestStreak} Days`,
      icon: Flame,
      accent: "pink",
    },
    {
      title: "Total Stars Earned",
      value: totalStars.toLocaleString(),
      change: "Across public repositories",
      icon: Star,
      accent: "warning",
    },
    {
      title: "Public PRs Merged",
      value: pullRequestsLoading ? "…" : pullRequestsMerged?.toLocaleString() ?? "—",
      change: pullRequestsError ??
        (isDemoMode
          ? "Sample demo value"
          : pullRequestsLoading
            ? "Loading public GitHub data"
            : "Authored and merged in public repositories"),
      icon: GitPullRequest,
      accent: "success",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <StatCard key={stat.title} {...stat} />
      ))}
    </div>
  );
}
