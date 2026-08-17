import { useState, useEffect } from "react";
import { Link } from "wouter";
import Navbar from "@/components/Navbar";
import { authClient } from "@/lib/auth";

interface HistoryItem {
  id: string;
  symptom: string;
  category: string;
  result: string;
  manualName: string | null;
  createdAt: number;
}

interface DiagnosticResult {
  safety: string[];
  loto: boolean;
  causes: { rank: number; title: string; detail: string }[];
  quickChecks: { visual: string[]; audible: string[]; sensory: string[] };
  steps: string[];
  followUp: string[];
  aiPowered?: boolean;
}

const CATEGORY_LABELS: Record<string, string> = {
  conveyor: "CONVEYOR",
  electrical: "ELECTRICAL",
  pneumatic: "PNEUMATIC",
  drive: "VFD / DRIVE",
  sensor: "SENSOR",
  motor: "MOTOR",
  hydraulic: "HYDRAULIC",
  plc: "PLC / CONTROLS",
  compressor: "COMPRESSOR",
  pump: "PUMP / CIP",
  refrigeration: "REFRIGERATION",
  packaging: "PACKAGING",
  boiler: "BOILER / STEAM",
  slicer: "SLICER / GRINDER",
};

export default function History() {
  const { data: session } = authClient.useSession();
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<HistoryItem | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    if (!session?.user?.id) { setLoading(false); return; }
    fetch("/api/history", { credentials: "include" })
      .then(r => r.json())
      .then((data: HistoryItem[]) => { setItems(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [session?.user?.id]);

  async function deleteItem(id: string) {
    setDeleting(id);
    await fetch(`/api/history/${id}`, { method: "DELETE", credentials: "include" });
    setItems(prev => prev.filter(x => x.id !== id));
    if (selected?.id === id) setSelected(null);
    setDeleting(null);
  }

  function formatDate(ms: number) {
    return new Date(ms).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  }

  const parsed = selected ? (() => {
    try { return JSON.parse(selected.result) as DiagnosticResult; } catch { return null; }
  })() : null;

  if (!session) {
    return (
      <div style={{ minHeight: "100vh", background: "#1a1a1a" }}>
        <Navbar />
        <div style={{ maxWidth: 600, margin: "80px auto", padding: "0 24px", textAlign: "center" }}>
          <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "2rem", color: "#fff", marginBottom: 12 }}>SIGN IN TO VIEW HISTORY</div>
          <Link href="/sign-in">
            <button style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1rem", letterSpacing: "0.1em", padding: "10px 30px", background: "#f5f500", color: "#1a1a1a", border: "none", cursor: "pointer" }}>
              ▶ SIGN IN
            </button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#1a1a1a" }}>
      <Navbar />
      <div style={{ background: "#222", borderBottom: "1px solid #333", padding: "10px 24px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 8, height: 8, background: "#f5f500" }}></div>
          <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: "#555", letterSpacing: "0.12em" }}>
            DIAGNOSTIC HISTORY — LAST 50 SESSIONS
          </span>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px", display: "grid", gridTemplateColumns: selected ? "340px 1fr" : "1fr", gap: 20 }}>

        {/* List */}
        <div>
          <div style={{ marginBottom: 20 }}>
            <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "2rem", letterSpacing: "0.05em", color: "#fff", lineHeight: 1 }}>
              HISTORY
            </h1>
            <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.65rem", color: "#555", marginTop: 4 }}>
              {items.length} diagnosis record{items.length !== 1 ? "s" : ""}
            </div>
          </div>

          {loading ? (
            <div style={{ fontFamily: "'Share Tech Mono', monospace", color: "#555", fontSize: "0.8rem" }}>LOADING...</div>
          ) : items.length === 0 ? (
            <div style={{ background: "#222", border: "1px solid #333", padding: "32px 24px", textAlign: "center" }}>
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.2rem", color: "#555", marginBottom: 8 }}>NO HISTORY YET</div>
              <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "0.9rem", color: "#444", marginBottom: 20 }}>Run your first AI diagnosis to see it recorded here.</div>
              <Link href="/diagnose">
                <button style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.9rem", letterSpacing: "0.1em", padding: "8px 22px", background: "#f5f500", color: "#1a1a1a", border: "none", cursor: "pointer" }}>
                  ▶ RUN DIAGNOSIS
                </button>
              </Link>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
              {items.map((item) => {
                const result = (() => { try { return JSON.parse(item.result) as DiagnosticResult; } catch { return null; } })();
                const isSelected = selected?.id === item.id;
                return (
                  <div
                    key={item.id}
                    onClick={() => setSelected(isSelected ? null : item)}
                    style={{
                      background: isSelected ? "#252525" : "#1e1e1e",
                      border: `1px solid ${isSelected ? "#f5f500" : "#2a2a2a"}`,
                      borderLeft: `3px solid ${isSelected ? "#f5f500" : result?.loto ? "#ff3333" : "#444"}`,
                      padding: "12px 14px",
                      cursor: "pointer",
                      transition: "all 0.12s",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        {item.category && (
                          <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.7rem", letterSpacing: "0.12em", color: "#f5f500", marginBottom: 3 }}>
                            {CATEGORY_LABELS[item.category] ?? item.category.toUpperCase()}
                          </div>
                        )}
                        <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "0.95rem", color: "#ddd", lineHeight: 1.3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {item.symptom}
                        </div>
                        <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.6rem", color: "#444", marginTop: 4, display: "flex", gap: 8, flexWrap: "wrap" }}>
                          <span>{formatDate(item.createdAt)}</span>
                          {item.manualName && <span style={{ color: "#00cc44" }}>⊕ {item.manualName}</span>}
                          {result?.loto && <span style={{ color: "#ff3333" }}>LOTO REQ</span>}
                        </div>
                      </div>
                      <button
                        onClick={e => { e.stopPropagation(); deleteItem(item.id); }}
                        disabled={deleting === item.id}
                        style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.6rem", color: "#444", background: "transparent", border: "1px solid #2a2a2a", padding: "3px 8px", cursor: "pointer", flexShrink: 0 }}
                      >
                        {deleting === item.id ? "..." : "DEL"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Detail panel */}
        {selected && parsed && (
          <div style={{ background: "#1e1e1e", border: "1px solid #333", padding: "20px" }}>
            <div style={{ marginBottom: 16, display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8 }}>
              <div>
                {selected.category && (
                  <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.8rem", letterSpacing: "0.12em", color: "#f5f500", marginBottom: 4 }}>
                    {CATEGORY_LABELS[selected.category] ?? selected.category.toUpperCase()}
                  </div>
                )}
                <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "1.1rem", color: "#fff", lineHeight: 1.3, marginBottom: 6 }}>
                  {selected.symptom}
                </div>
                <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.62rem", color: "#555" }}>
                  {formatDate(selected.createdAt)}
                  {selected.manualName && <span style={{ color: "#00cc44", marginLeft: 8 }}>⊕ {selected.manualName}</span>}
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <Link href={`/diagnose`}>
                  <button style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.75rem", letterSpacing: "0.1em", padding: "5px 14px", background: "#f5f500", color: "#1a1a1a", border: "none", cursor: "pointer" }}>
                    ▶ RE-DIAGNOSE
                  </button>
                </Link>
                <button onClick={() => setSelected(null)} style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.65rem", color: "#555", background: "transparent", border: "1px solid #333", padding: "5px 10px", cursor: "pointer" }}>✕</button>
              </div>
            </div>

            <div style={{ height: 1, background: "#2a2a2a", marginBottom: 16 }}></div>

            {/* Safety */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.8rem", letterSpacing: "0.12em", color: "#ff3333", marginBottom: 8 }}>⚠ SAFETY</div>
              {parsed.safety.map((s, i) => (
                <div key={i} style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "0.9rem", color: "#ffaaaa", marginBottom: 4, paddingLeft: 12 }}>▸ {s}</div>
              ))}
            </div>

            {/* Causes */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.8rem", letterSpacing: "0.12em", color: "#f5f500", marginBottom: 8 }}>TOP CAUSES</div>
              {parsed.causes.map((c) => (
                <div key={c.rank} style={{ marginBottom: 8, paddingLeft: 12, borderLeft: `2px solid ${c.rank === 1 ? "#f5f500" : c.rank === 2 ? "#ff8800" : "#444"}` }}>
                  <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.85rem", color: "#ddd" }}>{c.rank}. {c.title}</div>
                  <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "0.85rem", color: "#666" }}>{c.detail}</div>
                </div>
              ))}
            </div>

            {/* Steps */}
            <div>
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.8rem", letterSpacing: "0.12em", color: "#3399ff", marginBottom: 8 }}>STEPS</div>
              {parsed.steps.map((step, i) => (
                <div key={i} style={{ display: "flex", gap: 10, marginBottom: 6 }}>
                  <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: "#3399ff", minWidth: 24, flexShrink: 0 }}>{String(i + 1).padStart(2, "0")}</span>
                  <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "0.9rem", color: "#ccc", lineHeight: 1.4 }}>{step}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
