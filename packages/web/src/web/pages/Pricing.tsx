import { useCustomer, useListPlans } from "autumn-js/react";
import { useLocation } from "wouter";
import Navbar from "@/components/Navbar";
import { authClient } from "@/lib/auth";

const PLAN_META: Record<string, {
  tagline: string;
  color: string;
  badge?: string;
  features: string[];
  notIncluded: string[];
}> = {
  solo: {
    tagline: "One tech. One tool. Zero excuses.",
    color: "#888",
    features: [
      "1 user seat",
      "50 diagnostics / month",
      "All 8 equipment categories",
      "Quick Reference access",
      "Safety-first structured output",
      "+50 diagnostics for $9/mo add-on",
    ],
    notIncluded: ["Team seats", "Priority support"],
  },
  team: {
    tagline: "Your whole crew. One subscription.",
    color: "#f5f500",
    badge: "MOST POPULAR",
    features: [
      "Up to 10 user seats",
      "300 diagnostics / month",
      "All 8 equipment categories",
      "Quick Reference access",
      "Safety-first structured output",
      "+50 diagnostics for $9/mo add-on",
    ],
    notIncluded: ["Priority support"],
  },
  plant: {
    tagline: "Full facility coverage. No limits.",
    color: "#00cc44",
    features: [
      "Unlimited user seats",
      "Unlimited diagnostics",
      "All 8 equipment categories",
      "Quick Reference access",
      "Safety-first structured output",
      "Priority support included",
    ],
    notIncluded: [],
  },
};

const PLAN_ORDER = ["solo", "team", "plant"];
const FALLBACK_PRICES: Record<string, number> = { solo: 19, team: 49, plant: 149 };

export default function Pricing() {
  const { data: plans, isLoading: plansLoading } = useListPlans();
  const { data: customer, attach } = useCustomer();
  const { data: session } = authClient.useSession();
  const [, navigate] = useLocation();

  const activePlanId = customer?.subscriptions?.[0]?.planId ?? null;
  const hasTopup = customer?.subscriptions?.some((s: { planId: string }) => s.planId === "diagnostics-topup") ?? false;

  const plansList = Array.isArray(plans) ? plans : (plans as any)?.list ?? [];
  const sortedPlans = plansList
    .filter((p: any) => PLAN_ORDER.includes(p.id))
    .sort((a: any, b: any) => PLAN_ORDER.indexOf(a.id) - PLAN_ORDER.indexOf(b.id));

  async function handleAttach(planId: string) {
    if (!session) {
      navigate("/sign-up");
      return;
    }
    await attach({ planId, successUrl: `${window.location.origin}/diagnose` });
  }

  return (
    <div style={{ minHeight: "100vh", background: "#1a1a1a" }}>
      <Navbar />

      {/* Header */}
      <section style={{
        borderBottom: "1px solid #333", position: "relative", overflow: "hidden",
        backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Ctext x='18' y='24' font-size='14' fill='%23212121' font-family='monospace'%3E%2B%3C/text%3E%3C/svg%3E\")",
      }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "64px 24px 56px", textAlign: "center" }}>
          <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: "#555", letterSpacing: "0.2em", marginBottom: 12 }}>
            // SUBSCRIPTION PLANS — CHOOSE YOUR TIER
          </div>
          <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "clamp(2.5rem, 6vw, 4.5rem)", letterSpacing: "0.04em", color: "#fff", lineHeight: 1 }}>
            STOP GUESSING.<br />
            <span style={{ color: "#f5f500" }}>START FIXING.</span>
          </h1>
          <div style={{ height: 3, width: 80, background: "#f5f500", margin: "20px auto" }}></div>
          <p style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "1.15rem", color: "#666", maxWidth: 500, margin: "0 auto" }}>
            One tool. Three tiers. Built for the plant floor.
          </p>
        </div>
      </section>

      {/* Pricing cards */}
      <section style={{ maxWidth: 1100, margin: "0 auto", padding: "60px 24px 40px" }}>
        {plansLoading ? (
          <div style={{ textAlign: "center", fontFamily: "'Share Tech Mono', monospace", color: "#555", padding: 60 }}>
            LOADING PLANS<span style={{ animation: "blink 1s step-end infinite" }}>_</span>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 1, background: "#333" }}>
            {sortedPlans.map((plan) => {
              const meta = PLAN_META[plan.id] ?? { tagline: "", color: "#888", features: [], notIncluded: [] };
              const isActive = activePlanId === plan.id;
              const amount = FALLBACK_PRICES[plan.id] ?? 0;
              const interval = "month";

              return (
                <div
                  key={plan.id}
                  style={{
                    background: meta.badge ? "#1e1e14" : "#1a1a1a",
                    padding: "36px 28px",
                    position: "relative",
                    display: "flex",
                    flexDirection: "column",
                    borderTop: `3px solid ${meta.color}`,
                  }}
                >
                  {meta.badge && (
                    <div style={{
                      position: "absolute", top: 0, right: 0,
                      background: "#f5f500", padding: "3px 12px",
                      fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.75rem",
                      letterSpacing: "0.12em", color: "#1a1a1a",
                    }}>
                      {meta.badge}
                    </div>
                  )}

                  {isActive && (
                    <div style={{
                      display: "inline-flex", alignItems: "center", gap: 6,
                      marginBottom: 12, padding: "3px 10px",
                      border: "1px solid #00cc44", width: "fit-content",
                    }}>
                      <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#00cc44" }}></div>
                      <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.65rem", color: "#00cc44", letterSpacing: "0.1em" }}>ACTIVE PLAN</span>
                    </div>
                  )}

                  <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "2rem", letterSpacing: "0.08em", color: meta.color, lineHeight: 1, marginBottom: 4 }}>
                    {plan.name.toUpperCase()}
                  </div>
                  <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "0.95rem", color: "#555", marginBottom: 24, fontStyle: "italic" }}>
                    {meta.tagline}
                  </div>

                  <div style={{ marginBottom: 28 }}>
                    <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "3rem", color: "#fff", lineHeight: 1 }}>
                      ${amount?.toFixed(0)}
                    </span>
                    <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.8rem", color: "#555", marginLeft: 6 }}>
                      / {interval === "month" ? "mo" : interval}
                    </span>
                  </div>

                  <div style={{ flex: 1, marginBottom: 28 }}>
                    {meta.features.map((f, i) => (
                      <div key={i} style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: "flex-start" }}>
                        <span style={{ color: meta.color, fontSize: "0.8rem", flexShrink: 0, marginTop: 2 }}>◆</span>
                        <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "1rem", color: "#ccc" }}>{f}</span>
                      </div>
                    ))}
                    {meta.notIncluded.map((f, i) => (
                      <div key={i} style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: "flex-start" }}>
                        <span style={{ color: "#444", fontSize: "0.8rem", flexShrink: 0, marginTop: 2 }}>◇</span>
                        <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "1rem", color: "#444" }}>{f}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => handleAttach(plan.id)}
                    disabled={isActive}
                    style={{
                      width: "100%",
                      background: isActive ? "transparent" : meta.color === "#f5f500" ? "#f5f500" : "transparent",
                      color: isActive ? "#555" : meta.color === "#f5f500" ? "#1a1a1a" : meta.color,
                      border: isActive ? "1px solid #333" : `1px solid ${meta.color}`,
                      fontFamily: "'Bebas Neue', sans-serif",
                      fontSize: "1.05rem",
                      letterSpacing: "0.12em",
                      padding: "13px",
                      cursor: isActive ? "not-allowed" : "pointer",
                      transition: "all 0.15s",
                    }}
                    onMouseEnter={e => {
                      if (!isActive) {
                        (e.currentTarget as HTMLElement).style.background = meta.color;
                        (e.currentTarget as HTMLElement).style.color = "#1a1a1a";
                      }
                    }}
                    onMouseLeave={e => {
                      if (!isActive) {
                        (e.currentTarget as HTMLElement).style.background = meta.color === "#f5f500" ? "#f5f500" : "transparent";
                        (e.currentTarget as HTMLElement).style.color = meta.color === "#f5f500" ? "#1a1a1a" : meta.color;
                      }
                    }}
                  >
                    {isActive ? "▶ CURRENT PLAN" : session ? `▶ SUBSCRIBE — ${plan.name.toUpperCase()}` : "▶ GET STARTED"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Add-on: Diagnostics Top-up */}
      {activePlanId && activePlanId !== "plant" && (
        <section style={{ maxWidth: 1100, margin: "0 auto", padding: "0 24px 40px" }}>
          <div style={{
            background: "#1a1a1a", border: "1px solid #333", borderLeft: "4px solid #3399ff",
            padding: "24px 28px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16,
          }}>
            <div>
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.1rem", letterSpacing: "0.1em", color: "#3399ff", marginBottom: 4 }}>
                ⊕ DIAGNOSTICS TOP-UP ADD-ON
              </div>
              <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "1rem", color: "#666" }}>
                Running low? Add 50 diagnostics to your current plan for <span style={{ color: "#fff" }}>$9/mo</span>. Resets monthly with your plan.
              </div>
            </div>
            <button
              onClick={() => handleAttach("diagnostics-topup")}
              disabled={hasTopup}
              style={{
                fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.95rem", letterSpacing: "0.1em",
                padding: "10px 28px", background: hasTopup ? "transparent" : "#3399ff",
                color: hasTopup ? "#555" : "#fff", border: hasTopup ? "1px solid #333" : "1px solid #3399ff",
                cursor: hasTopup ? "not-allowed" : "pointer", whiteSpace: "nowrap",
              }}
            >
              {hasTopup ? "▶ ADD-ON ACTIVE" : "▶ ADD $9/MO"}
            </button>
          </div>
        </section>
      )}

      {/* Comparison footer */}
      <section style={{ maxWidth: 1100, margin: "0 auto", padding: "0 24px 60px" }}>
        <div style={{ padding: "24px", background: "#222", border: "1px solid #333", borderLeft: "4px solid #333" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 24 }}>
            {[
              { label: "ALL PLANS INCLUDE", items: ["8 equipment categories", "Safety-first output", "Ranked causes", "Step-by-step resolution", "Quick Reference library"] },
              { label: "BILLING", items: ["Monthly subscription", "Resets every billing cycle", "Cancel anytime", "Secure checkout via Stripe"] },
              { label: "VS. COMPETITORS", items: ["MaintainX Essential: $20/user/mo", "Fiix Professional: $75/user/mo", "MaintAI Team: $49 flat for 10 seats", "Save 80–90% vs. legacy CMMS"] },
            ].map((col) => (
              <div key={col.label}>
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.8rem", letterSpacing: "0.15em", color: "#f5f500", marginBottom: 10 }}>
                  {col.label}
                </div>
                {col.items.map((item, i) => (
                  <div key={i} style={{ display: "flex", gap: 8, marginBottom: 6 }}>
                    <span style={{ color: "#555", fontSize: "0.7rem", flexShrink: 0, marginTop: 3 }}>▸</span>
                    <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "0.9rem", color: "#666" }}>{item}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
