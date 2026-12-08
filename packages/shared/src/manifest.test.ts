import { describe, expect, it } from "vitest";
import {
  parseWorkplaceManifest,
  safeParseWorkplaceManifest,
} from "./manifest.js";

const valid = {
  name: "Fleet Status",
  description: "Real-time fleet health for Customer Services.",
  department: "Customer Services",
  subDepartment: "SIM",
  tags: ["fleet", "ops"],
  url: "https://fleet.example.airbus.corp",
  owner: "sim-platform",
  logo: "assets/logo.svg",
  screenshots: ["assets/shot1.png"],
  status: "active" as const,
};

describe("WorkplaceManifestSchema", () => {
  it("parses a valid manifest", () => {
    const result = parseWorkplaceManifest(valid);
    expect(result.name).toBe("Fleet Status");
    expect(result.tags).toEqual(["fleet", "ops"]);
  });

  it("applies defaults for tags, screenshots and status", () => {
    const { tags, screenshots, status, ...rest } = valid;
    void tags;
    void screenshots;
    void status;
    const result = parseWorkplaceManifest(rest);
    expect(result.tags).toEqual([]);
    expect(result.screenshots).toEqual([]);
    expect(result.status).toBe("active");
  });

  it("rejects invalid URL", () => {
    const result = safeParseWorkplaceManifest({ ...valid, url: "not-a-url" });
    expect(result.success).toBe(false);
  });

  it("rejects empty name", () => {
    const result = safeParseWorkplaceManifest({ ...valid, name: "" });
    expect(result.success).toBe(false);
  });
});
