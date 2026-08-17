import { Link } from "wouter";
import Navbar from "@/components/Navbar";

const CATEGORIES = [
  { id: "conveyor", label: "CONVEYOR", desc: "Belt stopped, tracking issues, jams", icon: "▶▶", color: "#f5f500" },
  { id: "electrical", label: "ELECTRICAL", desc: "No power, overloads, blown fuses", icon: "⚡", color: "#ff8800" },
  { id: "pneumatic", label: "PNEUMATIC", desc: "Cylinders, solenoids, air pressure", icon: "◎", color: "#00cc44" },
  { id: "drive", label: "VFD / DRIVE", desc: "Fault codes, overcurrent, overtemp", icon: "↻", color: "#3399ff" },
  { id: "sensor", label: "SENSOR", desc: "Proximity, photoelectric, no signal", icon: "◈", color: "#cc44ff" },
  { id: "motor", label: "MOTOR", desc: "Won't start, humming, overheating", icon: "⊕", color: "#ff3333" },
  { id: "hydraulic", label: "HYDRAULIC", desc: "Pressure loss, leaks, slow response", icon: "▽", color: "#ff6600" },
  { id: "plc", label: "PLC / CONTROLS", desc: "Faults, I/O issues, HMI errors", icon: "⊞", color: "#00cccc" },
  { id: "compressor", label: "COMPRESSOR", desc: "Air comp faults, unloader, dryer", icon: "◉", color: "#aaaaff" },
  { id: "pump", label: "PUMP / CIP", desc: "Brine, water, CIP sanitation pumps", icon: "⊗", color: "#00ffcc" },
  { id: "refrigeration", label: "REFRIGERATION", desc: "Blast freezer, chiller, ammonia", icon: "❄", color: "#66ccff" },
  { id: "packaging", label: "PACKAGING", desc: "Sealer, film, vacuum, wrapping", icon: "◫", color: "#ffcc00" },
  { id: "boiler", label: "BOILER / STEAM", desc: "Steam, pressure, burner faults", icon: "☁", color: "#ff9966" },
  { id: "slicer", label: "SLICER / GRINDER", desc: "Meat slicers, grinders, blades", icon: "⌿", color: "#ff6699" },
];

const TESTIMONIALS = [
  {
    quote: "Conveyor went down at 2AM, post-sanitation. Pulled up MaintAI, it walked me through the exact E-stop and overload check sequence. Back online in 11 minutes.",
    name: "D. RIVERA",
    title: "Maintenance Tech II — Poultry Processing",
    facility: "Night Shift, 6-Line Facility",
  },
  {
    quote: "Our VFD was throwing an OC fault after every washdown. MaintAI immediately flagged motor winding ground fault from water ingress. We were Meggering within 5 minutes instead of guessing for an hour.",
    name: "K. PETERSON",
    title: "Lead Technician — Red Meat Processing",
    facility: "Cut & Pack Line, 3rd Shift",
  },
  {
    quote: "Uploaded our slicer OEM manual. The AI gave me a diagnosis with the exact error code from page 47 of the manual. That's something I'd have taken 20 minutes to find myself.",
    name: "M. OKAFOR",
    title: "Maintenance Supervisor",
    facility: "Portioning & Packaging Dept",
  },
  {
    quote: "The LOTO checklist alone is worth it. New guys on my team use it every time. Makes me confident they're not skipping steps when I'm not on the floor.",
    name: "T. WHITFIELD",
    title: "Maintenance Manager",
    facility: "Food Processing Plant, 5 Lines",
  },
];

const STATS = [
  { value: "60 SEC", label: "NO-TOOL CHECK" },
  { value: "RANKED", label: "CAUSE PRIORITY" },
  { value: "LOTO", label: "SAFETY PROTOCOL" },
  { value: "ZERO", label: "DOWNTIME GOAL" },
];

export default function Home() {
  return (
    <div style={{ minHeight: "100vh", background: "#1a1a1a" }}>
      <Navbar />

      {/* Hero */}
      <section style={{ position: "relative", overflow: "hidden", borderBottom: "1px solid #333" }}>
        {/* Grid texture */}
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Ctext x='18' y='24' font-size='14' fill='%23282828' font-family='monospace'%3E%2B%3C/text%3E%3C/svg%3E\")",
          backgroundRepeat: "repeat",
          pointerEvents: "none",
        }} />
        <div style={{ position: "relative", maxWidth: 1200, margin: "0 auto", padding: "72px 24px 64px" }}>
          <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.72rem", color: "#555", letterSpacing: "0.2em", marginBottom: 16 }}>
            // INDUSTRIAL MAINTENANCE DIAGNOSTIC ENGINE — BUILD 2.1.0
          </div>
          <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "clamp(3rem, 8vw, 6rem)", letterSpacing: "0.04em", lineHeight: 0.9, color: "#fff", marginBottom: 24 }}>
            DIAGNOSE.<br />
            <span style={{ color: "#f5f500" }}>FIX FAST.</span><br />
            STAY RUNNING.
          </h1>
          <div style={{ height: 3, width: 100, background: "#f5f500", marginBottom: 24 }}></div>
          <p style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "1.2rem", color: "#888", maxWidth: 480, lineHeight: 1.5, marginBottom: 36 }}>
            AI-powered fault diagnosis for high-speed manufacturing. Safety-first. Ranked causes. Actionable steps. Minimum MTTR.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link href="/diagnose">
              <button className="btn-primary" style={{ fontSize: "1.15rem", padding: "14px 40px" }}>
                ▶ START DIAGNOSIS
              </button>
            </Link>
            <Link href="/quickref">
              <button className="btn-outline" style={{ fontSize: "1.05rem", padding: "13px 28px" }}>
                QUICK REF
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <div style={{ background: "#f5f500", borderBottom: "1px solid #ccc000" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px", display: "flex", flexWrap: "wrap" }}>
          {STATS.map((s, i) => (
            <div key={i} style={{
              flex: "1 1 120px",
              padding: "16px 20px",
              borderRight: i < STATS.length - 1 ? "1px solid #d4d400" : "none",
              textAlign: "center",
            }}>
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.6rem", color: "#1a1a1a", letterSpacing: "0.05em" }}>
                {s.value}
              </div>
              <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.6rem", color: "#555", letterSpacing: "0.12em" }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Equipment categories */}
      <section style={{ maxWidth: 1200, margin: "0 auto", padding: "56px 24px" }}>
        <div style={{ marginBottom: 32 }}>
          <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: "#555", letterSpacing: "0.15em", marginBottom: 8 }}>
            // SELECT EQUIPMENT TYPE
          </div>
          <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "2rem", letterSpacing: "0.06em", color: "#fff" }}>
            DIAGNOSE BY CATEGORY
          </h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 1, background: "#333" }}>
          {CATEGORIES.map((cat) => (
            <Link key={cat.id} href={`/diagnose?cat=${cat.id}`}>
              <div style={{
                background: "#1a1a1a",
                padding: "24px 20px",
                cursor: "pointer",
                transition: "background 0.15s",
                borderTop: `3px solid transparent`,
                position: "relative",
                overflow: "hidden",
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.background = "#222";
                (e.currentTarget as HTMLElement).style.borderTopColor = cat.color;
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.background = "#1a1a1a";
                (e.currentTarget as HTMLElement).style.borderTopColor = "transparent";
              }}>
                <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "1.4rem", color: cat.color, marginBottom: 8 }}>
                  {cat.icon}
                </div>
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.1rem", letterSpacing: "0.08em", color: "#fff", marginBottom: 6 }}>
                  {cat.label}
                </div>
                <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "0.9rem", color: "#666", lineHeight: 1.3 }}>
                  {cat.desc}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section style={{ background: "#222", borderTop: "1px solid #333", borderBottom: "1px solid #333" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "56px 24px" }}>
          <div style={{ marginBottom: 36 }}>
            <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: "#555", letterSpacing: "0.15em", marginBottom: 8 }}>
              // RESPONSE PROTOCOL
            </div>
            <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "2rem", letterSpacing: "0.06em", color: "#fff" }}>
              STRUCTURED OUTPUT — EVERY TIME
            </h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 20 }}>
            {[
              { num: "01", label: "SAFETY FIRST", desc: "Hazards, LOTO requirements, energy isolation — before anything else.", color: "#ff3333" },
              { num: "02", label: "TOP 3 CAUSES", desc: "Ranked by real-world frequency. Start with the most common.", color: "#f5f500" },
              { num: "03", label: "60-SEC CHECK", desc: "No tools. Visual, audible, sensory. Fastest path to root cause.", color: "#ff8800" },
              { num: "04", label: "STEP-BY-STEP", desc: "Numbered, actionable steps. One action per line.", color: "#3399ff" },
            ].map((item) => (
              <div key={item.num} style={{ borderLeft: `3px solid ${item.color}`, paddingLeft: 16 }}>
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "2.5rem", color: item.color, lineHeight: 1, marginBottom: 6 }}>
                  {item.num}
                </div>
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1rem", letterSpacing: "0.1em", color: "#fff", marginBottom: 6 }}>
                  {item.label}
                </div>
                <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "0.9rem", color: "#666", lineHeight: 1.4 }}>
                  {item.desc}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section style={{ background: "#1e1e1e", borderTop: "1px solid #2a2a2a", borderBottom: "1px solid #2a2a2a" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "56px 24px" }}>
          <div style={{ marginBottom: 36 }}>
            <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: "#555", letterSpacing: "0.15em", marginBottom: 8 }}>
              // FROM THE FLOOR
            </div>
            <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "2rem", letterSpacing: "0.06em", color: "#fff" }}>
              WHAT TECHS ARE SAYING
            </h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
            {TESTIMONIALS.map((t, i) => (
              <div key={i} style={{ background: "#222", border: "1px solid #2e2e2e", borderLeft: "3px solid #f5f500", padding: "22px 20px", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 16 }}>
                <div>
                  <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.9rem", color: "#f5f500", marginBottom: 12, opacity: 0.4, fontSize: "1.5rem" }}>"</div>
                  <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "1rem", color: "#ccc", lineHeight: 1.55 }}>
                    {t.quote}
                  </div>
                </div>
                <div style={{ borderTop: "1px solid #2a2a2a", paddingTop: 14 }}>
                  <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.9rem", letterSpacing: "0.1em", color: "#f5f500" }}>{t.name}</div>
                  <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.65rem", color: "#666", marginTop: 2 }}>{t.title}</div>
                  <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.6rem", color: "#444", marginTop: 2 }}>{t.facility}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ maxWidth: 1200, margin: "0 auto", padding: "56px 24px", textAlign: "center" }}>
        <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "clamp(2rem, 5vw, 3.5rem)", letterSpacing: "0.04em", color: "#fff", marginBottom: 8 }}>
          EVERY SECOND OF DOWNTIME COSTS MONEY.
        </div>
        <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "1.1rem", color: "#555", marginBottom: 32 }}>
          Get structured, ranked, safety-first diagnostics in seconds.
        </div>
        <Link href="/diagnose">
          <button className="btn-primary" style={{ fontSize: "1.2rem", padding: "16px 48px" }}>
            ▶ START DIAGNOSIS NOW
          </button>
        </Link>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: "1px solid #333", padding: "20px 24px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.1rem", color: "#555", letterSpacing: "0.08em" }}>
            MAINT<span style={{ color: "#f5f500" }}>AI</span> // INDUSTRIAL DIAGNOSTIC ENGINE
          </span>
          <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.65rem", color: "#444" }}>
            FOR QUALIFIED MAINTENANCE TECHNICIANS ONLY — ALWAYS FOLLOW YOUR FACILITY SAFETY PROTOCOLS
          </span>
        </div>
      </footer>
    </div>
  );
}
