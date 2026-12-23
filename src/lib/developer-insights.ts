import { getLanguageColor } from "@/lib/language-colors";
import type {
  Achievement,
  CommitActivity,
  ContributionStreak,
  GitHubRepo,
  GitHubUser,
  LanguageStat,
} from "@/types/github";

export interface ProfileInsights {
  totalStars: number;
  totalForks: number;
  totalOpenIssues: number;
  avgStarsPerRepo: number;
  followerRatio: string;
  accountAgeYears: number;
  activeRepos90d: number;
  activeRepoRate: number;
  uniqueTopicsCount: number;
  topTopics: { topic: string; count: number }[];
  mostStarredRepo: GitHubRepo | null;
  mostRecentRepo: GitHubRepo | null;
  impactLabel: string;
  languageShares: { name: string; count: number; percentage: number; color: string }[];
}

export interface RepoImpactPoint {
  name: string;
  fullName: string;
  stars: number;
  forks: number;
  language: string;
}

export interface RepoFreshnessPoint {
  bucket: string;
  count: number;
  percentage: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function formatRelativeDate(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  if (Number.isNaN(diffMs) || diffMs < 0) return "recently";
  const days = Math.floor(diffMs / DAY_MS);
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  const years = Math.floor(months / 12);
  return `${years}y ago`;
}

export function computeProfileInsights(
  user: GitHubUser,
  repos: GitHubRepo[],
  languages: LanguageStat[]
): ProfileInsights {
  const now = Date.now();
  const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
  const totalForks = repos.reduce((sum, repo) => sum + repo.forks_count, 0);
  const totalOpenIssues = repos.reduce((sum, repo) => sum + repo.open_issues_count, 0);
  const avgStarsPerRepo = repos.length ? totalStars / repos.length : 0;

  const ratioValue =
    user.following > 0 ? user.followers / user.following : user.followers > 0 ? user.followers : 0;
  const followerRatio =
    user.following === 0 && user.followers > 0
      ? `${user.followers.toLocaleString()}:0`
      : `${ratioValue >= 10 ? ratioValue.toFixed(0) : ratioValue.toFixed(1)}×`;

  const createdYear = new Date(user.created_at).getTime();
  const accountAgeYears = Number.isNaN(createdYear)
    ? 0
    : Math.max(1, Math.floor((now - createdYear) / (365.25 * DAY_MS)));

  const activeRepos90d = repos.filter(
    (repo) => now - new Date(repo.updated_at).getTime() <= 90 * DAY_MS
  ).length;
  const activeRepoRate = repos.length ? Math.round((activeRepos90d / repos.length) * 100) : 0;

  const topicCounts = new Map<string, number>();
  for (const repo of repos) {
    for (const topic of repo.topics) {
      topicCounts.set(topic, (topicCounts.get(topic) ?? 0) + 1);
    }
  }
  const topTopics = [...topicCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([topic, count]) => ({ topic, count }));

  const mostStarredRepo = repos.length
    ? [...repos].sort((a, b) => b.stargazers_count - a.stargazers_count)[0]
    : null;
  const mostRecentRepo = repos.length
    ? [...repos].sort(
        (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      )[0]
    : null;

  const impactScore = totalStars + user.followers * 2 + totalForks * 3;
  const impactLabel =
    impactScore >= 5000
      ? "High Impact"
      : impactScore >= 1000
        ? "Established"
        : impactScore >= 200
          ? "Rising"
          : "Emerging";

  const languageCounts = new Map<string, number>();
  for (const repo of repos) {
    if (repo.language) {
      languageCounts.set(repo.language, (languageCounts.get(repo.language) ?? 0) + 1);
    }
  }
  const taggedTotal = [...languageCounts.values()].reduce((sum, count) => sum + count, 0);
  const languageShares =
    languages.length > 0
      ? languages.slice(0, 5).map((lang) => ({
          name: lang.name,
          count: languageCounts.get(lang.name) ?? 0,
          percentage: Math.round(lang.percentage),
          color: lang.color || getLanguageColor(lang.name),
        }))
      : [...languageCounts.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([name, count]) => ({
            name,
            count,
            percentage: taggedTotal ? Math.round((count / taggedTotal) * 100) : 0,
            color: getLanguageColor(name),
          }));

  return {
    totalStars,
    totalForks,
    totalOpenIssues,
    avgStarsPerRepo,
    followerRatio,
    accountAgeYears,
    activeRepos90d,
    activeRepoRate,
    uniqueTopicsCount: topicCounts.size,
    topTopics,
    mostStarredRepo,
    mostRecentRepo,
    impactLabel,
    languageShares,
  };
}

export function computeTopReposImpact(repos: GitHubRepo[], limit = 6): RepoImpactPoint[] {
  return [...repos]
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, limit)
    .map((repo) => ({
      name: repo.name.length > 14 ? `${repo.name.slice(0, 13)}…` : repo.name,
      fullName: repo.name,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      language: repo.language ?? "Other",
    }));
}

export function computeRepoFreshness(repos: GitHubRepo[]): RepoFreshnessPoint[] {
  const now = Date.now();
  const counts = {
    "Last 30d": 0,
    "1–3 mo": 0,
    "3–12 mo": 0,
    "1y+": 0,
  };

  for (const repo of repos) {
    const days = (now - new Date(repo.updated_at).getTime()) / DAY_MS;
    if (days <= 30) counts["Last 30d"] += 1;
    else if (days <= 90) counts["1–3 mo"] += 1;
    else if (days <= 365) counts["3–12 mo"] += 1;
    else counts["1y+"] += 1;
  }

  return Object.entries(counts).map(([bucket, count]) => ({
    bucket,
    count,
    percentage: repos.length ? Math.round((count / repos.length) * 100) : 0,
  }));
}

export function deriveMilestones(
  user: GitHubUser,
  repos: GitHubRepo[],
  streak: ContributionStreak
): Achievement[] {
  const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
  const languageCount = new Set(repos.map((repo) => repo.language).filter(Boolean)).size;

  return [
    {
      id: "first-repo",
      title: "Open Source Shipper",
      description: `${user.public_repos.toLocaleString()} public repositories published`,
      iconName: "Code2",
      unlocked: user.public_repos >= 10,
      progress: Math.min(100, Math.round((user.public_repos / 10) * 100)),
      tier: "silver",
      cuteTag: user.public_repos >= 10 ? "Unlocked" : `${user.public_repos}/10`,
    },
    {
      id: "star-collector",
      title: "Star Collector",
      description: `${totalStars.toLocaleString()} stars across loaded repositories`,
      iconName: "Star",
      unlocked: totalStars >= 100,
      progress: Math.min(100, Math.round((totalStars / 100) * 100)),
      tier: "gold",
      cuteTag: totalStars >= 100 ? "Unlocked" : `${totalStars}/100`,
    },
    {
      id: "community",
      title: "Community Builder",
      description: `${user.followers.toLocaleString()} developers following your work`,
      iconName: "GitPullRequest",
      unlocked: user.followers >= 100,
      progress: Math.min(100, Math.round((user.followers / 100) * 100)),
      tier: "kawaii",
      cuteTag: user.followers >= 100 ? "Unlocked" : `${user.followers}/100`,
    },
    {
      id: "streak-polyglot",
      title: streak.currentStreak > 0 ? "Streak Keeper" : "Polyglot Coder",
      description:
        streak.currentStreak > 0
          ? `${streak.currentStreak}-day active streak tracked`
          : `${languageCount} distinct languages across repos`,
      iconName: "Flame",
      unlocked: streak.currentStreak >= 7 || languageCount >= 5,
      progress:
        streak.currentStreak > 0
          ? Math.min(100, Math.round((streak.currentStreak / 7) * 100))
          : Math.min(100, Math.round((languageCount / 5) * 100)),
      tier: "platinum",
      cuteTag:
        streak.currentStreak >= 7 || languageCount >= 5 ? "Unlocked" : "In progress",
    },
  ];
}

export function summarizeActivity(activity: CommitActivity[]) {
  const totalCommits = activity.reduce((sum, item) => sum + item.commits, 0);
  const totalPrs = activity.reduce((sum, item) => sum + item.prs, 0);
  const totalIssues = activity.reduce((sum, item) => sum + item.issues, 0);
  const peakDay = activity.length
    ? [...activity].sort((a, b) => b.commits - a.commits)[0]
    : null;
  return { totalCommits, totalPrs, totalIssues, peakDay };
}
