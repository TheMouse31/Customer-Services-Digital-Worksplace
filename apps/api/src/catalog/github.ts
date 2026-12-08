import { createAppAuth } from "@octokit/auth-app";
import { Octokit } from "@octokit/rest";
import yaml from "js-yaml";
import {
  safeParseWorkplaceManifest,
  type CatalogApp,
} from "@airbus-workplace/shared";
import type { AppConfig } from "../config.js";

async function createOctokit(config: AppConfig): Promise<Octokit> {
  if (config.GITHUB_TOKEN) {
    return new Octokit({ auth: config.GITHUB_TOKEN });
  }

  if (
    config.GITHUB_APP_ID &&
    config.GITHUB_APP_INSTALLATION_ID &&
    config.GITHUB_APP_PRIVATE_KEY
  ) {
    return new Octokit({
      authStrategy: createAppAuth,
      auth: {
        appId: config.GITHUB_APP_ID,
        privateKey: config.GITHUB_APP_PRIVATE_KEY.replace(/\\n/g, "\n"),
        installationId: Number(config.GITHUB_APP_INSTALLATION_ID),
      },
    });
  }

  throw new Error(
    "GitHub catalog mode requires GITHUB_TOKEN or GitHub App credentials",
  );
}

function decodeContent(content: string, encoding?: string): string {
  if (encoding === "base64") {
    return Buffer.from(content, "base64").toString("utf8");
  }
  return content;
}

export async function fetchGithubCatalog(
  config: AppConfig,
): Promise<CatalogApp[]> {
  if (!config.GITHUB_ORG) {
    throw new Error("GITHUB_ORG is required when CATALOG_MODE=github");
  }

  const octokit = await createOctokit(config);
  const topic = config.GITHUB_TOPIC;
  const org = config.GITHUB_ORG;

  const repos: Array<{
    name: string;
    full_name: string;
    html_url: string;
    default_branch: string;
    archived: boolean;
    topics?: string[];
  }> = [];

  let page = 1;
  for (;;) {
    const { data } = await octokit.search.repos({
      q: `org:${org} topic:${topic}`,
      per_page: 100,
      page,
    });
    for (const repo of data.items) {
      if (repo.archived) continue;
      repos.push({
        name: repo.name,
        full_name: repo.full_name,
        html_url: repo.html_url,
        default_branch: repo.default_branch,
        archived: repo.archived,
        topics: repo.topics,
      });
    }
    if (data.items.length < 100) break;
    page += 1;
  }

  const apps: CatalogApp[] = [];

  for (const repo of repos) {
    try {
      const { data: file } = await octokit.repos.getContent({
        owner: org,
        repo: repo.name,
        path: "workplace.yaml",
        ref: repo.default_branch,
      });

      if (Array.isArray(file) || !("content" in file) || !file.content) {
        continue;
      }

      const raw = decodeContent(file.content, file.encoding);
      const parsed = yaml.load(raw);
      const result = safeParseWorkplaceManifest(parsed);
      if (!result.success) {
        console.warn(
          `[catalog] Invalid workplace.yaml in ${repo.full_name}:`,
          result.error.flatten(),
        );
        continue;
      }

      const manifest = result.data;
      apps.push({
        ...manifest,
        id: repo.full_name.toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
        repoFullName: repo.full_name,
        repoUrl: repo.html_url,
        defaultBranch: repo.default_branch,
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      console.warn(
        `[catalog] Skipping ${repo.full_name}:`,
        err instanceof Error ? err.message : err,
      );
    }
  }

  return apps.sort((a, b) => a.name.localeCompare(b.name));
}

export async function fetchSingleRepoApp(
  config: AppConfig,
  repoFullName: string,
): Promise<CatalogApp | null> {
  if (!config.GITHUB_ORG) return null;
  const [owner, name] = repoFullName.split("/");
  if (!owner || !name) return null;

  const octokit = await createOctokit(config);
  try {
    const { data: repo } = await octokit.repos.get({ owner, repo: name });
    if (repo.archived) return null;
    const topics = repo.topics ?? [];
    if (!topics.includes(config.GITHUB_TOPIC)) return null;

    const { data: file } = await octokit.repos.getContent({
      owner,
      repo: name,
      path: "workplace.yaml",
      ref: repo.default_branch,
    });
    if (Array.isArray(file) || !("content" in file) || !file.content) {
      return null;
    }
    const raw = decodeContent(file.content, file.encoding);
    const parsed = yaml.load(raw);
    const result = safeParseWorkplaceManifest(parsed);
    if (!result.success) return null;

    return {
      ...result.data,
      id: repo.full_name.toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
      repoFullName: repo.full_name,
      repoUrl: repo.html_url,
      defaultBranch: repo.default_branch,
      updatedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}
