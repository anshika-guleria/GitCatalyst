"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_USERNAME,
  getMockAchievements,
  getMockCommitActivity,
  getMockLanguageStats,
  getMockRadarSkills,
  getMockRepos,
  getMockStreak,
  getMockUser,
} from "@/lib/github";
import { Achievement, CommitActivity, ContributionStreak, GitHubRepo, GitHubUser, LanguageStat } from "@/types/github";
import type { SkillRadarMetric } from "@/types/github";
import { apiFetch } from "@/lib/api";

export function useGitHubUser(
  targetUsername: string = DEFAULT_USERNAME,
  isDemoMode = false,
  sessionLoading = false
) {
  const [user, setUser] = useState<GitHubUser | null>(null);
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [languages, setLanguages] = useState<LanguageStat[]>([]);
  const [activity, setActivity] = useState<CommitActivity[]>([]);
  const [streak, setStreak] = useState<ContributionStreak>({
    currentStreak: 0,
    longestStreak: 0,
    totalContributions: 0,
    streakStart: "",
    streakEnd: "",
  });
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [radarSkills, setRadarSkills] = useState<SkillRadarMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      if (sessionLoading) return;
      setLoading(true);
      setError(null);
      if (isDemoMode) {
        setUser(getMockUser(targetUsername));
        setRepos(getMockRepos(targetUsername));
        setLanguages(getMockLanguageStats());
        setActivity(getMockCommitActivity());
        setStreak(getMockStreak());
        setAchievements(getMockAchievements());
        setRadarSkills(getMockRadarSkills());
        setIsDemo(true);
        setLoading(false);
        return;
      }

      try {
        const res = await apiFetch(`/api/github/${encodeURIComponent(targetUsername)}`, {
          cache: "no-store",
        });
        if (!res.ok) {
          const payload = await res.json().catch(() => null);
          const requestError = new Error(payload?.error || "Unable to load GitHub data");
          if (res.status >= 500 || res.status === 429) {
            requestError.name = "BackendUnavailableError";
          }
          throw requestError;
        }
        const data = await res.json();
        if (isMounted) {
          setUser(data.user);
          setRepos(data.repos);
          setLanguages(data.languages);
          setActivity(data.activity);
          setStreak(data.streak);
          setAchievements(data.achievements);
          setRadarSkills(data.radarSkills ?? []);
          setIsDemo(false);
        }
      } catch (loadError) {
        if (isMounted) {
          setError(loadError instanceof Error ? loadError.message : "Unable to load GitHub data");
          setIsDemo(false);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadData();
    return () => {
      isMounted = false;
    };
  }, [targetUsername, isDemoMode, sessionLoading]);

  return {
    user,
    repos,
    languages,
    activity,
    streak,
    achievements,
    radarSkills,
    loading,
    error,
    isDemo,
  };
}
