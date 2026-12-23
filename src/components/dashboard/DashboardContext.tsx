
import { createContext, useContext } from "react";

interface DashboardContextValue {
  username: string;
  isAuthenticated: boolean;
  isDemoMode: boolean;
  sessionLoading: boolean;
  setDemoMode: (enabled: boolean) => void;
}

export const DashboardContext = createContext<DashboardContextValue>({
  username: "",
  isAuthenticated: false,
  isDemoMode: false,
  sessionLoading: true,
  setDemoMode: () => undefined,
});

export function useDashboardContext() {
  return useContext(DashboardContext);
}
