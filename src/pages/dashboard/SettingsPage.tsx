import { PageHeader } from "@/components/shared/PageHeader";
import { SettingsForm } from "@/components/settings/SettingsForm";
import { Card } from "@/components/ui/card";
import { useDashboardContext } from "@/components/dashboard/DashboardContext";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function SettingsPage() {
  const { isAuthenticated } = useDashboardContext();

  return (
    <div className="space-y-8 pb-12">
      <PageHeader
        title="Platform Settings"
        description="Configure GitHub API tokens, cache revalidation, and theme defaults."
        accent="violet"
      />

      {isAuthenticated ? (
        <SettingsForm />
      ) : (
        <Card className="max-w-3xl space-y-4 p-6">
          <p className="text-sm text-muted-foreground">
            Connect your GitHub account to save personal access tokens and data settings. Demo mode does not save account settings.
          </p>
          <Link to="/auth/login">
            <Button variant="gradient" size="sm">Sign in with GitHub</Button>
          </Link>
        </Card>
      )}
    </div>
  );
}
