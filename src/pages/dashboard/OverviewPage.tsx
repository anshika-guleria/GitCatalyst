
import { useGitHubUser } from "@/hooks/useGitHubUser";
import { DEFAULT_USERNAME } from "@/lib/github";
import { DashboardSkeleton } from "@/components/shared/DashboardSkeleton";
import { OverviewHeader } from "@/components/dashboard/overview/OverviewHeader";
import { OverviewStatsGrid } from "@/components/dashboard/overview/OverviewStatsGrid";
import { ContributionVelocityChart } from "@/components/dashboard/overview/ContributionVelocityChart";
import { LanguageBreakdownChart } from "@/components/dashboard/overview/LanguageBreakdownChart";
import { RepositoryTable } from "@/components/dashboard/overview/RepositoryTable";
import { useDashboardContext } from "@/components/dashboard/DashboardContext";
import { useGitHubPublicInsights } from "@/hooks/useGitHubPublicInsights";

export default function OverviewPage() {
  const { username, isDemoMode, sessionLoading } = useDashboardContext();
  const { user, repos, languages, activity, streak, loading, error } =
    useGitHubUser(username || DEFAULT_USERNAME, isDemoMode, sessionLoading);
  const {
    insights,
    loading: insightsLoading,
    error: insightsError,
  } = useGitHubPublicInsights(username || DEFAULT_USERNAME, isDemoMode, sessionLoading);

  if (loading) {
    return <DashboardSkeleton />;
  }
  if (error || !user) {
    return <p role="alert" className="text-sm text-destructive">{error ?? "GitHub data is unavailable."}</p>;
  }

  const totalStars = repos.reduce((acc, r) => acc + r.stargazers_count, 0);

  return (
    <div className="space-y-8 pb-12">
      <OverviewHeader
        userName={user.name}
        userLogin={user.login}
        githubUrl={user.html_url}
      />

      <OverviewStatsGrid
        isDemoMode={isDemoMode}
        totalContributions={streak.totalContributions}
        currentStreak={streak.currentStreak}
        longestStreak={streak.longestStreak}
        totalStars={totalStars}
        pullRequestsMerged={insights?.mergedPullRequests ?? null}
        pullRequestsLoading={insightsLoading}
        pullRequestsError={insightsError}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <ContributionVelocityChart data={activity} isDemoMode={isDemoMode} />
        <LanguageBreakdownChart languages={languages} />
      </div>

      <RepositoryTable repos={repos} />
    </div>
  );
}
