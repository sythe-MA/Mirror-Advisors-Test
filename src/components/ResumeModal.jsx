import { useState } from "react";

export default function ResumeModal({ savedState, onResume, onCancel }) {
  const [name, setName] = useState(savedState?.name || "");
  const [examNo, setExamNo] = useState(savedState?.examNo || "");
  const [error, setError] = useState("");

  const handleResume = () => {
    if (!name.trim() || !examNo.trim()) { setError("Please enter both name and exam number."); return; }
    if (
      name.trim().toLowerCase() !== savedState.name.toLowerCase() ||
      examNo.trim().toUpperCase() !== savedState.examNo.toUpperCase()
    ) {
      setError("Name or exam number doesn't match the in-progress exam.");
      return;
    }
    onResume({ ...savedState, tabSwitches: (savedState.tabSwitches || 0) + 1 });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <div style={{ textAlign: "center", marginBottom: "1rem" }}>
          <div style={{ fontSize: "2rem", marginBottom: ".3rem" }}>⏸</div>
          <h3 style={{ marginBottom: ".3rem" }}>Resume Your Exam</h3>
          <p style={{ fontSize: ".82rem", color: "var(--muted)", lineHeight: 1.5 }}>
            Enter your registered name and exam number to continue.
          </p>
        </div>
        <div style={{ background: "var(--warn-bg)", border: "1px solid rgba(230,126,34,.35)", borderRadius: 8, padding: ".7rem .9rem", marginBottom: "1rem", fontSize: ".79rem", color: "#8a4a00", lineHeight: 1.5 }}>
          ⚠ This counts as a tab exit. Your exam timer is still running.
        </div>
        <div className="form-group">
          <label>Full Name (as registered)</label>
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Enter your name" />
        </div>
        <div className="form-group">
          <label>Exam Number</label>
          <input value={examNo} onChange={e => setExamNo(e.target.value)} placeholder="e.g. MA-2024-001" />
        </div>
        {error && <div className="err-msg">{error}</div>}
        <button className="btn-primary" onClick={handleResume} style={{ marginTop: ".8rem" }}>↩ Resume Exam</button>
        <button onClick={onCancel} style={{ background: "none", border: "none", width: "100%", marginTop: ".8rem", fontSize: ".79rem", color: "var(--muted)", cursor: "pointer" }}>
          Go to Homepage Instead
        </button>
      </div>
    </div>
  );
}
