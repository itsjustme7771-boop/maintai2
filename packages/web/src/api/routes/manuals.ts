import { Hono } from "hono";
import { authMiddleware, authenticatedOnly } from "../middleware/authentication";
import { db } from "../database";
import { manuals, user, diagnosticHistory } from "../database/auth-schema";
import { eq } from "drizzle-orm";
import { createOpenAI } from "@ai-sdk/openai";
import { generateText } from "ai";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { diagnosticResultSchema } from "../lib/diagnosis-schema";
import { rateLimit } from "../middleware/rate-limit";

// Both endpoints below are already gated by authenticatedOnly, so c.get("user")
// is guaranteed to be set when these run.
const rateLimitByUser = (limit: number, windowMs: number) =>
  rateLimit({ limit, windowMs, keyFn: (c) => `user:${c.get("user")!.id}` });

type Variables = { user: { id: string; name: string; email: string } | null; session: object | null };

const router = new Hono<{ Variables: Variables }>();

const s3 = new S3Client({
  region: "auto",
  endpoint: process.env.S3_ENDPOINT,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID!,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
  },
});

// Check if user has lead/admin role
async function isLeadOrAdmin(userId: string): Promise<boolean> {
  const [u] = await db.select({ role: user.role }).from(user).where(eq(user.id, userId));
  return u?.role === "lead" || u?.role === "admin";
}

// POST /api/manuals/upload
router.post("/upload", authMiddleware, authenticatedOnly, rateLimitByUser(10, 60_000), async (c) => {
  const u = c.get("user")!;

  if (!(await isLeadOrAdmin(u.id))) {
    return c.json({ error: "Only leads and admins can upload manuals." }, 403);
  }

  const formData = await c.req.formData();
  const file = formData.get("file") as File | null;

  if (!file) return c.json({ error: "No file provided." }, 400);
  if (!file.name.toLowerCase().endsWith(".pdf")) return c.json({ error: "Only PDF files are supported." }, 400);
  if (file.size > 20 * 1024 * 1024) return c.json({ error: "File too large (max 20MB)." }, 400);

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  // Upload to R2
  const fileKey = `manuals/${u.id}/${Date.now()}-${file.name.replace(/\s+/g, "_")}`;
  await s3.send(new PutObjectCommand({
    Bucket: process.env.S3_BUCKET!,
    Key: fileKey,
    Body: buffer,
    ContentType: "application/pdf",
  }));

  // Extract text from PDF using pdftotext (poppler-utils).
  // Uses execFile with an argument array (not a shell string) so filenames
  // are never interpolated into a shell command line.
  let extractedText: string;
  const tmpId = crypto.randomUUID();
  const tmpIn = `/tmp/manual_${tmpId}.pdf`;
  const tmpOut = `/tmp/manual_${tmpId}.txt`;
  try {
    const { execFile } = await import("child_process");
    const { promisify } = await import("util");
    const execFileAsync = promisify(execFile);
    const { writeFile, readFile } = await import("fs/promises");

    await writeFile(tmpIn, buffer);
    await execFileAsync("pdftotext", ["-layout", tmpIn, tmpOut], { timeout: 30000 });
    extractedText = await readFile(tmpOut, "utf-8");
  } catch (e) {
    console.error("[pdf] extraction failed:", e);
    return c.json({ error: "Failed to extract text from PDF. Make sure the file is a valid, text-based PDF." }, 422);
  } finally {
    // Best-effort cleanup even if extraction failed partway through.
    const { unlink } = await import("fs/promises");
    await unlink(tmpIn).catch(() => {});
    await unlink(tmpOut).catch(() => {});
  }

  // Truncate to ~50k chars to stay within DB/AI limits
  if (extractedText.length > 50000) {
    extractedText = extractedText.slice(0, 50000) + "\n\n[TRUNCATED — document exceeds 50,000 characters]";
  }

  if (extractedText.trim().length < 50) {
    return c.json({ error: "Could not extract readable text from this PDF. It may be a scanned image — try a text-based PDF." }, 422);
  }

  const id = crypto.randomUUID();
  await db.insert(manuals).values({
    id,
    userId: u.id,
    filename: file.name,
    extractedText,
    fileKey,
  });

  return c.json({ id, filename: file.name, charCount: extractedText.length });
});

// GET /api/manuals
router.get("/", authMiddleware, authenticatedOnly, async (c) => {
  const u = c.get("user")!;

  if (!(await isLeadOrAdmin(u.id))) {
    return c.json({ error: "Forbidden" }, 403);
  }

  const list = await db
    .select({ id: manuals.id, filename: manuals.filename, createdAt: manuals.createdAt, charCount: manuals.extractedText })
    .from(manuals)
    .where(eq(manuals.userId, u.id));

  return c.json(list.map(m => ({
    id: m.id,
    filename: m.filename,
    createdAt: m.createdAt,
    charCount: typeof m.charCount === "string" ? m.charCount.length : 0,
  })));
});

// DELETE /api/manuals/:id
router.delete("/:id", authMiddleware, authenticatedOnly, async (c) => {
  const u = c.get("user")!;
  const id = c.req.param("id");

  const [manual] = await db.select().from(manuals).where(eq(manuals.id, id));
  if (!manual || manual.userId !== u.id) return c.json({ error: "Not found" }, 404);

  await db.delete(manuals).where(eq(manuals.id, id));
  return c.json({ ok: true });
});

// POST /api/manuals/diagnose — AI diagnosis with manual context
router.post("/diagnose", authMiddleware, authenticatedOnly, rateLimitByUser(20, 60_000), async (c) => {
  const u = c.get("user")!;

  // Check diagnostic access via autumn
  try {
    const { Autumn } = await import("autumn-js");
    const autumn = new Autumn();
    const result = await autumn.check({ customerId: u.id, featureId: "diagnostics", requiredBalance: 1 });
    if (!result.allowed) {
      return c.json({ error: "Monthly diagnostic limit reached. Please upgrade your plan." }, 402);
    }
  } catch { /* allow if check fails */ }

  const body = await c.req.json() as { symptom: string; category?: string; manualId?: string };
  const { symptom, category, manualId } = body;

  if (!symptom?.trim()) return c.json({ error: "No symptom provided." }, 400);

  let manualContext = "";
  let manualName = "";
  if (manualId) {
    const [manual] = await db.select({ extractedText: manuals.extractedText, filename: manuals.filename, userId: manuals.userId })
      .from(manuals)
      .where(eq(manuals.id, manualId));

    if (!manual || manual.extractedText === undefined) {
      return c.json({ error: "Manual not found." }, 404);
    }
    if (manual.userId !== u.id) return c.json({ error: "Forbidden" }, 403);

    manualContext = `\n\nEQUIPMENT MANUAL CONTEXT (from "${manual.filename}"):\n${manual.extractedText}\n`;
    manualName = manual.filename;
  }

  const openai = createOpenAI({
    baseURL: process.env.AI_GATEWAY_BASE_URL,
    apiKey: process.env.AI_GATEWAY_API_KEY,
  });

  const systemPrompt = `You are an industrial maintenance diagnostic expert specializing in food processing plants (e.g., Tyson Foods, JBS, Cargill). Your job is to diagnose equipment faults quickly and accurately for plant maintenance technicians.

Context: Food processing environments — high-sanitation requirements, USDA/FDA compliance, frequent washdown cycles, stainless steel equipment, wet/corrosive conditions, NSF-rated lubricants, daily SSOP/HACCP protocols. Equipment includes conveyors, slicers, grinders, stuffers, packaging lines, blast freezers, chillers, water/brine systems, CIP systems, and more.

Always respond with a JSON object in exactly this structure:
{
  "safety": ["safety note 1", "safety note 2"],
  "loto": false,
  "causes": [
    { "rank": 1, "title": "Most likely cause", "detail": "Explanation" },
    { "rank": 2, "title": "Second cause", "detail": "Explanation" },
    { "rank": 3, "title": "Third cause", "detail": "Explanation" }
  ],
  "quickChecks": {
    "visual": ["check 1", "check 2"],
    "audible": ["sound check"],
    "sensory": ["feel/smell check"]
  },
  "steps": ["Step 1", "Step 2", "Step 3"],
  "followUp": ["Follow-up question 1", "Follow-up question 2"]
}

Set "loto" to true only if lockout/tagout is required before proceeding. In food plants, LOTO is almost always required before reaching into equipment.
Be specific, practical, and prioritize safety. Reference the manual content if provided. Account for food plant conditions: water ingress, caustic/acid cleaners, temperature extremes, slippery floors.
Only return valid JSON — no markdown, no preamble.`;

  const userPrompt = `Equipment category: ${category || "general"}
Symptom / fault description: ${symptom}${manualContext}

Diagnose this fault.`;

  try {
    const { text } = await generateText({
      model: openai("gpt-4o-mini"),
      system: systemPrompt,
      prompt: userPrompt,
      maxTokens: 1500,
    });

    let parsed: unknown;
    try {
      // Strip possible markdown code fences
      const cleaned = text.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```$/i, "").trim();
      parsed = JSON.parse(cleaned);
    } catch {
      return c.json({ error: "AI returned invalid response. Please try again." }, 500);
    }

    const validated = diagnosticResultSchema.safeParse(parsed);
    if (!validated.success) {
      console.error("[ai] diagnosis failed schema validation:", validated.error.flatten());
      return c.json({ error: "AI returned an unexpected response shape. Please try again." }, 500);
    }
    const result = validated.data;

    // Track usage
    try {
      const { Autumn } = await import("autumn-js");
      const autumn = new Autumn();
      await autumn.track({ customerId: u.id, featureId: "diagnostics", value: 1 });
    } catch (e) {
      console.error("[autumn] failed to track diagnostic usage:", e);
    }

    // Save to diagnostic history
    try {
      await db.insert(diagnosticHistory).values({
        id: crypto.randomUUID(),
        userId: u.id,
        symptom,
        category: category ?? "",
        result: JSON.stringify(result),
        manualId: manualId ?? null,
        manualName: manualName || null,
      });
    } catch (e) {
      console.error("[history] failed to save:", e);
    }

    return c.json({ ...result, aiPowered: true, manualUsed: !!manualId });
  } catch (e) {
    console.error("[ai] diagnosis failed:", e);
    return c.json({ error: "AI diagnosis failed. Please try again." }, 500);
  }
});

export default router;
