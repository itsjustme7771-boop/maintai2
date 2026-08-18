// Centralized allowlist of origins trusted for CORS + Better Auth CSRF-style
// origin checks. Using "*" here would allow any website to make credentialed
// requests against this API — instead we derive a small explicit allowlist
// from configuration.
//
// Add additional trusted origins (e.g. a custom domain, a staging URL, or the
// Electron/mobile shell's dev server) via the EXTRA_TRUSTED_ORIGINS env var
// as a comma-separated list.
export function getTrustedOrigins(): string[] {
  const origins = new Set<string>();

  // Local development
  origins.add("http://localhost:4200");
  origins.add("http://localhost:5164");
  origins.add("http://127.0.0.1:4200");

  if (process.env.WEBSITE_URL) {
    try {
      origins.add(new URL(process.env.WEBSITE_URL).origin);
    } catch {
      // ignore malformed WEBSITE_URL
    }
  }

  if (process.env.RUNABLE_URL) {
    try {
      origins.add(new URL(process.env.RUNABLE_URL).origin);
    } catch {
      // ignore malformed RUNABLE_URL
    }
  }

  if (process.env.EXTRA_TRUSTED_ORIGINS) {
    for (const raw of process.env.EXTRA_TRUSTED_ORIGINS.split(",")) {
      const trimmed = raw.trim();
      if (!trimmed) continue;
      try {
        origins.add(new URL(trimmed).origin);
      } catch {
        // ignore malformed entries
      }
    }
  }

  return Array.from(origins);
}
