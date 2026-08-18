import Navbar from "@/components/Navbar";
import DiagnosticEngine from "@/components/DiagnosticEngine";
import { useSearch } from "wouter";

export default function Diagnose() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const cat = params.get("cat") || "";

  return (
    <div style={{ minHeight: "100vh", background: "#1a1a1a" }}>
      <Navbar />
      {/* Top bar */}
      <div style={{ background: "#222", borderBottom: "1px solid #333", padding: "10px 24px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 8, height: 8, background: "#f5f500" }}></div>
          <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: "#555", letterSpacing: "0.12em" }}>
            DIAGNOSTIC SESSION ACTIVE — DESCRIBE FAULT BELOW
          </span>
        </div>
      </div>
      {/* Crosshatch bg */}
      <div style={{
        minHeight: "calc(100vh - 108px)",
        backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Ctext x='18' y='24' font-size='14' fill='%23212121' font-family='monospace'%3E%2B%3C/text%3E%3C/svg%3E\")",
        backgroundRepeat: "repeat",
      }}>
        <DiagnosticEngine initialCategory={cat} />
      </div>
    </div>
  );
}
