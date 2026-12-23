import { useDashboardContext } from "@/components/dashboard/DashboardContext";
import { AchievementGrid } from "@/components/dashboard/profile/AchievementGrid";
import { ProfileHeroCard } from "@/components/dashboard/profile/ProfileHeroCard";
import { ProfileInsightsSection } from "@/components/dashboard/profile/ProfileInsightsSection";
import { RepoShowcaseGrid } from "@/components/dashboard/profile/RepoShowcaseGrid";
import { DashboardSkeleton } from "@/components/shared/DashboardSkeleton";
import { useGitHubUser } from "@/hooks/useGitHubUser";
import { computeProfileInsights, deriveMilestones } from "@/lib/developer-insights";
import { DEFAULT_USERNAME } from "@/lib/github";

export default function ProfilePage() {
  const { username, isDemoMode, sessionLoading } = useDashboardContext();
  const { user, repos, languages, achievements, streak, loading, error } =
    useGitHubUser(username || DEFAULT_USERNAME, isDemoMode, sessionLoading);

  if (loading) {
    return <DashboardSkeleton />;
  }
  if (error || !user) {
    return (
      <p role="alert" className="text-sm text-destructive">
        {error ?? "GitHub data is unavailable."}
      </p>
    );
  }

  const insights = computeProfileInsights(user, repos, languages);
  const displayAchievements =
    achievements.length > 0 ? achievements : deriveMilestones(user, repos, streak);
  const shareUrl = `${window.location.origin}/profile/${user.login}`;

  return (
    <div className="space-y-8 pb-12">
      <ProfileHeroCard
        user={user}
        streak={streak.currentStreak}
        totalStars={insights.totalStars}
        impactLabel={insights.impactLabel}
        shareUrl={shareUrl}
      />

      <ProfileInsightsSection
        insights={insights}
        streak={streak}
        repoCount={repos.length}
      />

      <AchievementGrid achievements={displayAchievements} />
      <RepoShowcaseGrid repos={repos} />
    </div>
  );
}
