
import { Eye } from "lucide-react";
import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { accentStyles } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { getWidgetTheme } from "@/lib/widget-themes";
import type { WidgetCardType, WidgetIconStyle, WidgetTheme } from "@/types/github";
import { apiUrl } from "@/lib/api";

interface WidgetPreviewPanelProps {
  cardType: WidgetCardType;
  username: string;
  theme: WidgetTheme;
  statusText: string;
  showBorder: boolean;
  size: "compact" | "standard" | "wide";
  showIcons: boolean;
  iconStyle: WidgetIconStyle;
  isDemoMode: boolean;
}

export function WidgetPreviewPanel({
  cardType,
  username,
  theme,
  statusText,
  showBorder,
  size,
  showIcons,
  iconStyle,
  isDemoMode,
}: WidgetPreviewPanelProps) {
  const [previewError, setPreviewError] = useState(false);
  const themeConfig = getWidgetTheme(theme);
  const previewUrl = apiUrl(`/api/widgets/stats?type=${cardType}&username=${encodeURIComponent(username)}&theme=${theme}&status=${encodeURIComponent(statusText)}&border=${showBorder}&size=${size}&icons=${showIcons}&iconStyle=${iconStyle}&demo=${isDemoMode}&preview=1`);
  const [debouncedPreviewUrl, setDebouncedPreviewUrl] = useState(previewUrl);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedPreviewUrl(previewUrl), 350);
    return () => window.clearTimeout(timer);
  }, [previewUrl]);

  useEffect(() => {
    setPreviewError(false);
  }, [debouncedPreviewUrl]);

  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-bold text-foreground">
          <Eye className={cn("h-4 w-4", accentStyles.success.icon)} />
          Live SVG Preview
        </h2>
        <Badge variant="pink" size="sm">
          Theme: {themeConfig.name}
        </Badge>
      </div>

      <div className="flex min-h-[260px] items-center justify-center overflow-hidden rounded-2xl border border-border bg-muted/40 p-6">
        {previewError ? (
          <p role="alert" className="max-w-sm text-center text-sm text-muted-foreground">
            The SVG preview could not load. The Express API must be running and able to reach GitHub. Your README embed settings are still available below.
          </p>
        ) : (
          <div className="max-w-full overflow-x-auto transition-transform duration-300 hover:scale-[1.01]">
            <img
              src={debouncedPreviewUrl}
              alt={`GitCatalyst ${cardType} card`}
              className="block h-auto max-w-full drop-shadow-sm"
              onError={() => setPreviewError(true)}
            />
          </div>
        )}
      </div>
    </Card>
  );
}
