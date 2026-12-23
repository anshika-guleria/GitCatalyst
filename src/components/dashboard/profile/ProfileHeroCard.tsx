import {
  AtSign,
  Building2,
  Calendar,
  Check,
  ExternalLink,
  Globe,
  MapPin,
  Pencil,
  Share2,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { accentStyles } from "@/lib/theme";
import type { GitHubUser } from "@/types/github";
import { cn } from "@/lib/utils";

interface ProfileHeroCardProps {
  user: GitHubUser;
  streak: number;
  totalStars: number;
  impactLabel: string;
  shareUrl: string;
}

export function ProfileHeroCard({
  user,
  streak,
  totalStars,
  impactLabel,
  shareUrl,
}: ProfileHeroCardProps) {
  const [copied, setCopied] = useState(false);
  const [editingStatus, setEditingStatus] = useState(false);
  const [customStatus, setCustomStatus] = useState(
    user.statusBadge || "Building open source tools"
  );

  const handleCopy = () => {
    void navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const normalizedBlog = user.blog
    ? /^https?:\/\//i.test(user.blog)
      ? user.blog
      : `https://${user.blog}`
    : null;

  const quickStats = [
    { label: "Followers", value: user.followers.toLocaleString(), accent: "pink" as const },
    { label: "Following", value: user.following.toLocaleString(), accent: "violet" as const },
    { label: "Total Stars", value: totalStars.toLocaleString(), accent: "warning" as const },
    { label: "Public Repos", value: user.public_repos.toLocaleString(), accent: "blue" as const },
    { label: "Active Streak", value: `${streak}d`, accent: "success" as const },
  ];

  return (
    <Card className="relative overflow-hidden p-6 sm:p-8">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-r from-accent-pink/12 via-accent-violet/12 to-accent-blue/12"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-accent-violet/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-start">
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          <div className="relative shrink-0">
            <img
              src={user.avatar_url}
              alt={user.name || user.login}
              className="h-24 w-24 rounded-2xl border-4 border-background object-cover shadow-md ring-2 ring-accent-violet/25 sm:h-28 sm:w-28"
            />
            <span
              className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full border-2 border-background bg-success"
              title="Active developer profile"
            />
          </div>

          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {user.name || user.login}
              </h1>
              <Badge variant="pink" size="sm">
                @{user.login}
              </Badge>
              <Badge variant="default" size="sm">
                {impactLabel}
              </Badge>
            </div>

            {user.bio && (
              <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
                {user.bio}
              </p>
            )}

            {/* Inline editable status pill */}
            <div>
              {editingStatus ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setEditingStatus(false);
                  }}
                  className="inline-flex items-center gap-1.5"
                >
                  <input
                    autoFocus
                    type="text"
                    value={customStatus}
                    onChange={(e) => setCustomStatus(e.target.value)}
                    onBlur={() => setEditingStatus(false)}
                    maxLength={48}
                    aria-label="Developer status"
                    className="h-7 w-64 rounded-full border border-accent-violet/50 bg-background px-3 text-xs font-medium text-foreground outline-none ring-2 ring-accent-violet/15"
                  />
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setEditingStatus(true)}
                  className="group inline-flex items-center gap-2 rounded-full border border-border bg-muted/40 px-3 py-1 text-xs font-medium text-foreground transition-colors hover:border-accent-violet/40 hover:bg-muted/70"
                >
                  <span className="h-2 w-2 rounded-full bg-accent-pink" />
                  <span>{customStatus || "Set a developer status"}</span>
                  <Pencil className="h-3 w-3 text-muted-foreground opacity-70 transition-opacity group-hover:opacity-100" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-0.5 text-xs text-muted-foreground">
              {user.location && (
                <span className="flex items-center gap-1.5 font-medium">
                  <MapPin className={cn("h-3.5 w-3.5", accentStyles.pink.icon)} />
                  {user.location}
                </span>
              )}
              {user.company && (
                <span className="flex items-center gap-1.5 font-medium">
                  <Building2 className={cn("h-3.5 w-3.5", accentStyles.blue.icon)} />
                  {user.company}
                </span>
              )}
              {normalizedBlog && (
                <a
                  href={normalizedBlog}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 font-medium transition-colors hover:text-foreground"
                >
                  <Globe className={cn("h-3.5 w-3.5", accentStyles.success.icon)} />
                  {user.blog?.replace(/^https?:\/\//i, "")}
                </a>
              )}
              {user.twitter_username && (
                <a
                  href={`https://x.com/${encodeURIComponent(user.twitter_username)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 font-medium transition-colors hover:text-foreground"
                >
                  <AtSign className={cn("h-3.5 w-3.5", accentStyles.cyan.icon)} />
                  {user.twitter_username}
                </a>
              )}
              <span className="flex items-center gap-1.5 font-medium">
                <Calendar className={cn("h-3.5 w-3.5", accentStyles.violet.icon)} />
                Joined {new Date(user.created_at).getFullYear()}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 lg:pt-1">
          <Link to="/widgets">
            <Button variant="outline" size="sm" className="gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-accent-pink" />
              README Card
            </Button>
          </Link>
          <Button variant="outline" size="sm" onClick={handleCopy} className="gap-1.5">
            {copied ? (
              <Check className="h-3.5 w-3.5 text-success" />
            ) : (
              <Share2 className="h-3.5 w-3.5" />
            )}
            {copied ? "Copied!" : "Share"}
          </Button>
          <a href={user.html_url} target="_blank" rel="noreferrer">
            <Button variant="gradient" size="sm" className="gap-1.5">
              GitHub
              <ExternalLink className="h-3.5 w-3.5" />
            </Button>
          </a>
        </div>
      </div>

      <div className="relative z-10 mt-7 grid grid-cols-2 gap-3 border-t border-border/70 pt-6 sm:grid-cols-3 lg:grid-cols-5">
        {quickStats.map((stat) => {
          const styles = accentStyles[stat.accent];
          return (
            <div
              key={stat.label}
              className={cn(
                "rounded-2xl border p-3.5 text-center transition-colors",
                styles.bg,
                styles.border
              )}
            >
              <div className={cn("text-xl font-bold tabular-nums sm:text-2xl", styles.text)}>
                {stat.value}
              </div>
              <p className="mt-0.5 text-[11px] font-semibold text-muted-foreground">
                {stat.label}
              </p>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
