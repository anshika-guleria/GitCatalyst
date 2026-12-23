import { BookOpen, CircleDot, Clock, GitFork, Star } from "lucide-react";
import { useMemo, useState } from "react";

import { SectionTitle } from "@/components/shared/SectionTitle";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatRelativeDate } from "@/lib/developer-insights";
import { getLanguageColor } from "@/lib/language-colors";
import { accentHoverBorder, accentStyles } from "@/lib/theme";
import type { GitHubRepo } from "@/types/github";
import { cn } from "@/lib/utils";

type RepoSortKey = "stars" | "updated" | "forks";

interface RepoShowcaseGridProps {
  repos: GitHubRepo[];
}

export function RepoShowcaseGrid({ repos }: RepoShowcaseGridProps) {
  const [sortBy, setSortBy] = useState<RepoSortKey>("stars");

  const sortedRepos = useMemo(() => {
    const copy = [...repos];
    if (sortBy === "updated") {
      return copy.sort(
        (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      );
    }
    if (sortBy === "forks") {
      return copy.sort((a, b) => b.forks_count - a.forks_count);
    }
    return copy.sort((a, b) => b.stargazers_count - a.stargazers_count);
  }, [repos, sortBy]);

  const sortOptions: { id: RepoSortKey; label: string }[] = [
    { id: "stars", label: "Top Stars" },
    { id: "updated", label: "Recent" },
    { id: "forks", label: "Most Forked" },
  ];

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <SectionTitle
          title="Featured Repositories"
          description={`${repos.length} public ${repos.length === 1 ? "repository" : "repositories"} loaded`}
          icon={BookOpen}
          accent="violet"
          className="mb-0"
        />

        {repos.length > 1 && (
          <div className="inline-flex rounded-xl border border-border bg-muted/40 p-1">
            {sortOptions.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setSortBy(option.id)}
                className={cn(
                  "rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors",
                  sortBy === option.id
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {sortedRepos.length === 0 ? (
        <Card className="p-6 text-center text-sm text-muted-foreground">
          No public repositories found for this profile.
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {sortedRepos.slice(0, 8).map((repo) => {
            const extraTopics = Math.max(0, repo.topics.length - 4);
            return (
              <Card
                key={repo.id}
                className={cn(
                  "group flex flex-col justify-between p-5 transition-all",
                  accentHoverBorder.pink
                )}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <a
                      href={repo.html_url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex min-w-0 items-center gap-2 text-sm font-bold text-foreground transition-colors group-hover:text-accent-pink"
                    >
                      <BookOpen className={cn("h-4 w-4 shrink-0", accentStyles.pink.icon)} />
                      <span className="truncate">{repo.name}</span>
                    </a>
                    <span className="flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {formatRelativeDate(repo.updated_at)}
                    </span>
                  </div>

                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {repo.description || "No public description provided."}
                  </p>

                  {repo.topics.length > 0 && (
                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {repo.topics.slice(0, 4).map((topic) => (
                        <Badge key={topic} variant="pink" size="sm">
                          #{topic}
                        </Badge>
                      ))}
                      {extraTopics > 0 && (
                        <Badge variant="outline" size="sm">
                          +{extraTopics}
                        </Badge>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3.5 text-xs text-muted-foreground">
                  <div className="flex flex-wrap items-center gap-4">
                    {repo.language && (
                      <span className="flex items-center gap-1.5 font-semibold text-foreground">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: getLanguageColor(repo.language) }}
                        />
                        {repo.language}
                      </span>
                    )}
                    <span className="flex items-center gap-1 tabular-nums">
                      <Star className={cn("h-3.5 w-3.5", accentStyles.warning.icon)} />
                      {repo.stargazers_count.toLocaleString()}
                    </span>
                    <span className="flex items-center gap-1 tabular-nums">
                      <GitFork className={cn("h-3.5 w-3.5", accentStyles.blue.icon)} />
                      {repo.forks_count.toLocaleString()}
                    </span>
                    <span className="flex items-center gap-1 tabular-nums">
                      <CircleDot className={cn("h-3.5 w-3.5", accentStyles.success.icon)} />
                      {repo.open_issues_count.toLocaleString()}
                    </span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
