import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { calcFinal } from "../lib/examData";

export default function ResultsPage({ data, onHome }) {
  // If we have an examNo but no full data, look it up
  const fetched = useQuery(
    api.submissions.getByExamNo,
    data.examNo ? { examNo: data.examNo } : "skip"
  );
  const r = fetched || data;
  if (!r || (!r.writtenPct && !data.writtenPct)) {
    return (
      <div style={{ padding: "3rem 1.5rem", textAlign: "center" }}>
        <div style={{ fontSize: "1rem", color: "var(--muted)" }}>
          {fetched === undefined ? "Loading results…" : "No results found for that exam number. Please check your code and try again."}
        </div>
        <button className="btn-nav" style={{ marginTop: "1.5rem" }} onClick={onHome}>← Back to Home</button>
      </div>
    );
  }

  const { writtenScore, voiceScore, final } = calcFinal(r.writtenPct, r.v1Clarity, r.v1Content, r.v2Clarity, r.v2Content);
  const displayScore = final ?? r.writtenPct;
  const away = r.awaySecs || 0;
  const awayStr = away >= 60 ? `${Math.floor(away/60)}m ${away%60}s` : `${away}s`;
  const risk = r.risk || "LOW";

  return (
    <div style={{ padding: "2.5rem 1.5rem" }}>
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        {/* Print header */}
        <div className="pdf-header">
          <h2>Mirror Advisors — Language Proficiency Assessment</h2>
          <p>Official Results Report · Mirror Advisors Test</p>
        </div>

        {/* Exam number reminder */}
        <div style={{ background: "var(--navy)", borderRadius: 12, padding: "1.3rem 1.5rem", textAlign: "center", marginBottom: "1.2rem", border: "1px solid rgba(201,168,76,.3)" }}>
          <p style={{ fontSize: ".8rem", color: "rgba(255,255,255,.6)", marginBottom: ".4rem" }}>Your Exam Number — save this to view your results later</p>
          <div style={{ fontSize: "1.6rem", fontWeight: 700, color: "var(--gold-light)", letterSpacing: ".12em", fontFamily: "monospace" }}>{r.examNo}</div>
          <div style={{ fontSize: ".74rem", color: "rgba(255,255,255,.45)", marginTop: ".4rem", lineHeight: 1.5 }}>Use this number on the "View My Results" tab at the homepage to retrieve and download your report.</div>
        </div>

        {/* Hero */}
        <div style={{ background: "var(--navy)", borderRadius: 16, padding: "2.2rem", textAlign: "center", marginBottom: "1.3rem", borderBottom: "3px solid var(--gold)" }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.4rem", color: "#fff", marginBottom: ".3rem" }}>Assessment Complete</h2>
          <p style={{ color: "rgba(255,255,255,.6)", fontSize: ".8rem", marginTop: 3 }}>{r.name} · Exam: {r.examNo}</p>
          <div style={{ width: 110, height: 110, borderRadius: "50%", border: "4px solid var(--gold)", margin: "1.1rem auto", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
            <span style={{ fontSize: "1.75rem", fontWeight: 700, color: "var(--gold-light)" }}>{displayScore}</span>
            <span style={{ fontSize: ".67rem", color: "rgba(255,255,255,.5)" }}>/ 100</span>
          </div>
          <div style={{ display: "inline-block", padding: "5px 17px", borderRadius: 20, background: "rgba(201,168,76,.15)", border: "1px solid rgba(201,168,76,.4)", color: "var(--gold-light)", fontSize: ".8rem", fontWeight: 500 }}>{r.level}</div>
        </div>

        {/* Integrity */}
        <div className="cheat-sum" style={{ background: "var(--warn-bg)", border: "1.5px solid rgba(230,126,34,.4)", borderRadius: 12, padding: ".9rem 1.1rem", marginBottom: "1.1rem" }}>
          <h4 style={{ fontSize: ".78rem", fontWeight: 600, color: "var(--warn)", marginBottom: 9, textTransform: "uppercase", letterSpacing: ".06em" }}>⚠ Integrity Monitoring Report</h4>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 7 }}>
            {[["Tab Exits", r.tabSwitches || 0], ["Time Away", awayStr], ["Risk Level", risk]].map(([l,v]) => (
              <div key={l} style={{ textAlign: "center", background: "rgba(230,126,34,.08)", borderRadius: 8, padding: 7 }}>
                <div style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--warn)" }}>{v}</div>
                <div style={{ fontSize: ".67rem", color: "#8a4a00", textTransform: "uppercase", letterSpacing: ".05em" }}>{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Breakdown */}
        <div className="result-bd" style={{ background: "#fff", borderRadius: 12, border: "1.5px solid var(--border)", overflow: "hidden", marginBottom: "1.1rem" }}>
          {[
            ["Grammar & Structure", r.grammar + "%"],
            ["Reading Comprehension", r.reading + "%"],
            ["Vocabulary", r.vocabulary + "%"],
            ["Error Detection", r.errorDetection + "%"],
            ["Written Score (80% weight)", Math.round((r.writtenPct || 0) * 0.8) + " pts"],
            ["Voice Score (20% weight)", voiceScore != null ? voiceScore.toFixed(1) + " pts (graded)" : "Pending voice grading"],
            ["Final Score", final != null ? final + "%" : "Pending voice grading"],
            ["Time Used", r.timeUsed || "—"],
            ["Voice Response 1", r.v1Clarity != null ? `✓ Graded (clarity: ${r.v1Clarity}/10, content: ${r.v1Content}/10)` : r.voice1Done ? "Recorded — pending grading" : "Not completed"],
            ["Voice Response 2", r.v2Clarity != null ? `✓ Graded (clarity: ${r.v2Clarity}/10, content: ${r.v2Content}/10)` : r.voice2Done ? "Recorded — pending grading" : "Not completed"],
          ].map(([l, v], i, arr) => (
            <div key={l} className="rb-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 18px", borderBottom: i < arr.length - 1 ? "1px solid var(--border)" : "none", fontSize: ".87rem" }}>
              <span style={{ color: "var(--muted)" }}>{l}</span>
              <span style={{ fontWeight: 500, color: "var(--navy)" }}>{v}</span>
            </div>
          ))}
        </div>

        <div className="result-note" style={{ fontSize: ".8rem", color: "var(--muted)", textAlign: "center", lineHeight: 1.6, padding: ".9rem", background: "var(--cream-dark)", borderRadius: 8, marginBottom: ".8rem" }}>
          Your results and voice recordings have been saved. Your final score will include voice grading once reviewed by the assessment team.
        </div>

        <button onClick={() => window.print()} style={{ width: "100%", padding: 11, background: "transparent", color: "var(--navy)", border: "1.5px solid var(--gold)", borderRadius: 8, fontSize: ".88rem", fontWeight: 500, fontFamily: "'DM Sans', sans-serif", cursor: "pointer", marginBottom: ".6rem" }}>
          ⬇ Download PDF Copy of Results
        </button>
        <button className="btn-nav" style={{ width: "100%", textAlign: "center" }} onClick={onHome}>← Back to Home</button>
      </div>
    </div>
  );
}
