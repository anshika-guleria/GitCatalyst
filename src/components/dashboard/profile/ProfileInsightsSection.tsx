import {
  Activity,
  Clock,
  Code2,
  Flame,
  GitFork,
  Hash,
  Sparkles,
  Star,
  TrendingUp,
  Users,
} from "lucide-react";

import { SectionTitle } from "@/components/shared/SectionTitle";
import { StatCard } from "@/components/shared/StatCard";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatRelativeDate, type ProfileInsights } from "@/lib/developer-insights";
import { accentStyles } from "@/lib/theme";
import type { ContributionStreak } from "@/types/github";
import { cn } from "@/lib/utils";

interface ProfileInsightsSectionProps {
  insights: ProfileInsights;
  streak: ContributionStreak;
  repoCount: number;
}

export function ProfileInsightsSection({
  insights,
  streak,
  repoCount,
}: ProfileInsightsSectionProps) {
  return (
    <div className="space-y-4">
      <SectionTitle
        title="Profile Insights"
        description="Calculated snapshot from loaded repositories, languages, and activity"
        icon={Sparkles}
        accent="pink"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Avg Stars / Repo"
          value={
            insights.avgStarsPerRepo >= 10
              ? Math.round(insights.avgStarsPerRepo).toLocaleString()
              : insights.avgStarsPerRepo.toFixed(1)
          }
          change={`${insights.totalStars.toLocaleString()} total stars`}
          icon={Star}
          accent="warning"
        />
        <StatCard
          title="Total Forks"
          value={insights.totalForks.toLocaleString()}
          change={`${insights.totalOpenIssues.toLocaleString()} open issues`}
          icon={GitFork}
          accent="blue"
        />
        <StatCard
          title="Active Repos (90d)"
          value={`${insights.activeRepoRate}%`}
          change={`${insights.activeRepos90d} of ${repoCount} updated recently`}
          icon={Activity}
          accent="success"
        />
        <StatCard
          title="Follower Ratio"
          value={insights.followerRatio}
          change={`${insights.accountAgeYears}y on GitHub`}
          icon={Users}
          accent="violet"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Repo Spotlight */}
        <Card className="space-y-4 p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-bold text-foreground">
              <TrendingUp className={cn("h-4 w-4", accentStyles.pink.icon)} />
              Repository Spotlight
            </h3>
            <Badge variant="outline" size="sm">
              {insights.impactLabel}
            </Badge>
          </div>

          <div className="space-y-3">
            {insights.mostStarredRepo ? (
              <a
                href={insights.mostStarredRepo.html_url}
                target="_blank"
                rel="noreferrer"
                className="block rounded-xl border border-border bg-muted/30 p-3.5 transition-colors hover:border-accent-pink/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-accent-pink">
                    Most Starred
                  </span>
                  <span className="flex items-center gap-1 text-xs font-bold tabular-nums text-foreground">
                    <Star className="h-3.5 w-3.5 text-warning" />
                    {insights.mostStarredRepo.stargazers_count.toLocaleString()}
                  </span>
                </div>
                <p className="mt-1 truncate text-sm font-bold text-foreground">
                  {insights.mostStarredRepo.name}
                </p>
                {insights.mostStarredRepo.description && (
                  <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                    {insights.mostStarredRepo.description}
                  </p>
                )}
              </a>
            ) : (
              <p className="text-xs text-muted-foreground">No public repositories found.</p>
            )}

            {insights.mostRecentRepo && (
              <a
                href={insights.mostRecentRepo.html_url}
                target="_blank"
                rel="noreferrer"
                className="block rounded-xl border border-border bg-muted/30 p-3.5 transition-colors hover:border-accent-blue/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-accent-blue">
                    Recently Updated
                  </span>
                  <span className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {formatRelativeDate(insights.mostRecentRepo.updated_at)}
                  </span>
                </div>
                <p className="mt-1 truncate text-sm font-bold text-foreground">
                  {insights.mostRecentRepo.name}
                </p>
              </a>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5 font-medium">
              <Flame className={cn("h-3.5 w-3.5", accentStyles.warning.icon)} />
              Longest streak:{" "}
              <strong className="text-foreground">{streak.longestStreak}d</strong>
            </span>
            <span className="tabular-nums font-medium">
              {streak.totalContributions.toLocaleString()} contributions
            </span>
          </div>
        </Card>

        {/* Primary Languages & Top Topics */}
        <Card className="flex flex-col justify-between gap-5 p-5 lg:col-span-7">
          <div className="space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-bold text-foreground">
              <Code2 className={cn("h-4 w-4", accentStyles.violet.icon)} />
              Core Tech Stack
            </h3>

            {insights.languageShares.length > 0 ? (
              <div className="space-y-2.5">
                {insights.languageShares.map((lang) => (
                  <div key={lang.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 font-semibold text-foreground">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: lang.color }}
                        />
                        {lang.name}
                      </span>
                      <span className="tabular-nums font-medium text-muted-foreground">
                        {lang.percentage}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.max(lang.percentage, 3)}%`,
                          backgroundColor: lang.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">No language breakdown available yet.</p>
            )}
          </div>

          <div className="space-y-2.5 border-t border-border/60 pt-4">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-bold text-foreground">
                <Hash className={cn("h-3.5 w-3.5", accentStyles.cyan.icon)} />
                Focus Topics
              </span>
              <span className="text-[11px] text-muted-foreground">
                {insights.uniqueTopicsCount} unique
              </span>
            </div>
            {insights.topTopics.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {insights.topTopics.map((item) => (
                  <Badge key={item.topic} variant="outline" size="sm">
                    #{item.topic}
                    {item.count > 1 ? ` · ${item.count}` : ""}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                No topics tagged across loaded repositories.
              </p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
