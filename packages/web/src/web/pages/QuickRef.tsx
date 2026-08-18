import Navbar from "@/components/Navbar";

const FAULT_PRIORITY = [
  { rank: 1, item: "Disconnect switch OFF (end of line)", color: "#ff3333" },
  { rank: 2, item: "Overload tripped", color: "#ff3333" },
  { rank: 3, item: "Safety circuit / interlock not made up", color: "#ff8800" },
  { rank: 4, item: "Sensor misaligned or dirty", color: "#ff8800" },
  { rank: 5, item: "Loose / pulled wires (post-sanitation)", color: "#f5f500" },
  { rank: 6, item: "Air lines connected incorrectly", color: "#f5f500" },
];

const VFD_FAULTS = [
  { code: "OC / OCA", meaning: "Overcurrent — Acceleration", action: "Increase accel time. Check for jam." },
  { code: "OCD", meaning: "Overcurrent — Deceleration", action: "Increase decel time." },
  { code: "OCN", meaning: "Overcurrent — Constant Speed", action: "Check motor load. Look for jam." },
  { code: "GF", meaning: "Ground Fault", action: "Megger test motor. Check cable insulation." },
  { code: "OHT", meaning: "Drive Overtemperature", action: "Check cooling fan. Clean air filters." },
  { code: "OL1", meaning: "Motor Overload", action: "Reduce load. Check FLA setting in parameters." },
  { code: "OL2", meaning: "Drive Overload", action: "Reduce accel. Check if motor is oversized." },
  { code: "UV1", meaning: "Main Circuit Undervoltage", action: "Check input voltage. Verify all 3 phases present." },
  { code: "OV", meaning: "Overvoltage — DC Bus", action: "Increase decel time. Check for regenerative load." },
  { code: "PF", meaning: "Input Phase Loss", action: "Verify all 3 phases at drive input terminals." },
];

const VOLTAGE_REF = [
  { system: "Single Phase 120V", l1: "120V", l2: "—", l3: "—", notes: "L1 to neutral = 120V" },
  { system: "Single Phase 240V", l1: "240V", l2: "—", l3: "—", notes: "L1 to L2 = 240V" },
  { system: "3-Phase 208V", l1: "120V", l2: "120V", l3: "120V", notes: "L-L = 208V, L-N = 120V" },
  { system: "3-Phase 480V", l1: "277V", l2: "277V", l3: "277V", notes: "L-L = 480V, L-N = 277V" },
  { system: "24VDC Controls", l1: "24V", l2: "—", l3: "—", notes: "+ to COM = 24VDC" },
];

const SENSOR_TYPES = [
  { type: "Inductive Proximity", wiring: "BN=24V+ / BU=0V / BK=Signal", note: "Detects metal only. Check mounting gap vs. sensing distance." },
  { type: "Photoelectric (thru-beam)", wiring: "BN=24V+ / BU=0V / BK=Signal", note: "Emitter + Receiver. Align beam, clean lens." },
  { type: "Photoelectric (diffuse)", wiring: "BN=24V+ / BU=0V / BK=Signal", note: "Check background suppression. Clean sensing face." },
  { type: "Capacitive", wiring: "BN=24V+ / BU=0V / BK=Signal", note: "Detects non-metals. Adjust sensitivity pot. Post-washdown issues." },
  { type: "Magnetic Reed", wiring: "2-wire (N/O or N/C)", note: "Cylinder end-of-stroke detection. Check magnet position." },
];

const CONVEYOR_CHECKS = [
  "Belt tracking off: adjust take-up roller or head/tail pulley",
  "Belt slipping: tension belt. Check pulley lagging",
  "Belt not moving: check drive, verify overload not tripped",
  "Belt squealing: bearing failure or belt misalignment",
  "Product jams: check end of belt, transfer points, side guides",
  "Intermittent stops: check safety pull cords and E-stops",
  "Reduced speed: check VFD reference signal, check for mechanical drag",
];

export default function QuickRef() {
  return (
    <div style={{ minHeight: "100vh", background: "#1a1a1a" }}>
      <Navbar />

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "36px 24px" }}>
        <div style={{ marginBottom: 36 }}>
          <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: "#555", letterSpacing: "0.15em", marginBottom: 8 }}>
            // FIELD REFERENCE — PRINT AND POST AT MCC
          </div>
          <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "clamp(2rem, 5vw, 3rem)", letterSpacing: "0.05em", color: "#fff" }}>
            QUICK <span style={{ color: "#f5f500" }}>REFERENCE</span>
          </h1>
          <div style={{ height: 2, width: 60, background: "#f5f500", marginTop: 10 }}></div>
        </div>

        {/* Check First Priority */}
        <section style={{ marginBottom: 40 }}>
          <SectionHeader color="#ff3333" label="CHECK FIRST — REAL-WORLD PRIORITY ORDER" />
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {FAULT_PRIORITY.map((item) => (
              <div key={item.rank} style={{
                display: "flex", gap: 16, alignItems: "center",
                background: "#222", border: "1px solid #2a2a2a",
                borderLeft: `4px solid ${item.color}`, padding: "12px 16px"
              }}>
                <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.8rem", color: item.color, lineHeight: 1, minWidth: 28 }}>
                  {item.rank}
                </span>
                <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "1.05rem", color: "#ddd" }}>
                  {item.item}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* VFD Fault Codes */}
        <section style={{ marginBottom: 40 }}>
          <SectionHeader color="#3399ff" label="COMMON VFD FAULT CODES" />
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.8rem" }}>
              <thead>
                <tr style={{ background: "#2a2a2a" }}>
                  {["CODE", "MEANING", "IMMEDIATE ACTION"].map(h => (
                    <th key={h} style={{ textAlign: "left", padding: "10px 14px", color: "#3399ff", fontWeight: "normal", letterSpacing: "0.1em", borderBottom: "1px solid #333" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {VFD_FAULTS.map((f, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid #2a2a2a" }}>
                    <td style={{ padding: "10px 14px", color: "#f5f500", whiteSpace: "nowrap" }}>{f.code}</td>
                    <td style={{ padding: "10px 14px", color: "#aaa" }}>{f.meaning}</td>
                    <td style={{ padding: "10px 14px", color: "#ccc", fontFamily: "'Barlow Condensed', sans-serif", fontSize: "0.95rem" }}>{f.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Voltage Reference */}
        <section style={{ marginBottom: 40 }}>
          <SectionHeader color="#f5f500" label="VOLTAGE REFERENCE" />
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.8rem" }}>
              <thead>
                <tr style={{ background: "#2a2a2a" }}>
                  {["SYSTEM", "L1", "L2", "L3", "NOTES"].map(h => (
                    <th key={h} style={{ textAlign: "left", padding: "10px 14px", color: "#f5f500", fontWeight: "normal", letterSpacing: "0.1em", borderBottom: "1px solid #333" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {VOLTAGE_REF.map((v, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid #2a2a2a" }}>
                    <td style={{ padding: "10px 14px", color: "#ddd", fontFamily: "'Barlow Condensed', sans-serif", fontSize: "0.95rem" }}>{v.system}</td>
                    <td style={{ padding: "10px 14px", color: "#00cc44" }}>{v.l1}</td>
                    <td style={{ padding: "10px 14px", color: "#00cc44" }}>{v.l2}</td>
                    <td style={{ padding: "10px 14px", color: "#00cc44" }}>{v.l3}</td>
                    <td style={{ padding: "10px 14px", color: "#666", fontFamily: "'Barlow Condensed', sans-serif", fontSize: "0.9rem" }}>{v.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Sensor Wiring */}
        <section style={{ marginBottom: 40 }}>
          <SectionHeader color="#cc44ff" label="SENSOR WIRING QUICK GUIDE" />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 8 }}>
            {SENSOR_TYPES.map((s, i) => (
              <div key={i} style={{ background: "#222", border: "1px solid #333", borderLeft: "4px solid #cc44ff", padding: "14px 16px" }}>
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1rem", letterSpacing: "0.08em", color: "#fff", marginBottom: 6 }}>
                  {s.type}
                </div>
                <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.75rem", color: "#cc44ff", marginBottom: 8 }}>
                  {s.wiring}
                </div>
                <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "0.9rem", color: "#666" }}>
                  {s.note}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Conveyor checks */}
        <section style={{ marginBottom: 40 }}>
          <SectionHeader color="#ff8800" label="CONVEYOR TROUBLESHOOTING SHORTCUTS" />
          <div style={{ background: "#222", border: "1px solid #333" }}>
            {CONVEYOR_CHECKS.map((item, i) => (
              <div key={i} style={{
                display: "flex", gap: 12, padding: "12px 16px",
                borderBottom: i < CONVEYOR_CHECKS.length - 1 ? "1px solid #2a2a2a" : "none",
                alignItems: "flex-start"
              }}>
                <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.75rem", color: "#ff8800", flexShrink: 0, paddingTop: 2 }}>▸</span>
                <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "1rem", color: "#ccc" }}>{item}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Safety reminder */}
        <div style={{ background: "#1e1010", border: "1px solid #ff3333", borderLeft: "4px solid #ff3333", padding: "16px 20px" }}>
          <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1rem", letterSpacing: "0.12em", color: "#ff3333", marginBottom: 8 }}>
            ⚠ SAFETY REMINDER
          </div>
          <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "0.95rem", color: "#ffaaaa", lineHeight: 1.5 }}>
            Always apply LOTO before working on energized equipment. Verify zero energy state. 
            Follow your facility's specific safety procedures. This tool aids diagnosis — 
            it does not replace proper safety protocols or authorized work orders.
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionHeader({ color, label }: { color: string; label: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
      <div style={{ background: color, padding: "4px 12px" }}>
        <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.9rem", letterSpacing: "0.15em", color: "#1a1a1a" }}>
          {label}
        </span>
      </div>
      <div style={{ flex: 1, height: "1px", background: color, opacity: 0.3 }}></div>
    </div>
  );
}
