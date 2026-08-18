import { useState, useEffect } from "react";
import { Link } from "wouter";
import Navbar from "@/components/Navbar";
import { authClient } from "@/lib/auth";

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: string | null;
  createdAt: number;
}

const ROLES = ["member", "lead", "admin"];

const ROLE_COLOR: Record<string, string> = {
  admin: "#ff3333",
  lead: "#f5f500",
  member: "#555",
};

export default function Admin() {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [updating, setUpdating] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (sessionPending) return;
    // No session: the "sign in required" screen renders instead of the
    // loading/table view below, so `loading` is irrelevant here — nothing
    // to fetch, nothing to set.
    if (!session?.user?.id) return;
    fetch("/api/admin/users", { credentials: "include" })
      .then(async r => {
        if (r.status === 403) { setForbidden(true); setLoading(false); return; }
        const data = await r.json() as UserRow[];
        setUsers(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [session?.user?.id, sessionPending]);

  async function changeRole(userId: string, role: string) {
    setUpdating(userId);
    await fetch(`/api/admin/users/${userId}/role`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, role } : u));
    setUpdating(null);
  }

  function formatDate(ms: number) {
    return new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  if (!session) {
    return (
      <div style={{ minHeight: "100vh", background: "#1a1a1a" }}>
        <Navbar />
        <div style={{ maxWidth: 400, margin: "80px auto", padding: "0 24px", textAlign: "center" }}>
          <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "2rem", color: "#fff", marginBottom: 12 }}>SIGN IN REQUIRED</div>
          <Link href="/sign-in"><button style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1rem", letterSpacing: "0.1em", padding: "10px 30px", background: "#f5f500", color: "#1a1a1a", border: "none", cursor: "pointer" }}>▶ SIGN IN</button></Link>
        </div>
      </div>
    );
  }

  if (forbidden) {
    return (
      <div style={{ minHeight: "100vh", background: "#1a1a1a" }}>
        <Navbar />
        <div style={{ maxWidth: 400, margin: "80px auto", padding: "0 24px", textAlign: "center" }}>
          <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "2rem", color: "#ff3333", marginBottom: 8 }}>ACCESS DENIED</div>
          <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "1rem", color: "#666", marginBottom: 20 }}>Admin access required.</div>
          <Link href="/"><button style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.9rem", letterSpacing: "0.1em", padding: "8px 24px", background: "transparent", color: "#888", border: "1px solid #444", cursor: "pointer" }}>← HOME</button></Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#1a1a1a" }}>
      <Navbar />
      <div style={{ background: "#222", borderBottom: "1px solid #333", padding: "10px 24px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 8, height: 8, background: "#ff3333" }}></div>
          <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: "#555", letterSpacing: "0.12em" }}>
            ADMIN PANEL — RESTRICTED ACCESS
          </span>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>
        <div style={{ marginBottom: 28 }}>
          <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: "#555", letterSpacing: "0.15em", marginBottom: 8 }}>
            // USER MANAGEMENT
          </div>
          <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "2.4rem", letterSpacing: "0.05em", color: "#fff", lineHeight: 1 }}>
            ADMIN <span style={{ color: "#ff3333" }}>PANEL</span>
          </h1>
          <div style={{ height: 2, width: 60, background: "#ff3333", marginTop: 10 }}></div>
        </div>

        {/* Stats */}
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 28 }}>
          {[
            { label: "TOTAL USERS", value: users.length },
            { label: "ADMINS", value: users.filter(u => u.role === "admin").length, color: "#ff3333" },
            { label: "LEADS", value: users.filter(u => u.role === "lead").length, color: "#f5f500" },
            { label: "MEMBERS", value: users.filter(u => u.role === "member" || !u.role).length, color: "#555" },
          ].map((stat, i) => (
            <div key={i} style={{ background: "#222", border: "1px solid #333", padding: "14px 20px", minWidth: 100 }}>
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.8rem", color: stat.color ?? "#fff", lineHeight: 1 }}>{stat.value}</div>
              <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.6rem", color: "#555", marginTop: 4, letterSpacing: "0.1em" }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Search */}
        <div style={{ marginBottom: 16 }}>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            style={{ background: "#222", border: "1px solid #444", color: "#fff", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.85rem", padding: "10px 14px", outline: "none", width: "100%", maxWidth: 400, boxSizing: "border-box" }}
          />
        </div>

        {/* User table */}
        {loading ? (
          <div style={{ fontFamily: "'Share Tech Mono', monospace", color: "#555", fontSize: "0.8rem" }}>LOADING USERS...</div>
        ) : (
          <div style={{ background: "#222", border: "1px solid #333" }}>
            {/* Header */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 120px 140px", gap: 16, padding: "10px 16px", background: "#1a1a1a", borderBottom: "1px solid #333" }}>
              {["NAME / EMAIL", "JOINED", "ROLE", "CHANGE ROLE"].map(h => (
                <div key={h} style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.75rem", letterSpacing: "0.12em", color: "#555" }}>{h}</div>
              ))}
            </div>
            {filtered.length === 0 ? (
              <div style={{ padding: "24px 16px", fontFamily: "'Barlow Condensed', sans-serif", fontSize: "0.95rem", color: "#555" }}>No users match search.</div>
            ) : filtered.map((u, i) => (
              <div
                key={u.id}
                style={{
                  display: "grid", gridTemplateColumns: "1fr 1fr 120px 140px", gap: 16,
                  padding: "12px 16px",
                  borderBottom: i < filtered.length - 1 ? "1px solid #2a2a2a" : "none",
                  alignItems: "center",
                }}
              >
                <div>
                  <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "0.95rem", color: "#ddd" }}>{u.name}</div>
                  <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.65rem", color: "#555", marginTop: 2 }}>{u.email}</div>
                </div>
                <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: "#555" }}>
                  {formatDate(u.createdAt)}
                </div>
                <div>
                  <span style={{
                    fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.75rem", letterSpacing: "0.1em",
                    color: ROLE_COLOR[u.role ?? "member"] ?? "#555",
                    padding: "2px 8px", border: `1px solid ${ROLE_COLOR[u.role ?? "member"] ?? "#333"}`,
                  }}>
                    {(u.role ?? "member").toUpperCase()}
                  </span>
                </div>
                <div>
                  <select
                    value={u.role ?? "member"}
                    disabled={updating === u.id}
                    onChange={e => changeRole(u.id, e.target.value)}
                    style={{
                      background: "#1a1a1a", border: "1px solid #444", color: "#ddd",
                      fontFamily: "'Share Tech Mono', monospace", fontSize: "0.75rem",
                      padding: "4px 8px", cursor: "pointer", outline: "none",
                    }}
                  >
                    {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                  {updating === u.id && <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.6rem", color: "#555", marginLeft: 6 }}>saving...</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
