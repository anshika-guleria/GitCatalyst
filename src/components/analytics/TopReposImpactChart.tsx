import { BarChart3 } from "lucide-react";
import {
  Bar,
  BarChart,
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
import type { RepoImpactPoint } from "@/lib/developer-insights";
import { brandColors } from "@/lib/theme";

interface TopReposImpactChartProps {
  data: RepoImpactPoint[];
}

export function TopReposImpactChart({ data }: TopReposImpactChartProps) {
  return (
    <Card className="p-6 lg:col-span-8">
      <ChartCardHeader
        title="Top Repositories Impact"
        description="Stars vs forks across highest-starred public repositories"
        icon={BarChart3}
        accent="violet"
        className="mb-5"
      />

      {data.length === 0 ? (
        <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
          No repository metrics available yet.
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} barGap={6}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} />
              <XAxis
                dataKey="name"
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
                  const point = payload[0].payload as RepoImpactPoint;
                  return (
                    <ChartTooltipContent title={point.fullName} accent="violet">
                      <p className="font-semibold text-foreground">
                        Stars: {point.stars.toLocaleString()}
                      </p>
                      <p className="font-semibold text-accent-blue">
                        Forks: {point.forks.toLocaleString()}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Language: {point.language}
                      </p>
                    </ChartTooltipContent>
                  );
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
              <Bar
                dataKey="stars"
                name="Stars"
                fill={brandColors.pink}
                radius={[8, 8, 0, 0]}
              />
              <Bar
                dataKey="forks"
                name="Forks"
                fill={brandColors.blue}
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
