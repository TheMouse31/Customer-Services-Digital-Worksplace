import type {
  AuthUser,
  CatalogResponse,
  SessionResponse,
} from "@airbus-workplace/shared";

async function parseJson<T>(res: Response): Promise<T> {
  const data = (await res.json()) as T & { error?: string };
  if (!res.ok) {
    throw new Error(
      typeof data === "object" && data && "error" in data && data.error
        ? String(data.error)
        : `Request failed (${res.status})`,
    );
  }
  return data;
}

export async function fetchSession(): Promise<SessionResponse> {
  const res = await fetch("/api/auth/session", { credentials: "include" });
  return parseJson(res);
}

export async function login(
  username: string,
  password: string,
): Promise<{ authenticated: boolean; user: AuthUser; csrfToken: string }> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  return parseJson(res);
}

export async function logout(csrfToken?: string): Promise<void> {
  const res = await fetch("/api/auth/logout", {
    method: "POST",
    credentials: "include",
    headers: csrfToken ? { "x-csrf-token": csrfToken } : {},
  });
  await parseJson(res);
}

export async function fetchCatalog(): Promise<CatalogResponse> {
  const res = await fetch("/api/catalog", { credentials: "include" });
  return parseJson(res);
}
