import type { CatalogApp, CatalogResponse } from "@airbus-workplace/shared";
import type { AppConfig } from "../config.js";
import { DEMO_APPS } from "./demo-data.js";
import { fetchGithubCatalog, fetchSingleRepoApp } from "./github.js";

export class CatalogService {
  private cache: CatalogApp[] | null = null;
  private syncedAt: string | null = null;
  private syncTimer: ReturnType<typeof setInterval> | null = null;
  private inflight: Promise<CatalogApp[]> | null = null;

  constructor(private readonly config: AppConfig) {}

  start(): void {
    void this.refresh("startup");
    if (this.config.CATALOG_MODE === "github") {
      this.syncTimer = setInterval(() => {
        void this.refresh("periodic");
      }, this.config.CATALOG_SYNC_INTERVAL_MS);
      this.syncTimer.unref?.();
    }
  }

  stop(): void {
    if (this.syncTimer) {
      clearInterval(this.syncTimer);
      this.syncTimer = null;
    }
  }

  async getCatalog(): Promise<CatalogResponse> {
    if (!this.cache || !this.syncedAt) {
      await this.refresh("lazy");
    }
    return {
      apps: this.cache ?? [],
      syncedAt: this.syncedAt ?? new Date().toISOString(),
      source: this.config.CATALOG_MODE,
    };
  }

  async refresh(reason: string): Promise<CatalogApp[]> {
    if (this.inflight) return this.inflight;

    this.inflight = (async () => {
      console.info(`[catalog] refresh (${reason}) mode=${this.config.CATALOG_MODE}`);
      const apps =
        this.config.CATALOG_MODE === "demo"
          ? [...DEMO_APPS]
          : await fetchGithubCatalog(this.config);
      this.cache = apps;
      this.syncedAt = new Date().toISOString();
      return apps;
    })();

    try {
      return await this.inflight;
    } finally {
      this.inflight = null;
    }
  }

  invalidateAll(): void {
    this.cache = null;
    this.syncedAt = null;
  }

  async upsertFromRepo(repoFullName: string): Promise<void> {
    if (this.config.CATALOG_MODE !== "github") return;
    const app = await fetchSingleRepoApp(this.config, repoFullName);
    if (!this.cache) {
      await this.refresh("upsert-miss");
      return;
    }
    if (!app) {
      this.cache = this.cache.filter((a) => a.repoFullName !== repoFullName);
      this.syncedAt = new Date().toISOString();
      return;
    }
    const idx = this.cache.findIndex((a) => a.repoFullName === repoFullName);
    if (idx >= 0) this.cache[idx] = app;
    else this.cache.push(app);
    this.cache.sort((a, b) => a.name.localeCompare(b.name));
    this.syncedAt = new Date().toISOString();
  }

  removeRepo(repoFullName: string): void {
    if (!this.cache) return;
    this.cache = this.cache.filter((a) => a.repoFullName !== repoFullName);
    this.syncedAt = new Date().toISOString();
  }
}
