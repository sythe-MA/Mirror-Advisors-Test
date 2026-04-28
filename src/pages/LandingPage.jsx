import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";

export default function LandingPage({ onStartExam, onViewResults, onAdminLogin }) {
  const [tab, setTab] = useState("exam"); // exam | results | login
  const [name, setName] = useState("");
  const [examNo, setExamNo] = useState("");
  const [lookupNo, setLookupNo] = useState("");
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const markUsed = useMutation(api.examCodes.markUsed);
  const codeData = useQuery(api.examCodes.verify, tab === "exam" && examNo.length > 2 ? { code: examNo.toUpperCase() } : "skip");
  const loginQuery = useQuery(api.auth.login, tab === "login" && loginUser && loginPass ? { username: loginUser, password: loginPass } : "skip");

  const handleStartExam = async () => {
    setError("");
    if (!name.trim() || !examNo.trim()) { setError("Please enter both your full name and exam number."); return; }
    const code = await fetch; // just use codeData
    if (!codeData) { setError("This exam number is not recognised. Please check the code given to you by your administrator."); return; }
    if (codeData.used) { setError("This exam number has already been used. Each code allows only one attempt."); return; }
    setLoading(true);
    try {
      const examType = await markUsed({ code: examNo.toUpperCase(), name: name.trim() });
      onStartExam({ name: name.trim(), examNo: examNo.toUpperCase(), examType, step: 0, answers: {}, timeLeft: 900, tabSwitches: 0, awaySecs: 0, vDone: [false, false], vB64: ["", ""] });
    } catch (e) {
      setError(e.message || "Failed to start exam.");
    }
    setLoading(false);
  };

  const handleLookup = async () => {
    setError("");
    if (!lookupNo.trim()) { setError("Please enter your exam number."); return; }
    // This is handled by the parent via useQuery — just navigate
    onViewResults({ examNo: lookupNo.trim().toUpperCase() });
  };

  const handleAdminLogin = () => {
    setError("");
    if (!loginUser || !loginPass) { setError("Please enter username and password."); return; }
    if (loginQuery === undefined) { setError("Checking..."); return; }
    if (!loginQuery) { setError("Invalid username or password."); return; }
    onAdminLogin(loginQuery);
  };

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "2.5rem 1.5rem", background: "linear-gradient(160deg,#0D1B2A 0%,#1A2E45 50%,#0D1B2A 100%)", minHeight: "calc(100vh - 66px)" }}>
      <div style={{ background: "var(--cream)", borderRadius: 16, padding: "2.5rem 3rem", width: "100%", maxWidth: 500, border: "1px solid var(--border)" }}>
        {/* Toggle */}
        <div style={{ display: "flex", gap: 0, marginBottom: "1.4rem", border: "1.5px solid var(--border)", borderRadius: 8, overflow: "hidden" }}>
          {[["exam","📝 Take Exam"],["results","📊 View Results"],["login","🔑 Admin"]].map(([key,label]) => (
            <button key={key} onClick={() => { setTab(key); setError(""); }} style={{ flex: 1, padding: 9, background: tab === key ? "var(--navy)" : "transparent", color: tab === key ? "var(--gold-light)" : "var(--muted)", border: "none", fontSize: ".82rem", fontFamily: "'DM Sans', sans-serif", cursor: "pointer", transition: "all .2s" }}>{label}</button>
          ))}
        </div>

        {tab === "exam" && (
          <>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.8rem", color: "var(--navy)", marginBottom: ".3rem" }}>Begin Your Assessment</h2>
            <p style={{ fontSize: ".85rem", color: "var(--muted)", marginBottom: "1.4rem", lineHeight: 1.5 }}>This official examination includes voice response and written sections. All activity is monitored.</p>
            <div className="deco-line"></div>
            <div className="pills">
              <span className="pill">🎙 2 Voice Sections</span>
              <span className="pill">📝 24 Written Questions</span>
              <span className="pill">⏱ 15 Minutes</span>
              <span className="pill">🔒 One Attempt Only</span>
              <span className="pill">👁 Tab Monitoring Active</span>
            </div>
            <div className="form-group"><label>Full Name</label><input value={name} onChange={e => setName(e.target.value)} placeholder="Enter your full name" /></div>
            <div className="form-group"><label>Exam Number</label><input value={examNo} onChange={e => setExamNo(e.target.value)} placeholder="e.g. MA-2024-001" /></div>
            {error && <div className="err-msg">{error}</div>}
            <button className="btn-primary" onClick={handleStartExam} disabled={loading} style={{ marginTop: ".5rem" }}>
              {loading ? <><span className="spinner"></span>Starting…</> : "Start Assessment →"}
            </button>
            <p style={{ fontSize: ".71rem", color: "var(--muted)", marginTop: "1rem", textAlign: "center" }}>Each exam number allows only one attempt. Tab switching is logged and reported.</p>
          </>
        )}

        {tab === "results" && (
          <>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.8rem", color: "var(--navy)", marginBottom: ".3rem" }}>View Your Results</h2>
            <p style={{ fontSize: ".85rem", color: "var(--muted)", marginBottom: "1.4rem", lineHeight: 1.5 }}>Enter your exam number to retrieve your results and download a PDF copy.</p>
            <div className="deco-line"></div>
            <div className="form-group"><label>Exam Number</label><input value={lookupNo} onChange={e => setLookupNo(e.target.value)} placeholder="e.g. MA-2024-001" onKeyDown={e => e.key === "Enter" && handleLookup()} /></div>
            {error && <div className="err-msg">{error}</div>}
            <button className="btn-primary" onClick={handleLookup}>Retrieve Results →</button>
            <p style={{ fontSize: ".71rem", color: "var(--muted)", marginTop: "1rem", textAlign: "center" }}>Your exam number was shown on your results screen after completing the exam.</p>
          </>
        )}

        {tab === "login" && (
          <>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.8rem", color: "var(--navy)", marginBottom: ".3rem" }}>Admin Access</h2>
            <p style={{ fontSize: ".85rem", color: "var(--muted)", marginBottom: "1.4rem", lineHeight: 1.5 }}>Login to manage exam codes, view submissions, and grade recordings.</p>
            <div className="deco-line"></div>
            <div className="form-group"><label>Username</label><input value={loginUser} onChange={e => setLoginUser(e.target.value)} placeholder="Username" /></div>
            <div className="form-group"><label>Password</label><input type="password" value={loginPass} onChange={e => setLoginPass(e.target.value)} placeholder="Password" onKeyDown={e => e.key === "Enter" && handleAdminLogin()} /></div>
            {error && <div className="err-msg">{error}</div>}
            <button className="btn-primary" onClick={handleAdminLogin}>Login to Dashboard</button>
          </>
        )}
      </div>
    </div>
  );
}
