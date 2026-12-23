const DEMO_MODE_KEY = "git-catalyst-demo-mode";

export function getDemoModePreference() {
  return typeof window !== "undefined" && sessionStorage.getItem(DEMO_MODE_KEY) === "true";
}

export function setDemoModePreference(enabled: boolean) {
  if (typeof window === "undefined") return;
  if (enabled) sessionStorage.setItem(DEMO_MODE_KEY, "true");
  else sessionStorage.removeItem(DEMO_MODE_KEY);
}
