import { describe, expect, it } from "vitest";
import type { CatalogApp } from "@airbus-workplace/shared";
import { filterApps, parseFilters, filtersToSearchParams } from "./urlFilters";

const apps: CatalogApp[] = [
  {
    id: "a",
    name: "Fleet Pulse",
    description: "Fleet health",
    department: "Customer Services",
    subDepartment: "SIM",
    tags: ["fleet", "ops"],
    url: "https://example.com/a",
    owner: "sim",
    status: "active",
    screenshots: [],
    repoFullName: "org/a",
    repoUrl: "https://github.com/org/a",
    defaultBranch: "main",
  },
  {
    id: "b",
    name: "Cabin Insights",
    description: "Cabin analytics",
    department: "Customer Services",
    subDepartment: "Product Support",
    tags: ["cabin"],
    url: "https://example.com/b",
    owner: "ps",
    status: "beta",
    screenshots: [],
    repoFullName: "org/b",
    repoUrl: "https://github.com/org/b",
    defaultBranch: "main",
  },
];

describe("urlFilters", () => {
  it("round-trips search params", () => {
    const filters = {
      department: "Customer Services",
      subDepartment: "SIM",
      tags: ["fleet"],
      status: "active" as const,
      q: "pulse",
    };
    const params = filtersToSearchParams(filters);
    expect(parseFilters(params)).toEqual(filters);
  });

  it("filters by text and sub-department", () => {
    const result = filterApps(apps, {
      q: "fleet",
      tags: [],
      subDepartment: "SIM",
    });
    expect(result).toHaveLength(1);
    expect(result[0]?.name).toBe("Fleet Pulse");
  });
});
