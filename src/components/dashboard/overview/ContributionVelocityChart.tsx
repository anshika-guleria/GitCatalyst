
import { GitCommit } from "lucide-react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { ChartCardHeader } from "@/components/shared/ChartCardHeader";
import { ChartLegend } from "@/components/shared/ChartLegend";
import { Card } from "@/components/ui/card";
import { brandColors, chartTooltipStyle } from "@/lib/theme";

interface ActivityDataPoint {
  day: string;
  commits: number;
  prs: number;
  contributionCount?: number;
}

interface ContributionVelocityChartProps {
  data: ActivityDataPoint[];
  isDemoMode: boolean;
}

export function ContributionVelocityChart({
  data,
  isDemoMode,
}: ContributionVelocityChartProps) {
  const hasContributionCounts =
    data.length > 0 && data.every((item) => typeof item.contributionCount === "number");

  return (
    <Card className="p-6 lg:col-span-2">
      <div className="mb-6 flex items-center justify-between">
        <ChartCardHeader
          title={isDemoMode ? "Contribution Velocity" : "GitHub Contributions"}
          description={
            isDemoMode
              ? "Weekly commit and PR activity"
              : "Daily total contributions over the last 7 days"
          }
          icon={GitCommit}
          accent="pink"
        />
        <ChartLegend
          items={isDemoMode
            ? [
                { label: "Commits", accent: "violet" },
                { label: "PRs", accent: "pink" },
              ]
            : [{ label: "Contributions", accent: "violet" }]}
        />
      </div>

      <div className="h-64 w-full">
        {!isDemoMode && !hasContributionCounts ? (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            Contribution history is unavailable from the current GitHub access.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorCommits" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={brandColors.violet} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={brandColors.violet} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorPRs" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={brandColors.pink} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={brandColors.pink} stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="day"
                stroke="var(--muted-foreground)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="var(--muted-foreground)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip contentStyle={chartTooltipStyle} />
              {isDemoMode ? (
                <>
                  <Area
                    type="monotone"
                    dataKey="commits"
                    stroke={brandColors.violet}
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorCommits)"
                  />
                  <Area
                    type="monotone"
                    dataKey="prs"
                    stroke={brandColors.pink}
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorPRs)"
                  />
                </>
              ) : (
                <Area
                  type="monotone"
                  dataKey="contributionCount"
                  name="Contributions"
                  stroke={brandColors.violet}
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorCommits)"
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
}
