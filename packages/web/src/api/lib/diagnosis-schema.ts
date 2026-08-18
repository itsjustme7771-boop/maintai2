import { z } from "zod";

// Canonical shape of an AI (or fallback) diagnosis result. Used to validate
// the AI gateway's JSON response before it is persisted to history or
// returned to the client — an LLM can return syntactically valid JSON that
// doesn't match the expected shape, which would otherwise crash the frontend
// (e.g. calling .map() on an undefined field).
export const diagnosticResultSchema = z.object({
  safety: z.array(z.string()).min(1),
  loto: z.boolean(),
  causes: z
    .array(
      z.object({
        rank: z.number(),
        title: z.string(),
        detail: z.string(),
      }),
    )
    .min(1),
  quickChecks: z.object({
    visual: z.array(z.string()).default([]),
    audible: z.array(z.string()).default([]),
    sensory: z.array(z.string()).default([]),
  }),
  steps: z.array(z.string()).min(1),
  followUp: z.array(z.string()).default([]),
});

export type DiagnosticResult = z.infer<typeof diagnosticResultSchema>;
