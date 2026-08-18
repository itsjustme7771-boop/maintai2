import { useState } from "react";
import { Link, useLocation } from "wouter";
import { authClient } from "@/lib/auth";

export default function SignUp() {
  const [, navigate] = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    const { error: err } = await authClient.signUp.email({
      name,
      email,
      password,

    });
    setLoading(false);
    if (err) {
      setError(err.message || "Registration failed. Try again.");
    } else {
      navigate("/pricing");
    }
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "#1a1a1a",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px",
      backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Ctext x='18' y='24' font-size='14' fill='%23212121' font-family='monospace'%3E%2B%3C/text%3E%3C/svg%3E\")",
    }}>
      {/* Logo */}
      <Link href="/">
        <div style={{ marginBottom: 40, cursor: "pointer", textAlign: "center" }}>
          <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "2.2rem", letterSpacing: "0.08em", color: "#fff" }}>
            MAINT<span style={{ color: "#f5f500" }}>AI</span>
          </div>
          <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.65rem", color: "#555", letterSpacing: "0.15em" }}>
            INDUSTRIAL DIAGNOSTIC ENGINE
          </div>
        </div>
      </Link>

      {/* Card */}
      <div style={{ width: "100%", maxWidth: 420, background: "#222", border: "1px solid #333", borderTop: "3px solid #f5f500" }}>
        <div style={{ padding: "28px 32px 32px" }}>
          <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.6rem", letterSpacing: "0.08em", color: "#fff", marginBottom: 4 }}>
            CREATE ACCOUNT
          </div>
          <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: "#555", marginBottom: 28, letterSpacing: "0.1em" }}>
            // REGISTER — THEN PICK YOUR PLAN
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.8rem", letterSpacing: "0.12em", color: "#888", display: "block", marginBottom: 6 }}>
                FULL NAME
              </label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                required
                placeholder="J. Smith"
                style={{
                  width: "100%", background: "#1a1a1a", border: "1px solid #444",
                  color: "#fff", fontFamily: "'Share Tech Mono', monospace",
                  fontSize: "0.85rem", padding: "11px 14px", outline: "none", boxSizing: "border-box",
                }}
                onFocus={e => (e.target.style.borderColor = "#f5f500")}
                onBlur={e => (e.target.style.borderColor = "#444")}
              />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.8rem", letterSpacing: "0.12em", color: "#888", display: "block", marginBottom: 6 }}>
                EMAIL
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="tech@plant.com"
                style={{
                  width: "100%", background: "#1a1a1a", border: "1px solid #444",
                  color: "#fff", fontFamily: "'Share Tech Mono', monospace",
                  fontSize: "0.85rem", padding: "11px 14px", outline: "none", boxSizing: "border-box",
                }}
                onFocus={e => (e.target.style.borderColor = "#f5f500")}
                onBlur={e => (e.target.style.borderColor = "#444")}
              />
            </div>

            <div style={{ marginBottom: 24 }}>
              <label style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.8rem", letterSpacing: "0.12em", color: "#888", display: "block", marginBottom: 6 }}>
                PASSWORD
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                placeholder="Min. 8 characters"
                style={{
                  width: "100%", background: "#1a1a1a", border: "1px solid #444",
                  color: "#fff", fontFamily: "'Share Tech Mono', monospace",
                  fontSize: "0.85rem", padding: "11px 14px", outline: "none", boxSizing: "border-box",
                }}
                onFocus={e => (e.target.style.borderColor = "#f5f500")}
                onBlur={e => (e.target.style.borderColor = "#444")}
              />
            </div>

            {error && (
              <div style={{ marginBottom: 16, padding: "10px 14px", background: "#1e1010", border: "1px solid #ff3333", fontFamily: "'Share Tech Mono', monospace", fontSize: "0.75rem", color: "#ff6666" }}>
                ⚠ {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%", background: loading ? "#444" : "#f5f500",
                color: "#1a1a1a", fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "1.1rem", letterSpacing: "0.12em",
                padding: "13px", border: "none",
                cursor: loading ? "not-allowed" : "pointer",
              }}
            >
              {loading ? "CREATING ACCOUNT_" : "▶ CREATE ACCOUNT"}
            </button>
          </form>

          <div style={{ marginTop: 20, textAlign: "center" }}>
            <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "0.95rem", color: "#555" }}>
              Already have an account?{" "}
            </span>
            <Link href="/sign-in">
              <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "0.95rem", color: "#f5f500", cursor: "pointer" }}>
                Sign in →
              </span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
