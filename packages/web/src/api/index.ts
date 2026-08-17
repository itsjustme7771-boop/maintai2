import { Hono } from "hono";
import { cors } from "hono/cors";
import { auth } from "./auth";
import { authMiddleware, authenticatedOnly } from "./middleware/authentication";
import { autumnHandler } from "autumn-js/hono";
import { Autumn } from "autumn-js";
import manualsRouter from "./routes/manuals";

type Variables = {
  user: { id: string; name: string; email: string } | null;
  session: object | null;
};

const autumnIdentify = autumnHandler({
  pathPrefix: "/api/autumn",
  identify: async (c) => {
    const user = c.get("user");
    if (!user) return null;
    return { customerId: user.id, customerData: { name: user.name, email: user.email } };
  },
});

const app = new Hono<{ Variables: Variables }>()
  .use(cors({ origin: "*" }))
  .on(["GET", "POST"], "/api/auth/*", (c) => auth.handler(c.req.raw))
  .basePath("api");

// Autumn handler — mounted at /api/autumn/* so Vite dev plugin forwards it
app.all("/autumn/*", authMiddleware, autumnIdentify);

// Check diagnostic access
app.post("/check-diagnostic", authMiddleware, authenticatedOnly, async (c) => {
  const user = c.get("user")!;
  const autumn = new Autumn();
  const result = await autumn.check({
    customerId: user.id,
    featureId: "diagnostics",
    requiredBalance: 1,
  });
  return c.json({ allowed: result.allowed, balance: result.balance }, 200);
});

// Track diagnostic usage
app.post("/track-diagnostic", authMiddleware, authenticatedOnly, async (c) => {
  const user = c.get("user")!;
  const autumn = new Autumn();
  await autumn.track({ customerId: user.id, featureId: "diagnostics", value: 1 });
  return c.json({ ok: true }, 200);
});

// Manuals — PDF upload + AI diagnosis
app.route("/manuals", manualsRouter);

// Diagnostic history
app.get("/history", authMiddleware, authenticatedOnly, async (c) => {
  const u = c.get("user")!;
  const { db } = await import("./database");
  const { diagnosticHistory } = await import("./database/auth-schema");
  const { eq, desc } = await import("drizzle-orm");
  const rows = await db
    .select()
    .from(diagnosticHistory)
    .where(eq(diagnosticHistory.userId, u.id))
    .orderBy(desc(diagnosticHistory.createdAt))
    .limit(50);
  return c.json(rows);
});

app.delete("/history/:id", authMiddleware, authenticatedOnly, async (c) => {
  const u = c.get("user")!;
  const id = c.req.param("id");
  const { db } = await import("./database");
  const { diagnosticHistory } = await import("./database/auth-schema");
  const { eq, and } = await import("drizzle-orm");
  await db.delete(diagnosticHistory).where(
    and(eq(diagnosticHistory.id, id), eq(diagnosticHistory.userId, u.id))
  );
  return c.json({ ok: true });
});

// Admin: list all users
app.get("/admin/users", authMiddleware, authenticatedOnly, async (c) => {
  const u = c.get("user")!;
  const { db } = await import("./database");
  const { user } = await import("./database/auth-schema");
  const { eq } = await import("drizzle-orm");
  const [me] = await db.select({ role: user.role }).from(user).where(eq(user.id, u.id));
  if (me?.role !== "admin") return c.json({ error: "Forbidden" }, 403);
  const users = await db.select({ id: user.id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt }).from(user);
  return c.json(users);
});

// Admin: update user role
app.patch("/admin/users/:id/role", authMiddleware, authenticatedOnly, async (c) => {
  const u = c.get("user")!;
  const { db } = await import("./database");
  const { user } = await import("./database/auth-schema");
  const { eq } = await import("drizzle-orm");
  const [me] = await db.select({ role: user.role }).from(user).where(eq(user.id, u.id));
  if (me?.role !== "admin") return c.json({ error: "Forbidden" }, 403);
  const targetId = c.req.param("id");
  const { role } = await c.req.json() as { role: string };
  if (!["member", "lead", "admin"].includes(role)) return c.json({ error: "Invalid role" }, 400);
  await db.update(user).set({ role }).where(eq(user.id, targetId));
  return c.json({ ok: true });
});

// Current user info including role
app.get("/me", authMiddleware, authenticatedOnly, async (c) => {
  const u = c.get("user")!;
  const { db } = await import("./database");
  const { user } = await import("./database/auth-schema");
  const { eq } = await import("drizzle-orm");
  const [row] = await db.select({ role: user.role }).from(user).where(eq(user.id, u.id));
  return c.json({ ...u, role: row?.role ?? "member" });
});

app.get("/ping", (c) => c.json({ message: `Pong! ${Date.now()}` }, 200));

export type AppType = typeof app;
export default app;
