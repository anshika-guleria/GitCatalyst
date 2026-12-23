import {
  fetchGitHubRepos,
  fetchGitHubUser,
  getMockCommitActivity,
  GitHubApiError,
} from "@/lib/github";
import type {
  GitHubRepo,
  GitHubUser,
  WidgetIconStyle,
  WidgetSize,
} from "@/types/github";

import type { WidgetPalette } from "./svg/utils";

export interface GitHubPublicEvent {
  type: string;
  created_at: string;
  payload?: {
    action?: string;
    pull_request?: { merged?: boolean };
    demoCommits?: number;
    demoPullRequests?: number;
    demoIssues?: number;
  };
}

export interface WidgetSnapshot {
  profile: GitHubUser;
  repos: GitHubRepo[];
  events: GitHubPublicEvent[];
}

export interface RenderContext {
  rawUsername: string;
  profile: GitHubUser;
  repos: GitHubRepo[];
  events: GitHubPublicEvent[];
  statusText: string;
  p: WidgetPalette;
  hideBorder: boolean;
  size: WidgetSize;
  showIcons: boolean;
  iconStyle: WidgetIconStyle;
  isDemoPreview: boolean;
}

const widgetCache = new Map<
  string,
  { expiresAt: number; promise: Promise<WidgetSnapshot> }
>();
const widgetCacheTtl = 15 * 60 * 1000;

async function fetchPublicEvents(username: string, patToken?: string): Promise<GitHubPublicEvent[]> {
  const headers: Record<string, string> = { Accept: "application/vnd.github+json" };
  if (patToken) headers.Authorization = `Bearer ${patToken}`;
  const response = await fetch(
    `https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=100`,
    { headers }
  );
  if (!response.ok) {
    throw new GitHubApiError("GitHub public events request failed", response.status);
  }
  return response.json() as Promise<GitHubPublicEvent[]>;
}

export async function loadWidgetSnapshot(username: string): Promise<WidgetSnapshot> {
  const key = username.toLowerCase();
  const cached = widgetCache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.promise;

  const patToken = process.env.GITHUB_TOKEN;
  const promise = Promise.all([
    fetchGitHubUser(username, patToken),
    fetchGitHubRepos(username, patToken),
    fetchPublicEvents(username, patToken),
  ]).then(([profile, repos, events]) => ({ profile, repos, events }));

  if (widgetCache.size >= 256) {
    const firstKey = widgetCache.keys().next().value;
    if (firstKey) widgetCache.delete(firstKey);
  }
  widgetCache.set(key, { expiresAt: Date.now() + widgetCacheTtl, promise });

  try {
    return await promise;
  } catch (error) {
    if (widgetCache.get(key)?.promise === promise) widgetCache.delete(key);
    throw error;
  }
}

export function getDemoActivityEvents(): GitHubPublicEvent[] {
  return getMockCommitActivity().map((day) => ({
    type: "DemoActivity",
    created_at: `${day.date}T12:00:00Z`,
    payload: {
      demoCommits: day.commits,
      demoPullRequests: day.prs,
      demoIssues: day.issues,
    },
  }));
}
