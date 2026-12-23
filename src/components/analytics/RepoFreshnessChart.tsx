import { CalendarClock } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { ChartCardHeader } from "@/components/shared/ChartCardHeader";
import { ChartTooltipContent } from "@/components/shared/ChartTooltipContent";
import { Card } from "@/components/ui/card";
import type { RepoFreshnessPoint } from "@/lib/developer-insights";
import { brandColors } from "@/lib/theme";

const bucketColors = [
  brandColors.success,
  brandColors.blue,
  brandColors.violet,
  brandColors.pink,
];

interface RepoFreshnessChartProps {
  data: RepoFreshnessPoint[];
}

export function RepoFreshnessChart({ data }: RepoFreshnessChartProps) {
  const total = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <Card className="p-6 lg:col-span-4">
      <ChartCardHeader
        title="Repository Freshness"
        description="Distribution by most recent update window"
        icon={CalendarClock}
        accent="blue"
        className="mb-5"
      />

      {total === 0 ? (
        <div className="flex h-56 items-center justify-center text-sm text-muted-foreground">
          No repository timestamps available.
        </div>
      ) : (
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} />
              <XAxis
                dataKey="bucket"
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
                  const point = payload[0].payload as RepoFreshnessPoint;
                  return (
                    <ChartTooltipContent title={point.bucket} accent="blue">
                      <p className="font-semibold text-foreground">
                        {point.count} {point.count === 1 ? "repository" : "repositories"}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {point.percentage}% of loaded portfolio
                      </p>
                    </ChartTooltipContent>
                  );
                }}
              />
              <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                {data.map((entry, index) => (
                  <Cell
                    key={entry.bucket}
                    fill={bucketColors[index % bucketColors.length]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
