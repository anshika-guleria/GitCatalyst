import { TrendingUp } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { ChartCardHeader } from "@/components/shared/ChartCardHeader";
import { ChartTooltipContent } from "@/components/shared/ChartTooltipContent";
import { Card } from "@/components/ui/card";
import { summarizeActivity } from "@/lib/developer-insights";
import { brandColors } from "@/lib/theme";
import type { CommitActivity } from "@/types/github";

interface ActivityTrendChartProps {
  activity: CommitActivity[];
}

export function ActivityTrendChart({ activity }: ActivityTrendChartProps) {
  const { totalCommits, totalPrs, totalIssues } = summarizeActivity(activity);
  const recent = activity.slice(-14);

  return (
    <Card className="p-6 lg:col-span-8">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <ChartCardHeader
          title="Contribution Activity Trend"
          description="Recent commits, pull requests, and issues from the activity feed"
          icon={TrendingUp}
          accent="pink"
        />
        <div className="flex flex-wrap gap-3 text-[11px] font-semibold text-muted-foreground">
          <span>
            Commits: <strong className="text-foreground">{totalCommits.toLocaleString()}</strong>
          </span>
          <span>
            PRs: <strong className="text-foreground">{totalPrs.toLocaleString()}</strong>
          </span>
          <span>
            Issues: <strong className="text-foreground">{totalIssues.toLocaleString()}</strong>
          </span>
        </div>
      </div>

      {recent.length === 0 ? (
        <div className="flex h-60 items-center justify-center text-sm text-muted-foreground">
          No recent activity events were returned for this period.
        </div>
      ) : (
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={recent}>
              <defs>
                <linearGradient id="gcActivityCommits" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--pink)" stopOpacity={0.32} />
                  <stop offset="95%" stopColor="var(--pink)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gcActivityPrs" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--violet)" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="var(--violet)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} />
              <XAxis
                dataKey="day"
                stroke="var(--muted-foreground)"
                fontSize={11}
                tickLine={false}
              />
              <YAxis
                stroke="var(--muted-foreground)"
                fontSize={11}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const point = payload[0].payload as CommitActivity;
                  return (
                    <ChartTooltipContent title={point.date || point.day} accent="pink">
                      <p className="font-semibold text-accent-pink">Commits: {point.commits}</p>
                      <p className="font-semibold text-accent-violet">PRs: {point.prs}</p>
                      <p className="font-semibold text-accent-blue">Issues: {point.issues}</p>
                    </ChartTooltipContent>
                  );
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
              <Area
                type="monotone"
                dataKey="commits"
                name="Commits"
                stroke={brandColors.pink}
                strokeWidth={2.5}
                fill="url(#gcActivityCommits)"
              />
              <Area
                type="monotone"
                dataKey="prs"
                name="Pull Requests"
                stroke={brandColors.violet}
                strokeWidth={2}
                fill="url(#gcActivityPrs)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
