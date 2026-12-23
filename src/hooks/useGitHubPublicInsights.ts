import { useEffect, useState } from "react";

import { apiFetch } from "@/lib/api";
import type { GitHubPublicInsights } from "@/types/github";

const demoInsights: GitHubPublicInsights = {
  mergedPullRequests: 312,
  openIssues: 8,
  closedIssues: 216,
};

function isGitHubPublicInsights(value: unknown): value is GitHubPublicInsights {
  if (typeof value !== "object" || value === null) return false;
  return (
    "mergedPullRequests" in value &&
    typeof value.mergedPullRequests === "number" &&
    Number.isSafeInteger(value.mergedPullRequests) &&
    "openIssues" in value &&
    typeof value.openIssues === "number" &&
    Number.isSafeInteger(value.openIssues) &&
    "closedIssues" in value &&
    typeof value.closedIssues === "number" &&
    Number.isSafeInteger(value.closedIssues)
  );
}

export function useGitHubPublicInsights(
  username: string,
  isDemoMode = false,
  sessionLoading = false
) {
  const [insights, setInsights] = useState<GitHubPublicInsights | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    if (sessionLoading) {
      setInsights(null);
      setError(null);
      setLoading(true);
      return () => {
        isMounted = false;
      };
    }

    if (isDemoMode) {
      setInsights(demoInsights);
      setError(null);
      setLoading(false);
      return () => {
        isMounted = false;
      };
    }

    setInsights(null);
    setError(null);
    setLoading(true);

    async function loadInsights() {
      try {
        const response = await apiFetch(
          `/api/github/${encodeURIComponent(username)}/insights`,
          { cache: "no-store" }
        );
        const payload: unknown = await response.json().catch(() => null);
        if (!response.ok) {
          const message =
            typeof payload === "object" &&
            payload !== null &&
            "error" in payload &&
            typeof payload.error === "string"
              ? payload.error
              : "Unable to load GitHub public insights";
          throw new Error(message);
        }
        if (!isGitHubPublicInsights(payload)) {
          throw new Error("GitHub returned invalid public insights");
        }
        if (isMounted) setInsights(payload);
      } catch (loadError) {
        if (isMounted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load GitHub public insights"
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    void loadInsights();
    return () => {
      isMounted = false;
    };
  }, [username, isDemoMode, sessionLoading]);

  return { insights, loading, error };
}
