import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import type { CatalogApp } from "@airbus-workplace/shared";
import { fetchCatalog } from "../api/client";
import { AtmosphereBackground } from "../components/AtmosphereBackground";
import { GlowCursor } from "../components/GlowCursor";
import { TopNav } from "../components/TopNav";
import { FiltersBar } from "../components/FiltersBar";
import { HeroFeatured } from "../components/HeroFeatured";
import { AppRail } from "../components/AppRail";
import { CatalogSkeleton } from "../components/Skeleton";
import { AnimatedCounter } from "../components/AnimatedCounter";
import {
  filterApps,
  filtersToSearchParams,
  groupBySubDepartment,
  parseFilters,
  type UrlFilters,
} from "../filters/urlFilters";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import "./HomePage.css";

export function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);
  const [apps, setApps] = useState<CatalogApp[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const reduced = usePrefersReducedMotion();

  const updateFilters = useCallback(
    (next: UrlFilters) => {
      setSearchParams(filtersToSearchParams(next), { replace: true });
    },
    [setSearchParams],
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchCatalog();
        if (!cancelled) {
          setApps(data.apps);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Erreur catalogue");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => filterApps(apps, filters), [apps, filters]);
  const rails = useMemo(() => groupBySubDepartment(filtered), [filtered]);
  const featured = filtered[0] ?? apps[0];

  return (
    <div className="page-shell home-page">
      <AtmosphereBackground />
      <GlowCursor />
      <a className="skip-link" href="#main">
        Aller au contenu
      </a>
      <TopNav />
      <main id="main" className="home-page__main">
        <LayoutGroup>
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="skeleton"
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <CatalogSkeleton />
              </motion.div>
            ) : (
              <motion.div
                key="content"
                initial={reduced ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduced ? 0 : 0.4 }}
              >
                {error && (
                  <p className="home-page__error" role="alert">
                    {error}
                  </p>
                )}
                {featured && <HeroFeatured app={featured} />}
                <FiltersBar
                  apps={apps}
                  filters={filters}
                  onChange={updateFilters}
                />
                <p className="home-page__count" data-testid="result-count">
                  <AnimatedCounter value={filtered.length} /> application
                  {filtered.length > 1 ? "s" : ""}
                </p>
                <div className="home-page__rails">
                  {rails.length === 0 ? (
                    <p className="home-page__empty">
                      Aucune application ne correspond à ces filtres.
                    </p>
                  ) : (
                    rails.map((rail) => (
                      <AppRail
                        key={rail.subDepartment}
                        title={rail.subDepartment}
                        apps={rail.apps}
                      />
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </LayoutGroup>
      </main>
    </div>
  );
}
