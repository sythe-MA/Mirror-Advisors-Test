import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { DEFAULT_PM, DEFAULT_DEV } from "../../lib/examData";

export default function QuestionsTab({ admin }) {
  const [qTab, setQTab] = useState("pm");
  const [data, setData] = useState(null);
  const [saveMsg, setSaveMsg] = useState("");

  const savedPM = useQuery(api.questionSets.get, { examType: "pm" });
  const savedDEV = useQuery(api.questionSets.get, { examType: "dev" });
  const saveQSet = useMutation(api.questionSets.save);
  const resetQSet = useMutation(api.questionSets.reset);

  useEffect(() => {
    const saved = qTab === "pm" ? savedPM : savedDEV;
    const def = qTab === "pm" ? DEFAULT_PM : DEFAULT_DEV;
    setData(JSON.parse(JSON.stringify(saved || def)));
  }, [qTab, savedPM, savedDEV]);

  const handleSave = async () => {
    await saveQSet({ examType: qTab, data: JSON.stringify(data), updatedBy: admin.username });
    setSaveMsg("✓ Saved!");
    setTimeout(() => setSaveMsg(""), 2500);
  };

  const handleReset = async () => {
    if (!confirm(`Reset all ${qTab === "dev" ? "Developer" : "Project Manager"} questions to default?`)) return;
    await resetQSet({ examType: qTab });
    const def = qTab === "pm" ? DEFAULT_PM : DEFAULT_DEV;
    setData(JSON.parse(JSON.stringify(def)));
    setSaveMsg("✓ Reset to defaults.");
    setTimeout(() => setSaveMsg(""), 2500);
  };

  const updateVoice = (vi, field, val) => {
    const d = JSON.parse(JSON.stringify(data));
    d.voice[vi][field] = val;
    setData(d);
  };

  const updateQuestion = (si, qi, field, val) => {
    const d = JSON.parse(JSON.stringify(data));
    d.sections[si].questions[qi][field] = val;
    setData(d);
  };

  const updateOption = (si, qi, oi, val) => {
    const d = JSON.parse(JSON.stringify(data));
    d.sections[si].questions[qi].options[oi] = val;
    setData(d);
  };

  const setAnswer = (si, qi, oi) => {
    const d = JSON.parse(JSON.stringify(data));
    d.sections[si].questions[qi].answer = oi;
    setData(d);
  };

  const addQuestion = (si) => {
    const d = JSON.parse(JSON.stringify(data));
    const sec = d.sections[si];
    const hasPassage = sec.questions.length > 0 && sec.questions[0].passage !== undefined;
    sec.questions.push({ id: sec.id + "_q" + Date.now(), ...(hasPassage ? { passage: "" } : {}), text: "", options: ["", "", "", ""], answer: 0 });
    setData(d);
  };

  const removeQuestion = (si, qi) => {
    const d = JSON.parse(JSON.stringify(data));
    if (d.sections[si].questions.length <= 1) { alert("Each section must have at least one question."); return; }
    d.sections[si].questions.splice(qi, 1);
    setData(d);
  };

  if (!data) return <div style={{ padding: "2rem", color: "var(--muted)" }}>Loading…</div>;

  const isMasterOrSub = true; // both can edit

  return (
    <div className="cred-section">
      <h3>📝 Exam Question Management</h3>
      <p style={{ fontSize: ".81rem", color: "var(--muted)", marginBottom: "1rem" }}>Edit questions for each exam type. Changes apply to future exams immediately.</p>

      <div style={{ display: "flex", gap: 8, marginBottom: "1.3rem" }}>
        {[["pm","📋 General Project Manager"],["dev","💻 Developer"]].map(([k,l]) => (
          <button key={k} className={`a-tab${qTab===k?" active":""}`} onClick={() => setQTab(k)}>{l}</button>
        ))}
      </div>

      {/* Save / Reset bar */}
      <div style={{ display: "flex", gap: 9, alignItems: "center", justifyContent: "flex-end", padding: ".8rem 0", borderBottom: "1px solid var(--border)", marginBottom: "1rem" }}>
        <button onClick={handleReset} style={{ padding: "7px 14px", background: "transparent", color: "var(--muted)", border: "1.5px solid var(--border)", borderRadius: 6, fontSize: ".75rem", cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>↺ Reset to Default</button>
        <span style={{ fontSize: ".78rem", color: "var(--success)", flex: 1 }}>{saveMsg}</span>
        <button onClick={handleSave} style={{ padding: "7px 18px", background: "var(--success)", color: "#fff", border: "none", borderRadius: 6, fontSize: ".78rem", cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>💾 Save All Changes</button>
      </div>

      {/* Voice questions */}
      <div style={{ background: "var(--white)", border: "1.5px solid var(--border)", borderRadius: 10, padding: "1rem 1.2rem", marginBottom: "1rem" }}>
        <h4 style={{ fontSize: ".88rem", fontWeight: 600, color: "var(--navy)", marginBottom: ".8rem" }}>🎙 Voice Response Questions</h4>
        {data.voice.map((vq, vi) => (
          <div key={vi} style={{ background: "var(--cream)", borderRadius: 8, padding: ".9rem 1rem", marginBottom: ".7rem", border: "1px solid rgba(201,168,76,.3)" }}>
            <div style={{ fontSize: ".72rem", fontWeight: 600, color: "var(--gold)", marginBottom: 4, textTransform: "uppercase" }}>Voice {vi+1} — Question</div>
            <textarea value={vq.question} onChange={e => updateVoice(vi, "question", e.target.value)} rows={3} style={{ width: "100%", padding: "8px 10px", border: "1.5px solid var(--border)", borderRadius: 6, fontSize: ".82rem", fontFamily: "'DM Sans', sans-serif", outline: "none", background: "#fff", resize: "vertical", color: "var(--text)" }} />
            <div style={{ fontSize: ".72rem", fontWeight: 600, color: "var(--gold)", marginBottom: 4, marginTop: ".5rem", textTransform: "uppercase" }}>Context / Instructions</div>
            <textarea value={vq.context} onChange={e => updateVoice(vi, "context", e.target.value)} rows={2} style={{ width: "100%", padding: "8px 10px", border: "1.5px solid var(--border)", borderRadius: 6, fontSize: ".82rem", fontFamily: "'DM Sans', sans-serif", outline: "none", background: "#fff", resize: "vertical", color: "var(--text)" }} />
          </div>
        ))}
      </div>

      {/* Written sections */}
      {data.sections.map((sec, si) => (
        <div key={si} style={{ background: "var(--white)", border: "1.5px solid var(--border)", borderRadius: 10, padding: "1rem 1.2rem", marginBottom: "1rem" }}>
          <h4 style={{ fontSize: ".88rem", fontWeight: 600, color: "var(--navy)", marginBottom: ".8rem" }}>{sec.title} <span style={{ fontSize: ".72rem", color: "var(--muted)", fontWeight: 400 }}>({sec.questions.length} questions)</span></h4>
          {sec.questions.map((q, qi) => (
            <div key={qi} style={{ background: "var(--cream)", borderRadius: 8, padding: ".9rem 1rem", marginBottom: ".7rem", border: "1px solid var(--border)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: ".5rem" }}>
                <span style={{ fontSize: ".72rem", fontWeight: 600, color: "var(--gold)", textTransform: "uppercase", letterSpacing: ".06em" }}>Question {qi+1}</span>
                <button onClick={() => removeQuestion(si, qi)} style={{ padding: "3px 10px", background: "rgba(192,57,43,.08)", color: "var(--danger)", border: "1px solid rgba(192,57,43,.25)", borderRadius: 5, fontSize: ".73rem", cursor: "pointer" }}>🗑 Remove</button>
              </div>
              {q.passage !== undefined && (
                <>
                  <div style={{ fontSize: ".72rem", fontWeight: 600, color: "var(--muted)", marginBottom: 4, textTransform: "uppercase" }}>Passage / Context</div>
                  <textarea value={q.passage} onChange={e => updateQuestion(si, qi, "passage", e.target.value)} rows={3} style={{ width: "100%", padding: "8px 10px", border: "1.5px solid var(--border)", borderRadius: 6, fontSize: ".82rem", fontFamily: "'DM Sans', sans-serif", outline: "none", background: "#fff", resize: "vertical", color: "var(--text)", marginBottom: ".5rem" }} />
                </>
              )}
              <div style={{ fontSize: ".72rem", fontWeight: 600, color: "var(--muted)", marginBottom: 4, textTransform: "uppercase" }}>Question</div>
              <textarea value={q.text} onChange={e => updateQuestion(si, qi, "text", e.target.value)} rows={2} style={{ width: "100%", padding: "8px 10px", border: "1.5px solid var(--border)", borderRadius: 6, fontSize: ".82rem", fontFamily: "'DM Sans', sans-serif", outline: "none", background: "#fff", resize: "vertical", color: "var(--text)", marginBottom: ".5rem" }} />
              <div style={{ fontSize: ".72rem", fontWeight: 600, color: "var(--muted)", marginBottom: 4, textTransform: "uppercase" }}>Options — select the correct answer (●)</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 7 }}>
                {q.options.map((opt, oi) => (
                  <div key={oi} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <input type="radio" name={`ans-${si}-${qi}`} checked={q.answer === oi} onChange={() => setAnswer(si, qi, oi)} style={{ accentColor: "var(--gold)", cursor: "pointer" }} />
                    <span style={{ fontSize: ".72rem", color: "var(--muted)", whiteSpace: "nowrap" }}>{String.fromCharCode(65+oi)}.</span>
                    <input type="text" value={opt} onChange={e => updateOption(si, qi, oi, e.target.value)} placeholder={`Option ${String.fromCharCode(65+oi)}`} style={{ flex: 1, padding: "6px 9px", border: "1.5px solid var(--border)", borderRadius: 6, fontSize: ".82rem", fontFamily: "'DM Sans', sans-serif", outline: "none", background: "#fff" }} />
                  </div>
                ))}
              </div>
            </div>
          ))}
          <button onClick={() => addQuestion(si)} style={{ padding: "7px 16px", background: "var(--navy)", color: "var(--gold-light)", border: "none", borderRadius: 6, fontSize: ".78rem", cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>+ Add Question</button>
        </div>
      ))}
    </div>
  );
}
