import { Hono } from "hono";
import { cors } from "hono/cors";
import { auth } from "./auth";
import { authMiddleware, authenticatedOnly } from "./middleware/authentication";
import { autumnHandler } from "autumn-js/hono";
import manualsRouter from "./routes/manuals";
import { getTrustedOrigins } from "./lib/trusted-origins";
import { db } from "./database";
import { user as userTable, diagnosticHistory } from "./database/auth-schema";
import { eq, and, desc } from "drizzle-orm";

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

const trustedOrigins = getTrustedOrigins();

const app = new Hono<{ Variables: Variables }>()
  .use(cors({ origin: trustedOrigins, credentials: true }))
  .on(["GET", "POST"], "/api/auth/*", (c) => auth.handler(c.req.raw))
  .basePath("api");

// Autumn handler — mounted at /api/autumn/* so Vite dev plugin forwards it
app.all("/autumn/*", authMiddleware, autumnIdentify);

// NOTE: Diagnostic quota check + usage tracking are handled atomically inside
// POST /api/manuals/diagnose (check-then-track happens server-side, in a
// single request). We intentionally do not expose separate check/track
// endpoints here — a client-side pre-check followed by a later track call
// would be a check-then-act race between concurrent requests, and could
// allow a user to exceed their metered balance.

// Manuals — PDF upload + AI diagnosis
app.route("/manuals", manualsRouter);

// Diagnostic history
app.get("/history", authMiddleware, authenticatedOnly, async (c) => {
  const u = c.get("user")!;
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
  await db.delete(diagnosticHistory).where(
    and(eq(diagnosticHistory.id, id), eq(diagnosticHistory.userId, u.id))
  );
  return c.json({ ok: true });
});

// Admin: list all users
app.get("/admin/users", authMiddleware, authenticatedOnly, async (c) => {
  const u = c.get("user")!;
  const [me] = await db.select({ role: userTable.role }).from(userTable).where(eq(userTable.id, u.id));
  if (me?.role !== "admin") return c.json({ error: "Forbidden" }, 403);
  const users = await db.select({ id: userTable.id, name: userTable.name, email: userTable.email, role: userTable.role, createdAt: userTable.createdAt }).from(userTable);
  return c.json(users);
});

// Admin: update user role
app.patch("/admin/users/:id/role", authMiddleware, authenticatedOnly, async (c) => {
  const u = c.get("user")!;
  const [me] = await db.select({ role: userTable.role }).from(userTable).where(eq(userTable.id, u.id));
  if (me?.role !== "admin") return c.json({ error: "Forbidden" }, 403);
  const targetId = c.req.param("id");
  const { role } = await c.req.json() as { role: string };
  if (!["member", "lead", "admin"].includes(role)) return c.json({ error: "Invalid role" }, 400);
  await db.update(userTable).set({ role }).where(eq(userTable.id, targetId));
  return c.json({ ok: true });
});

// Current user info including role
app.get("/me", authMiddleware, authenticatedOnly, async (c) => {
  const u = c.get("user")!;
  const [row] = await db.select({ role: userTable.role }).from(userTable).where(eq(userTable.id, u.id));
  return c.json({ ...u, role: row?.role ?? "member" });
});

app.get("/ping", (c) => c.json({ message: `Pong! ${Date.now()}` }, 200));

export type AppType = typeof app;
export default app;
