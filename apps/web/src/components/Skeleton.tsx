import type { CSSProperties } from "react";
import "./Skeleton.css";

export function Skeleton({
  className = "",
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  return <div className={`skeleton ${className}`.trim()} style={style} />;
}

export function CatalogSkeleton() {
  return (
    <div className="catalog-skeleton" aria-busy="true" aria-label="Chargement">
      <Skeleton className="catalog-skeleton__hero" />
      <div className="catalog-skeleton__rail">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="catalog-skeleton__card" />
        ))}
      </div>
      <div className="catalog-skeleton__rail">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={`b-${i}`} className="catalog-skeleton__card" />
        ))}
      </div>
    </div>
  );
}
