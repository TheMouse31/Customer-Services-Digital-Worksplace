import type { AppStatus, CatalogApp } from "@airbus-workplace/shared";

export interface UrlFilters {
  department?: string;
  subDepartment?: string;
  tags: string[];
  status?: AppStatus;
  q: string;
}

export function parseFilters(searchParams: URLSearchParams): UrlFilters {
  const tags = searchParams.getAll("tag").filter(Boolean);
  const status = searchParams.get("status") as AppStatus | null;
  return {
    department: searchParams.get("department") || undefined,
    subDepartment: searchParams.get("subDepartment") || undefined,
    tags,
    status: status || undefined,
    q: searchParams.get("q") || "",
  };
}

export function filtersToSearchParams(filters: UrlFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.department) params.set("department", filters.department);
  if (filters.subDepartment) params.set("subDepartment", filters.subDepartment);
  for (const tag of filters.tags) params.append("tag", tag);
  if (filters.status) params.set("status", filters.status);
  if (filters.q.trim()) params.set("q", filters.q.trim());
  return params;
}

export function filterApps(
  apps: CatalogApp[],
  filters: UrlFilters,
): CatalogApp[] {
  const q = filters.q.trim().toLowerCase();
  return apps.filter((app) => {
    if (filters.department && app.department !== filters.department) {
      return false;
    }
    if (
      filters.subDepartment &&
      app.subDepartment !== filters.subDepartment
    ) {
      return false;
    }
    if (filters.status && app.status !== filters.status) return false;
    if (
      filters.tags.length > 0 &&
      !filters.tags.every((t) => app.tags.includes(t))
    ) {
      return false;
    }
    if (q) {
      const haystack = [
        app.name,
        app.description,
        app.department,
        app.subDepartment,
        app.owner,
        ...app.tags,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function groupBySubDepartment(
  apps: CatalogApp[],
): Array<{ subDepartment: string; apps: CatalogApp[] }> {
  const map = new Map<string, CatalogApp[]>();
  for (const app of apps) {
    const list = map.get(app.subDepartment) ?? [];
    list.push(app);
    map.set(app.subDepartment, list);
  }
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([subDepartment, grouped]) => ({
      subDepartment,
      apps: grouped.sort((x, y) => x.name.localeCompare(y.name)),
    }));
}

export function uniqueValues(
  apps: CatalogApp[],
  key: "department" | "subDepartment" | "status",
): string[] {
  return [...new Set(apps.map((a) => String(a[key])))].sort();
}

export function uniqueTags(apps: CatalogApp[]): string[] {
  return [...new Set(apps.flatMap((a) => a.tags))].sort();
}
