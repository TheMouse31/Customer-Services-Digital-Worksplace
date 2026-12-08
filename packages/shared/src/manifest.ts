import { z } from "zod";

/** Application lifecycle status shown in the catalog. */
export const AppStatusSchema = z.enum([
  "active",
  "beta",
  "deprecated",
  "maintenance",
]);
export type AppStatus = z.infer<typeof AppStatusSchema>;

/**
 * Root `workplace.yaml` schema for each migrated application repository.
 * One GitHub repo = one workplace application.
 */
export const WorkplaceManifestSchema = z.object({
  name: z.string().min(1).max(120),
  description: z.string().min(1).max(2000),
  department: z.string().min(1).max(80),
  subDepartment: z.string().min(1).max(80),
  tags: z.array(z.string().min(1).max(40)).max(30).default([]),
  url: z.string().url(),
  owner: z.string().min(1).max(120),
  logo: z.string().min(1).optional(),
  screenshots: z.array(z.string().min(1)).max(12).default([]),
  status: AppStatusSchema.default("active"),
});

export type WorkplaceManifest = z.infer<typeof WorkplaceManifestSchema>;

/** Catalog entry enriched by the discovery layer. */
export const CatalogAppSchema = WorkplaceManifestSchema.extend({
  id: z.string().min(1),
  repoFullName: z.string().min(1),
  repoUrl: z.string().url(),
  defaultBranch: z.string().min(1),
  updatedAt: z.string().datetime().optional(),
});

export type CatalogApp = z.infer<typeof CatalogAppSchema>;

export const CatalogResponseSchema = z.object({
  apps: z.array(CatalogAppSchema),
  syncedAt: z.string().datetime(),
  source: z.enum(["demo", "github"]),
});

export type CatalogResponse = z.infer<typeof CatalogResponseSchema>;

export function parseWorkplaceManifest(data: unknown): WorkplaceManifest {
  return WorkplaceManifestSchema.parse(data);
}

export function safeParseWorkplaceManifest(data: unknown) {
  return WorkplaceManifestSchema.safeParse(data);
}
