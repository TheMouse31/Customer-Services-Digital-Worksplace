import { z } from "zod";

export const AuthUserSchema = z.object({
  username: z.string().min(1),
  displayName: z.string().min(1),
  email: z.string().email().optional(),
  groups: z.array(z.string()).default([]),
});

export type AuthUser = z.infer<typeof AuthUserSchema>;

export const LoginRequestSchema = z.object({
  username: z.string().min(1).max(128),
  password: z.string().min(1).max(256),
});

export type LoginRequest = z.infer<typeof LoginRequestSchema>;

export const SessionResponseSchema = z.object({
  authenticated: z.boolean(),
  user: AuthUserSchema.optional(),
  csrfToken: z.string().optional(),
});

export type SessionResponse = z.infer<typeof SessionResponseSchema>;
