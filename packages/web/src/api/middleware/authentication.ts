import { createMiddleware } from "hono/factory";
import { auth } from "../auth";

export const authMiddleware = createMiddleware(async (c, next) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  c.set("user", session?.user ?? null);
  c.set("session", session?.session ?? null);
  return next();
});

export const authenticatedOnly = createMiddleware(async (c, next) => {
  if (!c.get("user")) {
    return c.json({ message: "You are not authenticated" }, 401);
  }
  return next();
});
