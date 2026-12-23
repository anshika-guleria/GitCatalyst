import {
  Activity,
  Code,
  Flame,
  Layers,
  Medal,
  Sparkles,
  User,
} from "lucide-react";

import type { WidgetCardType } from "@/types/github";

export const widgetCardTypes: {
  id: WidgetCardType;
  name: string;
  description: string;
  icon: React.ElementType;
}[] = [
  {
    id: "stats",
    name: "1. Overview Stats",
    description: "A clean profile snapshot with repo, follower, following, and gist totals.",
    icon: Sparkles,
  },
  {
    id: "activity",
    name: "2. Recent Activity",
    description: "Recent public push events, pull-request events, closed issues, and releases.",
    icon: Activity,
  },
  {
    id: "streak",
    name: "3. Public Activity Streak",
    description: "Consecutive days represented by recent public events; private activity is not included.",
    icon: Flame,
  },
  {
    id: "languages",
    name: "4. Primary Languages",
    description: "Language share by repository count among up to 100 latest-updated, non-fork public repositories.",
    icon: Code,
  },
  {
    id: "repo",
    name: "5. Top Repository",
    description: "The most-starred repository among up to 100 latest-updated, non-fork public repositories.",
    icon: Layers,
  },
  {
    id: "banner",
    name: "6. Profile Banner",
    description: "Personal hero header with status, bio, and key profile stats.",
    icon: User,
  },
  {
    id: "trophy",
    name: "7. GitCatalyst Milestones",
    description: "App-defined milestones based on visible GitHub profile and repository data—not GitHub awards.",
    icon: Medal,
  },
];
