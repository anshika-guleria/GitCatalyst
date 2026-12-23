
import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DEFAULT_USERNAME } from "@/lib/github";
import { DashboardContext } from "@/components/dashboard/DashboardContext";
import { apiFetch } from "@/lib/api";
import { getDemoModePreference, setDemoModePreference } from "@/lib/demo-mode";

export default function DashboardLayout({
  children,
}: {
  children?: React.ReactNode;
}) {
  const [currentUsername, setCurrentUsername] = useState<string>(DEFAULT_USERNAME);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(getDemoModePreference);

  const handleDemoModeChange = (enabled: boolean) => {
    setDemoModePreference(enabled);
    setIsDemoMode(enabled);
  };

  useEffect(() => {
    let active = true;
    void apiFetch("/api/auth/session")
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not check the signed-in session");
        const result = await response.json();
        if (active) {
          const authenticated = Boolean(result.user?.githubLogin);
          setIsAuthenticated(authenticated);
          if (authenticated && result.user.githubLogin) {
            setCurrentUsername(result.user.githubLogin);
            setDemoModePreference(false);
            setIsDemoMode(false);
          }
        }
      })
      .catch((error: unknown) => {
        console.error("Could not load the signed-in GitHub profile:", error);
      })
      .finally(() => {
        if (active) setSessionLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <DashboardContext.Provider
      value={{
        username: currentUsername,
        isAuthenticated,
        isDemoMode,
        sessionLoading,
        setDemoMode: handleDemoModeChange,
      }}
    >
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <div className="hidden md:block shrink-0">
        <DashboardSidebar currentUsername={currentUsername} />
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[80vw] bg-card h-full">
            <DashboardSidebar
              currentUsername={currentUsername}
              onNavigate={() => setMobileMenuOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Main App Content Area */}
      <div className="flex flex-1 flex-col overflow-x-hidden">
        <DashboardHeader
          currentUsername={currentUsername}
          onUsernameChange={(newUsername) => setCurrentUsername(newUsername)}
          onToggleMobileMenu={() => setMobileMenuOpen(true)}
          isAuthenticated={isAuthenticated}
          isDemoMode={isDemoMode}
          onDemoModeChange={handleDemoModeChange}
        />

        <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
          {isDemoMode && !isAuthenticated && (
            <p role="status" className="mb-6 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-xs text-foreground">
              You are exploring with sample data. Sign in to load your own GitHub data.
            </p>
          )}
          {children ?? <Outlet />}
        </main>
      </div>
    </div>
    </DashboardContext.Provider>
  );
}
