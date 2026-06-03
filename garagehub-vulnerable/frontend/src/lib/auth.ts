import type { User } from "./types";

const userKey = "garagehub_user";

export function saveSession(user: User) {
  localStorage.setItem(userKey, JSON.stringify(user));
}

export function getStoredUser(): User | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(userKey);
  return raw ? (JSON.parse(raw) as User) : null;
}

export function clearSession() {
  localStorage.removeItem(userKey);
}
