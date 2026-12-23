const apiBase = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") ?? "";

export function apiUrl(path: string) {
  return `${apiBase}${path}`;
}

export function publicApiUrl(path: string) {
  return new URL(apiUrl(path), window.location.origin).toString();
}

export function apiFetch(path: string, init?: RequestInit) {
  return fetch(apiUrl(path), {
    ...init,
    credentials: "include",
  });
}
