import { useEffect, useState } from "react";
import type { AppStatus, CatalogApp } from "@airbus-workplace/shared";
import type { UrlFilters } from "../filters/urlFilters";
import { uniqueTags, uniqueValues } from "../filters/urlFilters";
import "./FiltersBar.css";

interface Props {
  apps: CatalogApp[];
  filters: UrlFilters;
  onChange: (next: UrlFilters) => void;
}

export function FiltersBar({ apps, filters, onChange }: Props) {
  const [query, setQuery] = useState(filters.q);
  const departments = uniqueValues(apps, "department");
  const subDepartments = uniqueValues(
    filters.department
      ? apps.filter((a) => a.department === filters.department)
      : apps,
    "subDepartment",
  );
  const tags = uniqueTags(apps);
  const statuses = uniqueValues(apps, "status") as AppStatus[];

  useEffect(() => {
    setQuery(filters.q);
  }, [filters.q]);

  return (
    <form
      className="filters"
      role="search"
      onSubmit={(e) => e.preventDefault()}
      aria-label="Filtrer les applications"
    >
      <label className="filters__search">
        <span className="sr-only">Recherche</span>
        <input
          type="search"
          placeholder="Rechercher une application…"
          value={query}
          onChange={(e) => {
            const q = e.target.value;
            setQuery(q);
            onChange({ ...filters, q });
          }}
          data-testid="search-input"
        />
      </label>

      <label>
        <span>Département</span>
        <select
          value={filters.department ?? ""}
          onChange={(e) =>
            onChange({
              ...filters,
              department: e.target.value || undefined,
              subDepartment: undefined,
            })
          }
          data-testid="department-filter"
        >
          <option value="">Tous</option>
          {departments.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </label>

      <label>
        <span>Sous-département</span>
        <select
          value={filters.subDepartment ?? ""}
          onChange={(e) =>
            onChange({
              ...filters,
              subDepartment: e.target.value || undefined,
            })
          }
          data-testid="subdepartment-filter"
        >
          <option value="">Tous</option>
          {subDepartments.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </label>

      <label>
        <span>Statut</span>
        <select
          value={filters.status ?? ""}
          onChange={(e) =>
            onChange({
              ...filters,
              status: (e.target.value || undefined) as AppStatus | undefined,
            })
          }
          data-testid="status-filter"
        >
          <option value="">Tous</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>

      <label>
        <span>Tag</span>
        <select
          value={filters.tags[0] ?? ""}
          onChange={(e) =>
            onChange({
              ...filters,
              tags: e.target.value ? [e.target.value] : [],
            })
          }
          data-testid="tag-filter"
        >
          <option value="">Tous</option>
          {tags.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </label>
    </form>
  );
}
