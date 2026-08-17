import { Link, useLocation } from "wouter";
import { authClient } from "@/lib/auth";
import { useCustomer } from "autumn-js/react";

export default function Navbar() {
  const [location, navigate] = useLocation();
  const { data: session } = authClient.useSession();
  const { data: customer } = useCustomer();

  const activePlanId = customer?.subscriptions?.[0]?.planId ?? null;
  const planLabel = activePlanId ? activePlanId.toUpperCase() : null;
  const planColor: Record<string, string> = { solo: "#888", team: "#f5f500", plant: "#00cc44" };

  async function handleSignOut() {
    await authClient.signOut();
    navigate("/");
  }

  return (
    <header style={{ borderBottom: "1px solid #333", background: "#1a1a1a", position: "sticky", top: 0, zIndex: 50 }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 56, gap: 12 }}>
        {/* Logo */}
        <Link href="/">
          <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", textDecoration: "none", flexShrink: 0 }}>
            <div style={{ width: 28, height: 28, background: "#f5f500", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M8 1L14 5V11L8 15L2 11V5L8 1Z" stroke="#1a1a1a" strokeWidth="1.5" fill="none"/>
                <circle cx="8" cy="8" r="2" fill="#1a1a1a"/>
              </svg>
            </div>
            <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.4rem", color: "#fff", letterSpacing: "0.08em" }}>
              MAINT<span style={{ color: "#f5f500" }}>AI</span>
            </span>
          </div>
        </Link>

        {/* Nav links */}
        <nav style={{ display: "flex", gap: 2, flex: 1, justifyContent: "center" }}>
          {[
            { href: "/", label: "HOME" },
            { href: "/diagnose", label: "DIAGNOSE" },
            { href: "/history", label: "HISTORY", authOnly: true },
            { href: "/quickref", label: "QUICK REF" },
            { href: "/pricing", label: "PRICING" },
          ].filter(l => !("authOnly" in l && l.authOnly) || !!session).map(({ href, label }) => (
            <Link key={href} href={href}>
              <span style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "0.9rem",
                letterSpacing: "0.1em",
                padding: "6px 12px",
                color: location === href ? "#f5f500" : "#888",
                borderBottom: location === href ? "2px solid #f5f500" : "2px solid transparent",
                cursor: "pointer",
                transition: "color 0.15s",
                textDecoration: "none",
                display: "inline-block",
                whiteSpace: "nowrap",
              }}>
                {label}
              </span>
            </Link>
          ))}
        </nav>

        {/* Right side */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
          {session ? (
            <>
              {/* Plan badge */}
              {planLabel && (
                <div style={{
                  padding: "3px 10px",
                  border: `1px solid ${planColor[activePlanId!] ?? "#555"}`,
                  display: "flex", alignItems: "center", gap: 6,
                }}>
                  <div style={{ width: 5, height: 5, borderRadius: "50%", background: planColor[activePlanId!] ?? "#555" }}></div>
                  <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.62rem", color: planColor[activePlanId!] ?? "#555", letterSpacing: "0.08em" }}>
                    {planLabel}
                  </span>
                </div>
              )}
              {/* User */}
              <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.65rem", color: "#555", maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {session.user.name || session.user.email}
              </span>
              <button
                onClick={handleSignOut}
                style={{
                  fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.8rem",
                  letterSpacing: "0.1em", padding: "5px 12px",
                  background: "transparent", color: "#555",
                  border: "1px solid #333", cursor: "pointer",
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = "#ff3333"; (e.currentTarget as HTMLElement).style.borderColor = "#ff3333"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = "#555"; (e.currentTarget as HTMLElement).style.borderColor = "#333"; }}
              >
                SIGN OUT
              </button>
            </>
          ) : (
            <>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#00cc44" }}></div>
              <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: "#555", letterSpacing: "0.05em" }}>ONLINE</span>
              <Link href="/sign-in">
                <button style={{
                  fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.85rem",
                  letterSpacing: "0.1em", padding: "6px 16px",
                  background: "transparent", color: "#f5f500",
                  border: "1px solid #f5f500", cursor: "pointer",
                }}>
                  SIGN IN
                </button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
