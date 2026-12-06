import { z } from "zod";

export const createNamedVersionSchema = z.object({
  name: z
    .string({ required_error: "Version name is required" })
    .trim()
    .min(1, "Version name is required")
    .max(120, "Version name must be 120 characters or fewer"),
  notes: z
    .string()
    .trim()
    .max(500, "Version notes must be 500 characters or fewer")
    .optional()
    .default(""),
});

export const renameResumeVersionSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Version name cannot be empty")
      .max(120, "Version name must be 120 characters or fewer")
      .optional(),
    notes: z
      .string()
      .trim()
      .max(500, "Version notes must be 500 characters or fewer")
      .optional(),
  })
  .refine((data) => data.name !== undefined || data.notes !== undefined, {
    message: "Provide a version name or notes to update",
  });

export const listVersionsQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .transform((val) => (val ? Number.parseInt(val, 10) : 1))
    .refine((n) => Number.isInteger(n) && n >= 1, {
      message: "Page must be a positive integer",
    }),
  limit: z
    .string()
    .optional()
    .transform((val) => (val ? Number.parseInt(val, 10) : 20))
    .refine((n) => Number.isInteger(n) && n >= 1 && n <= 100, {
      message: "Limit must be between 1 and 100",
    }),
});

export const compareVersionsQuerySchema = z.object({
  from: z.string().trim().min(1, "Base version ID ('from') is required"),
  to: z.string().trim().min(1, "Target version ID ('to') is required"),
});
