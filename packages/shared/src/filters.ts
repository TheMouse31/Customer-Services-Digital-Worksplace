import { z } from "zod";
import { AppStatusSchema } from "./manifest.js";

export const CatalogFiltersSchema = z.object({
  department: z.string().optional(),
  subDepartment: z.string().optional(),
  tags: z.array(z.string()).optional(),
  status: AppStatusSchema.optional(),
  q: z.string().optional(),
});

export type CatalogFilters = z.infer<typeof CatalogFiltersSchema>;
