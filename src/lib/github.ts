import {
  Achievement,
  CommitActivity,
  ContributionStreak,
  GitHubRepo,
  GitHubPublicInsights,
  GitHubUser,
  LanguageStat,
  SkillRadarMetric,
} from "@/types/github";
import { brandColors, chartPalette } from "@/lib/theme";

export const DEFAULT_USERNAME = "anshika-guleria";

export class GitHubApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
    this.name = "GitHubApiError";
  }
}

// Mock Fallback Data generator for rich offline / demo experience
export function getMockUser(username: string = DEFAULT_USERNAME): GitHubUser {
  const normalizedUsername = username.toLowerCase();
  const isDefault = normalizedUsername === DEFAULT_USERNAME.toLowerCase() || normalizedUsername === "anshika";
  const isTorvalds = normalizedUsername === "torvalds";
  const nameSeed = Array.from(normalizedUsername).reduce((total, character) => total + character.charCodeAt(0), 0);
  return {
    login: username,
    name: isDefault ? "Anshika Guleria ✨" : `${username.charAt(0).toUpperCase() + username.slice(1)}`,
    avatar_url: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=180&auto=format&fit=crop&q=80`,
    html_url: `https://github.com/${username}`,
    bio: isDefault
      ? "Crafting elegant open-source tools & cute UI dashboards 🌸 | Coffee to Code ☕"
      : `Open source developer building high-performance web systems with passion 💖`,
    company: "@GitCatalyst ✨",
    location: "San Francisco, CA 🌿",
    blog: "https://gitcatalyst.app",
    twitter_username: username,
    public_repos: isDefault ? 42 : isTorvalds ? 12 : Math.max(5, nameSeed % 80),
    public_gists: isDefault ? 14 : Math.max(2, nameSeed % 30),
    followers: isDefault ? 1280 : isTorvalds ? 215000 : Math.max(60, (nameSeed * 7) % 4000),
    following: isDefault ? 340 : isTorvalds ? 0 : Math.max(10, (nameSeed * 3) % 700),
    created_at: "2021-03-15T10:00:00Z",
    statusBadge: "Coding with 💖 & Matcha",
    moodEmoji: "✨",
  };
}

export function getMockRepos(username: string = DEFAULT_USERNAME): GitHubRepo[] {
  const repos: GitHubRepo[] = [
    {
      id: 101,
      name: "git-catalyst",
      full_name: `${username}/git-catalyst`,
      description: "Modern GitHub analytics platform & cute customizable README cards generator 💖",
      html_url: `https://github.com/${username}/git-catalyst`,
      stargazers_count: 2340,
      forks_count: 312,
      open_issues_count: 8,
      language: "TypeScript",
      updated_at: new Date(Date.now() - 3600000 * 4).toISOString(),
      topics: ["github-api", "analytics", "readme-widgets", "vite", "tailwindcss", "kawaii-ui"],
      fork: false,
      size: 4200,
    },
    {
      id: 102,
      name: "pastel-ui-kit",
      full_name: `${username}/pastel-ui-kit`,
      description: "Charming, accessible React 19 UI component library with pastel aesthetic ✨",
      html_url: `https://github.com/${username}/pastel-ui-kit`,
      stargazers_count: 1890,
      forks_count: 145,
      open_issues_count: 3,
      language: "TypeScript",
      updated_at: new Date(Date.now() - 3600000 * 28).toISOString(),
      topics: ["react", "components", "accessibility", "pastel-theme"],
      fork: false,
      size: 8900,
    },
    {
      id: 103,
      name: "fast-kv-store",
      full_name: `${username}/fast-kv-store`,
      description: "Embedded zero-dependency distributed key-value storage engine written in Rust 🦀",
      html_url: `https://github.com/${username}/fast-kv-store`,
      stargazers_count: 940,
      forks_count: 87,
      open_issues_count: 2,
      language: "Rust",
      updated_at: new Date(Date.now() - 3600000 * 72).toISOString(),
      topics: ["rust", "database", "kv-store", "storage"],
      fork: false,
      size: 15400,
    },
    {
      id: 104,
      name: "dev-insights-cli",
      full_name: `${username}/dev-insights-cli`,
      description: "CLI utility for extracting developer productivity velocity and git commit metrics 🚀",
      html_url: `https://github.com/${username}/dev-insights-cli`,
      stargazers_count: 512,
      forks_count: 42,
      open_issues_count: 1,
      language: "Go",
      updated_at: new Date(Date.now() - 3600000 * 120).toISOString(),
      topics: ["cli", "go", "git", "metrics"],
      fork: false,
      size: 2300,
    },
  ];

  const normalizedUsername = username.toLowerCase();
  if (normalizedUsername === DEFAULT_USERNAME.toLowerCase() || normalizedUsername === "anshika") {
    return repos;
  }

  const isTorvalds = normalizedUsername === "torvalds";
  const nameSeed = Array.from(normalizedUsername).reduce((total, character) => total + character.charCodeAt(0), 0);
  const starCounts = isTorvalds
    ? [180000, 3000, 1200, 800]
    : repos.map((_, index) => Math.max(1, ((nameSeed + index * 73) * 13) % 1200));
  const repositoryNames = isTorvalds
    ? ["linux", "perf", "git", "subsurface"]
    : repos.map((repo) => repo.name);

  return repos.map((repo, index) => ({
    ...repo,
    name: repositoryNames[index],
    full_name: `${username}/${repositoryNames[index]}`,
    html_url: `https://github.com/${username}/${repositoryNames[index]}`,
    stargazers_count: starCounts[index],
  }));
}

export function getMockLanguageStats(): LanguageStat[] {
  return [
    { name: "TypeScript", bytes: 485000, percentage: 48.5, color: chartPalette[0] },
    { name: "CSS / Styled", bytes: 240000, percentage: 24.0, color: chartPalette[1] },
    { name: "Rust", bytes: 145000, percentage: 14.5, color: brandColors.warning },
    { name: "Go", bytes: 85000, percentage: 8.5, color: chartPalette[3] },
    { name: "Python", bytes: 45000, percentage: 4.5, color: chartPalette[4] },
  ];
}

export function getMockCommitActivity(): CommitActivity[] {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() - (6 - index));
    return {
      day: date.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" }),
      date: date.toISOString().slice(0, 10),
      commits: [32, 48, 64, 42, 85, 92, 54][index],
      prs: [3, 5, 2, 8, 6, 4, 2][index],
      issues: [1, 3, 0, 2, 4, 1, 0][index],
    };
  });
}

export function getMockStreak(): ContributionStreak {
  const end = new Date();
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - 185);
  return {
    currentStreak: 186,
    longestStreak: 214,
    totalContributions: 2480,
    streakStart: start.toISOString().slice(0, 10),
    streakEnd: end.toISOString().slice(0, 10),
  };
}

export function getMockAchievements(): Achievement[] {
  return [
    {
      id: "1",
      title: "Streak Titan 🔥",
      description: "Maintained an active GitHub contribution streak for over 100 consecutive days.",
      iconName: "Flame",
      unlocked: true,
      progress: 100,
      tier: "kawaii",
      cuteTag: "Level MAX ⭐",
    },
    {
      id: "2",
      title: "Polyglot Wizard 🌸",
      description: "Authored production code in 5+ distinct programming languages.",
      iconName: "Code2",
      unlocked: true,
      progress: 100,
      tier: "kawaii",
      cuteTag: "Mastery ✨",
    },
    {
      id: "3",
      title: "Star Magnet 🌟",
      description: "Accumulated over 2,300 total stargazers across public open-source repos.",
      iconName: "Star",
      unlocked: true,
      progress: 85,
      tier: "gold",
      cuteTag: "Superstar 💖",
    },
    {
      id: "4",
      title: "PR Machine 🚀",
      description: "Merged more than 300 pull requests with 98% review approval rate.",
      iconName: "GitPullRequest",
      unlocked: true,
      progress: 95,
      tier: "platinum",
      cuteTag: "Speedy ⚡",
    },
  ];
}

export function getMockRadarSkills(): SkillRadarMetric[] {
  return [
    { subject: "Code Velocity", score: 92, fullMark: 100, description: "Daily commit & lines written rate" },
    { subject: "PR Reviews", score: 88, fullMark: 100, description: "Community code review turnaround time" },
    { subject: "Issue Resolution", score: 95, fullMark: 100, description: "Closed vs open issue ratio" },
    { subject: "Star Magnetism", score: 82, fullMark: 100, description: "Repository star growth momentum" },
    { subject: "Ecosystem Range", score: 90, fullMark: 100, description: "Diversity of languages & frameworks" },
    { subject: "Streak Discipline", score: 98, fullMark: 100, description: "Consistency of daily contributions" },
  ];
}

export async function fetchGitHubUser(username: string, patToken?: string): Promise<GitHubUser> {
  const headers: Record<string, string> = { Accept: "application/vnd.github+json" };
  if (patToken) headers.Authorization = `Bearer ${patToken}`;
  const res = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
    headers,
  });
  if (!res.ok) {
    throw new GitHubApiError("GitHub profile request failed", res.status);
  }
  const data = await res.json();
  return {
    login: data.login,
    name: data.name || data.login,
    avatar_url: data.avatar_url,
    html_url: data.html_url,
    bio: data.bio,
    company: data.company,
    location: data.location,
    blog: data.blog,
    twitter_username: data.twitter_username,
    public_repos: data.public_repos,
    public_gists: data.public_gists,
    followers: data.followers,
    following: data.following,
    created_at: data.created_at,
  };
}

export async function fetchGitHubRepos(username: string, patToken?: string): Promise<GitHubRepo[]> {
  const headers: Record<string, string> = { Accept: "application/vnd.github+json" };
  if (patToken) headers.Authorization = `Bearer ${patToken}`;

  const res = await fetch(
    `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`,
    { headers }
  );
  if (!res.ok) {
    throw new GitHubApiError("GitHub repositories request failed", res.status);
  }
  const repos = await res.json();
  return repos
    .filter((repo: { fork: boolean }) => !repo.fork)
    .map((repo: Record<string, unknown>): GitHubRepo => ({
      id: Number(repo.id),
      name: String(repo.name),
      full_name: String(repo.full_name),
      description: typeof repo.description === "string" ? repo.description : null,
      html_url: String(repo.html_url),
      stargazers_count: Number(repo.stargazers_count ?? 0),
      forks_count: Number(repo.forks_count ?? 0),
      open_issues_count: Number(repo.open_issues_count ?? 0),
      language: typeof repo.language === "string" ? repo.language : null,
      updated_at: String(repo.updated_at),
      topics: Array.isArray(repo.topics) ? repo.topics.map(String) : [],
      fork: Boolean(repo.fork),
      size: Number(repo.size ?? 0),
    }));
}

export async function fetchGitHubLanguages(
  username: string,
  repos: GitHubRepo[],
  patToken?: string
): Promise<LanguageStat[]> {
  const headers: Record<string, string> = { Accept: "application/vnd.github+json" };
  if (patToken) headers.Authorization = `Bearer ${patToken}`;

  const totals = new Map<string, number>();
  await Promise.all(
    repos.slice(0, 20).map(async (repo) => {
      const res = await fetch(
        `https://api.github.com/repos/${encodeURIComponent(username)}/${encodeURIComponent(repo.name)}/languages`,
        { headers }
      );
      if (!res.ok) {
        throw new GitHubApiError("GitHub language request failed", res.status);
      }
      const languages = await res.json();
      for (const [language, bytes] of Object.entries(languages)) {
        totals.set(language, (totals.get(language) ?? 0) + Number(bytes));
      }
    })
  );

  const totalBytes = Array.from(totals.values()).reduce((sum, bytes) => sum + bytes, 0);
  if (!totalBytes) return [];
  return Array.from(totals.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, bytes], index) => ({
      name,
      bytes,
      percentage: Number(((bytes / totalBytes) * 100).toFixed(1)),
      color: chartPalette[index % chartPalette.length],
    }));
}

export async function fetchContributionStats(
  username: string,
  patToken?: string
): Promise<{ activity: CommitActivity[]; streak: ContributionStreak }> {
  const now = new Date();
  if (!patToken) {
    const activity = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(now);
      date.setUTCDate(date.getUTCDate() - (6 - index));
      return {
        day: date.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" }),
        date: date.toISOString().slice(0, 10),
        commits: 0,
        prs: 0,
        issues: 0,
      };
    });
    return {
      activity,
      streak: {
        currentStreak: 0,
        longestStreak: 0,
        totalContributions: 0,
        streakStart: "",
        streakEnd: "",
      },
    };
  }

  const from = new Date(now);
  from.setUTCFullYear(from.getUTCFullYear() - 1);
  const query = `
    query($login: String!, $from: DateTime!, $to: DateTime!) {
      user(login: $login) {
        contributionsCollection(from: $from, to: $to) {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
              }
            }
          }
        }
      }
    }
  `;

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${patToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query,
      variables: { login: username, from: from.toISOString(), to: now.toISOString() },
    }),
  });
  if (!res.ok) {
    throw new GitHubApiError("GitHub contribution request failed", res.status);
  }
  const payload = await res.json();
  if (payload.errors?.length) throw new Error("GitHub contribution request was rejected");
  const calendar = payload.data?.user?.contributionsCollection?.contributionCalendar;
  if (!calendar) throw new Error("GitHub contribution data was unavailable");

  const days = calendar.weeks.flatMap(
    (week: { contributionDays: Array<{ date: string; contributionCount: number }> }) =>
      week.contributionDays
  ) as Array<{ date: string; contributionCount: number }>;
  let longestStreak = 0;
  let running = 0;
  let streakStart = "";
  let streakEnd = "";
  for (const day of days) {
    if (day.contributionCount > 0) {
      running += 1;
      longestStreak = Math.max(longestStreak, running);
      if (!streakStart) streakStart = day.date;
      streakEnd = day.date;
    } else {
      running = 0;
      streakStart = "";
    }
  }
  const currentStreak = running;
  const activity = days.slice(-7).map((day) => ({
    day: new Date(`${day.date}T00:00:00Z`).toLocaleDateString("en-US", {
      weekday: "short",
      timeZone: "UTC",
    }),
    date: day.date,
    commits: 0,
    prs: 0,
    issues: 0,
    contributionCount: day.contributionCount,
  }));
  return {
    activity,
    streak: {
      currentStreak,
      longestStreak,
      totalContributions: Number(calendar.totalContributions ?? 0),
      streakStart,
      streakEnd,
    },
  };
}

async function fetchPublicSearchCount(username: string, qualifiers: string): Promise<number> {
  const query = new URLSearchParams({
    q: `author:${username} ${qualifiers}`,
    per_page: "1",
  });
  const response = await fetch(`https://api.github.com/search/issues?${query}`, {
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "GitCatalyst",
    },
  });
  if (!response.ok) {
    throw new GitHubApiError("GitHub public analytics search failed", response.status);
  }

  const result: unknown = await response.json();
  if (
    typeof result !== "object" ||
    result === null ||
    !("total_count" in result) ||
    typeof result.total_count !== "number" ||
    !Number.isSafeInteger(result.total_count) ||
    result.total_count < 0 ||
    !("incomplete_results" in result) ||
    result.incomplete_results !== false
  ) {
    throw new Error("GitHub returned incomplete or invalid public analytics data");
  }

  return result.total_count;
}

export async function fetchGitHubPublicInsights(
  username: string
): Promise<GitHubPublicInsights> {
  const [mergedPullRequests, openIssues, closedIssues] = await Promise.all([
    fetchPublicSearchCount(username, "is:pr is:merged"),
    fetchPublicSearchCount(username, "is:issue is:open"),
    fetchPublicSearchCount(username, "is:issue is:closed"),
  ]);

  return { mergedPullRequests, openIssues, closedIssues };
}
