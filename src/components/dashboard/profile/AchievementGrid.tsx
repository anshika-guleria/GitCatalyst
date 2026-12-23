import { Award, CheckCircle2, Code2, Flame, GitPullRequest, Star } from "lucide-react";

import { IconBox } from "@/components/shared/IconBox";
import { ProgressBar } from "@/components/shared/ProgressBar";
import { SectionTitle } from "@/components/shared/SectionTitle";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { accentHoverBorder } from "@/lib/theme";
import type { Achievement } from "@/types/github";
import { cn } from "@/lib/utils";

const iconMap = {
  Flame,
  Star,
  GitPullRequest,
  Code2,
};

interface AchievementGridProps {
  achievements: Achievement[];
}

export function AchievementGrid({ achievements }: AchievementGridProps) {
  const unlockedCount = achievements.filter((item) => item.unlocked).length;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <SectionTitle
          title="Developer Milestones"
          description="App-defined milestones based on visible GitHub profile and repository data"
          icon={Award}
          accent="warning"
          className="mb-0"
        />
        <Badge variant="outline" size="sm">
          {unlockedCount} / {achievements.length} unlocked
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {achievements.map((item) => {
          const Icon = iconMap[item.iconName as keyof typeof iconMap] ?? Code2;

          return (
            <Card
              key={item.id}
              className={cn(
                "flex flex-col justify-between p-5 transition-all",
                item.unlocked ? accentHoverBorder.pink : "opacity-90 hover:border-border"
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <IconBox
                    icon={Icon}
                    variant={item.unlocked ? "pink" : "violet"}
                    size="lg"
                  />
                  {item.unlocked ? (
                    <Badge variant="gradient" size="sm" className="gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      {item.cuteTag ?? "Unlocked"}
                    </Badge>
                  ) : (
                    <Badge variant="outline" size="sm">
                      {item.cuteTag ?? "In progress"}
                    </Badge>
                  )}
                </div>

                <div className="mt-4">
                  <h3 className="text-sm font-bold text-foreground">{item.title}</h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-2">
                <ProgressBar value={item.progress} />
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
