
import {
  ArrowLeftRight,
  Crown,
  GitCompare,
  Search,
} from "lucide-react";
import { useEffect, useState } from "react";

import { PageHeader } from "@/components/shared/PageHeader";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { DEFAULT_USERNAME } from "@/lib/github";
import { useGitHubUser } from "@/hooks/useGitHubUser";
import { useDashboardContext } from "@/components/dashboard/DashboardContext";

export default function ComparePage() {
  const { username, isAuthenticated, isDemoMode, sessionLoading } = useDashboardContext();
  const [user1, setUser1] = useState(DEFAULT_USERNAME);
  const [user2, setUser2] = useState("torvalds");
  const [comparing, setComparing] = useState(false);
  const [targets, setTargets] = useState<[string, string]>([DEFAULT_USERNAME, "torvalds"]);
  const firstUser = useGitHubUser(targets[0], isDemoMode, sessionLoading);
  const secondUser = useGitHubUser(targets[1], isDemoMode, sessionLoading);

  useEffect(() => {
    if (isAuthenticated && username && username !== targets[0] && targets[0] === DEFAULT_USERNAME) {
      setUser1(username);
      setTargets([username, targets[1]]);
    }
  }, [isAuthenticated, username, targets]);

  const handleCompare = () => {
    if (!user1.trim() || !user2.trim()) return;
    setTargets([user1.trim(), user2.trim()]);
    setComparing(true);
    setTimeout(() => setComparing(false), 200);
  };

  const comparisonMetrics = firstUser.user && secondUser.user
    ? createComparisonMetrics(firstUser, secondUser)
    : [];
  const comparisonError = firstUser.error ?? secondUser.error;

  return (
    <div className="space-y-8 pb-12">
      <PageHeader
        title="Developer & Repository Comparison"
        description="Compare GitHub users side-by-side on stars, commits, contribution velocity, and ecosystem stats."
        icon={ArrowLeftRight}
        accent="violet"
      />

      <Card className="p-6">
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-11">
          <div className="space-y-1.5 md:col-span-5">
            <label className="text-xs font-semibold text-muted-foreground">First Target</label>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                value={user1}
                onChange={(e) => setUser1(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-muted/30 pl-9 pr-3 text-xs font-medium text-foreground focus:border-accent-violet focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-center md:col-span-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-accent-violet/30 bg-accent-violet/10 text-xs font-bold text-accent-violet">
              VS
            </div>
          </div>

          <div className="space-y-1.5 md:col-span-5">
            <label className="text-xs font-semibold text-muted-foreground">Second Target</label>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                value={user2}
                onChange={(e) => setUser2(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-muted/30 pl-9 pr-3 text-xs font-medium text-foreground focus:border-accent-violet focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="mt-5 text-center">
          <Button
            variant="gradient"
            size="sm"
            onClick={handleCompare}
            disabled={comparing || !user1.trim() || !user2.trim()}
            className="gap-2 px-8"
          >
            <GitCompare className="h-4 w-4" />
            Run Head-to-Head Analysis
          </Button>
        </div>
      </Card>

      {firstUser.loading || secondUser.loading ? (
        <p role="status" className="text-sm text-muted-foreground">Loading GitHub profiles...</p>
      ) : comparisonError ? (
        <p role="alert" className="text-sm text-destructive">{comparisonError}</p>
      ) : firstUser.user && secondUser.user ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <CompareUserCard
            username={firstUser.user.login}
            badgeLabel="Target 1"
            badgeVariant="default"
            borderAccent="violet"
            winnerSide={1}
            metrics={comparisonMetrics}
          />
          <CompareUserCard
            username={secondUser.user.login}
            badgeLabel="Target 2"
            badgeVariant="blue"
            borderAccent="blue"
            winnerSide={2}
            metrics={comparisonMetrics}
          />
        </div>
      ) : (
        <p role="alert" className="text-sm text-destructive">Could not load both GitHub profiles.</p>
      )}
    </div>
  );
}

function createComparisonMetrics(
  firstUser: ReturnType<typeof useGitHubUser>,
  secondUser: ReturnType<typeof useGitHubUser>
) {
  if (!firstUser.user || !secondUser.user) return [];
  const firstStars = firstUser.repos.reduce((total, repo) => total + repo.stargazers_count, 0);
  const secondStars = secondUser.repos.reduce((total, repo) => total + repo.stargazers_count, 0);
  const firstAge = getAccountAge(firstUser.user.created_at);
  const secondAge = getAccountAge(secondUser.user.created_at);
  const winner = (first: number, second: number) => first === second ? 0 : first > second ? 1 : 2;
  return [
    { label: "Total Stars Earned", val1: firstStars, val2: secondStars, winner: winner(firstStars, secondStars) },
    { label: "Public Repositories", val1: firstUser.user.public_repos, val2: secondUser.user.public_repos, winner: winner(firstUser.user.public_repos, secondUser.user.public_repos) },
    { label: "Contribution Streak", val1: `${firstUser.streak.currentStreak} Days`, val2: `${secondUser.streak.currentStreak} Days`, winner: winner(firstUser.streak.currentStreak, secondUser.streak.currentStreak) },
    { label: "Followers Count", val1: firstUser.user.followers, val2: secondUser.user.followers, winner: winner(firstUser.user.followers, secondUser.user.followers) },
    { label: "Primary Ecosystem", val1: firstUser.languages[0]?.name ?? "-", val2: secondUser.languages[0]?.name ?? "-", winner: 0 },
    { label: "Account Age", val1: `${firstAge} Years`, val2: `${secondAge} Years`, winner: winner(firstAge, secondAge) },
  ];
}

function getAccountAge(createdAt: string) {
  const createdDate = new Date(createdAt);
  const now = new Date();
  const years = now.getFullYear() - createdDate.getFullYear();
  const beforeAnniversary =
    now.getMonth() < createdDate.getMonth() ||
    (now.getMonth() === createdDate.getMonth() && now.getDate() < createdDate.getDate());
  return Math.max(0, years - Number(beforeAnniversary));
}

function CompareUserCard({
  username,
  badgeLabel,
  badgeVariant,
  borderAccent,
  winnerSide,
  metrics,
}: {
  username: string;
  badgeLabel: string;
  badgeVariant: "default" | "blue";
  borderAccent: "violet" | "blue";
  winnerSide: 1 | 2;
  metrics: {
    label: string;
    val1: string | number;
    val2: string | number;
    winner: number;
  }[];
}) {
  const borderClass =
    borderAccent === "violet"
      ? "border-accent-violet/30"
      : "border-accent-blue/30";

  return (
    <Card className={cn("relative overflow-hidden p-6", borderClass)}>
      <div className="mb-4 flex items-center gap-3 border-b border-border pb-4">
        <UserAvatar name={username} size="lg" />
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
            @{username}
            <Badge variant={badgeVariant} size="sm">
              {badgeLabel}
            </Badge>
          </h2>
          <p className="text-xs text-muted-foreground">Comparison target profile</p>
        </div>
      </div>

      <div className="space-y-3 text-xs">
        {metrics.map((m) => {
          const isWinner = m.winner === winnerSide;
          const value = winnerSide === 1 ? m.val1 : m.val2;

          return (
            <div
              key={m.label}
              className={cn(
                "flex items-center justify-between rounded-xl border p-3",
                isWinner
                  ? "border-success/30 bg-success/10 font-bold text-foreground"
                  : "border-border/50 bg-muted/20 text-muted-foreground"
              )}
            >
              <span>{m.label}</span>
              <span className="flex items-center gap-1.5 font-semibold text-foreground">
                {isWinner && <Crown className="h-3.5 w-3.5 text-warning" />}
                {value}
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
