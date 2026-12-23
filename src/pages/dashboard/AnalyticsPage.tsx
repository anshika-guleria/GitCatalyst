import { BarChart3 } from "lucide-react";

import { ActivityTrendChart } from "@/components/analytics/ActivityTrendChart";
import { AnalyticsInsightsSummary } from "@/components/analytics/AnalyticsInsightsSummary";
import { AnalyticsMetricsGrid } from "@/components/analytics/AnalyticsMetricsGrid";
import { IssueStatusChart } from "@/components/analytics/IssueStatusChart";
import { PeakHoursChart } from "@/components/analytics/PeakHoursChart";
import { PRVelocityChart } from "@/components/analytics/PRVelocityChart";
import { RepoFreshnessChart } from "@/components/analytics/RepoFreshnessChart";
import { SkillRadarSection } from "@/components/analytics/SkillRadarSection";
import { TopReposImpactChart } from "@/components/analytics/TopReposImpactChart";
import { useDashboardContext } from "@/components/dashboard/DashboardContext";
import { LanguageBreakdownChart } from "@/components/dashboard/overview/LanguageBreakdownChart";
import { DashboardSkeleton } from "@/components/shared/DashboardSkeleton";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card } from "@/components/ui/card";
import { useGitHubPublicInsights } from "@/hooks/useGitHubPublicInsights";
import { useGitHubUser } from "@/hooks/useGitHubUser";
import {
  computeProfileInsights,
  computeRepoFreshness,
  computeTopReposImpact,
  summarizeActivity,
} from "@/lib/developer-insights";
import { DEFAULT_USERNAME } from "@/lib/github";

export default function AnalyticsPage() {
  const { username, isDemoMode, sessionLoading } = useDashboardContext();
  const targetUsername = username || DEFAULT_USERNAME;
  const { user, repos, languages, activity, streak, loading, error } = useGitHubUser(
    targetUsername,
    isDemoMode,
    sessionLoading
  );
  const {
    insights: publicInsights,
    loading: insightsLoading,
    error: insightsError,
  } = useGitHubPublicInsights(targetUsername, isDemoMode, sessionLoading);

  if (loading) return <DashboardSkeleton />;
  if (error || !user) {
    return (
      <p role="alert" className="text-sm text-destructive">
        {error ?? "GitHub data is unavailable."}
      </p>
    );
  }

  const profileInsights = computeProfileInsights(user, repos, languages);
  const topReposData = computeTopReposImpact(repos);
  const freshnessData = computeRepoFreshness(repos);
  const { peakDay } = summarizeActivity(activity);

  return (
    <div className="space-y-8 pb-12">
      <PageHeader
        title="Developer Analytics"
        description="Repository impact, maintenance cadence, language mix, and contribution trends."
        icon={BarChart3}
        accent="pink"
      />

      <AnalyticsMetricsGrid
        isDemoMode={isDemoMode}
        totalStars={profileInsights.totalStars}
        publicRepos={user.public_repos}
        totalContributions={streak.totalContributions}
        primaryLanguage={profileInsights.languageShares[0]?.name ?? "—"}
        pullRequestsMerged={publicInsights?.mergedPullRequests ?? null}
        pullRequestsLoading={insightsLoading}
        pullRequestsError={insightsError}
      />

      <AnalyticsInsightsSummary
        insights={profileInsights}
        peakDayLabel={peakDay ? `${peakDay.day} (${peakDay.commits})` : null}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <TopReposImpactChart data={topReposData} />
        <div className="lg:col-span-4">
          <LanguageBreakdownChart languages={profileInsights.languageShares} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <ActivityTrendChart activity={activity} />
        <RepoFreshnessChart data={freshnessData} />
      </div>

      {isDemoMode ? (
        <>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <SkillRadarSection />
            <PeakHoursChart />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <IssueStatusChart
              openIssues={publicInsights?.openIssues ?? 0}
              closedIssues={publicInsights?.closedIssues ?? 0}
            />
            <PRVelocityChart />
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {publicInsights ? (
            <IssueStatusChart
              openIssues={publicInsights.openIssues}
              closedIssues={publicInsights.closedIssues}
            />
          ) : (
            <Card
              className="p-6 text-sm text-muted-foreground lg:col-span-4"
              role={insightsError ? "alert" : undefined}
            >
              {insightsError ??
                (insightsLoading
                  ? "Loading public issue analytics..."
                  : "Public issue analytics are unavailable.")}
            </Card>
          )}
          <Card className="flex flex-col justify-center p-6 text-sm text-muted-foreground lg:col-span-8">
            <p className="font-semibold text-foreground">Data Scope Note</p>
            <p className="mt-1.5 leading-relaxed">
              Repository impact, freshness, language distribution, activity trends, and public
              issue totals are computed directly from connected GitHub data. Monthly PR merge
              duration and coding-hour distributions are only shown in demo mode because public
              API responses do not expose complete event-level timing history.
            </p>
          </Card>
        </div>
      )}
    </div>
  );
}
