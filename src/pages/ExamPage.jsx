import { useState, useEffect, useRef, useCallback } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { DEFAULT_PM, DEFAULT_DEV, getLevel, getRisk } from "../lib/examData";

const STEPS = [
  { type: "voice", vi: 0 }, { type: "voice", vi: 1 },
  { type: "written", wi: 0 }, { type: "written", wi: 1 },
  { type: "written", wi: 2 }, { type: "written", wi: 3 },
];
const STEP_LABELS = ["🎙 Voice 1", "🎙 Voice 2", "Grammar", "Reading", "Vocab", "Error Det."];

export default function ExamPage({ examState, setExamState, onFinish, onLogoClick }) {
  const [S, setS] = useState({
    ...examState,
    answers: examState.answers || {},
    tabSwitches: examState.tabSwitches || 0,
    awaySecs: examState.awaySecs || 0,
  });
  const [timeLeft, setTimeLeft] = useState(examState.timeLeft || 900);
  const [showTabWarning, setShowTabWarning] = useState(false);
  const [awayStart, setAwayStart] = useState(null);
  const [currentStep, setCurrentStep] = useState(examState.step || 0);

  // Voice state
  const [isRecording, setIsRecording] = useState(false);
  const [recStep, setRecStep] = useState(null);
  const [recSecs, setRecSecs] = useState(0);
  const [voiceBlobs, setVoiceBlobs] = useState([null, null]);
  const [vDone, setVDone] = useState(examState.vDone || [false, false]);
  const [vB64, setVB64] = useState(examState.vB64 || ["", ""]);

  const mrRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const recTimerRef = useRef(null);
  const awayStartRef = useRef(null);
  const tabSwRef = useRef(S.tabSwitches);
  const awaySecsRef = useRef(S.awaySecs);

  const submitExam = useMutation(api.submissions.submit);
  const saveProgress = useMutation(api.inProgress.save);
  const clearProgress = useMutation(api.inProgress.clear);
  const genUploadUrl = useMutation(api.voices.generateUploadUrl);
  const saveVoiceIds = useMutation(api.voices.saveVoiceIds);

  const customQSet = useQuery(api.questionSets.get, { examType: S.examType });
  const examData = customQSet || (S.examType === "dev" ? DEFAULT_DEV : DEFAULT_PM);

  // Save progress periodically
  const doSave = useCallback(() => {
    saveProgress({
      examNo: S.examNo, name: S.name, examType: S.examType,
      step: currentStep, answers: JSON.stringify(S.answers),
      timeLeft, tabSwitches: tabSwRef.current, awaySecs: awaySecsRef.current,
      vDone,
    }).catch(() => {});
  }, [S, currentStep, timeLeft, vDone]);

  // Timer
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current); handleSubmit(); return 0; }
        if ((t - 1) % 15 === 0) doSave();
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  // Tab detection
  useEffect(() => {
    const handler = () => {
      if (document.hidden) {
        tabSwRef.current++;
        awayStartRef.current = Date.now();
        setShowTabWarning(true);
      }
    };
    document.addEventListener("visibilitychange", handler);
    return () => document.removeEventListener("visibilitychange", handler);
  }, []);

  const returnToExam = () => {
    if (awayStartRef.current) {
      awaySecsRef.current += Math.round((Date.now() - awayStartRef.current) / 1000);
      awayStartRef.current = null;
    }
    setShowTabWarning(false);
  };

  const fmtTime = (t) => `${Math.floor(t/60).toString().padStart(2,"0")}:${(t%60).toString().padStart(2,"0")}`;
  const awayStr = (s) => s >= 60 ? `${Math.floor(s/60)}m ${s%60}s` : `${s}s`;

  // Voice recording
  const startRec = async (vi) => {
    if (isRecording) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunksRef.current = [];
      const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : "audio/webm";
      mrRef.current = new MediaRecorder(stream, { mimeType: mime });
      mrRef.current.ondataavailable = e => { if (e.data?.size > 0) chunksRef.current.push(e.data); };
      mrRef.current.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mime });
        setVoiceBlobs(prev => { const n=[...prev]; n[vi]=blob; return n; });
        stream.getTracks().forEach(t => t.stop());
        setIsRecording(false); setRecStep(null);
        clearInterval(recTimerRef.current);
      };
      mrRef.current.start(250);
      setIsRecording(true); setRecStep(vi); setRecSecs(0);
      recTimerRef.current = setInterval(() => setRecSecs(s => s + 1), 1000);
    } catch {
      alert("Microphone access denied. Please allow microphone access in your browser and try again.");
    }
  };

  const stopRec = (vi) => {
    if (recSecs < 30) { alert("Please record for at least 30 seconds."); return; }
    mrRef.current?.stop();
  };

  const acceptRec = (vi) => {
    const blob = voiceBlobs[vi];
    if (!blob) return;
    const reader = new FileReader();
    reader.onloadend = async () => {
      const b64 = reader.result;
      const newB64 = [...vB64]; newB64[vi] = b64; setVB64(newB64);
      const newDone = [...vDone]; newDone[vi] = true; setVDone(newDone);
      // Upload to Convex storage
      try {
        const url = await genUploadUrl();
        const resp = await fetch(url, { method: "POST", headers: { "Content-Type": blob.type }, body: blob });
        const { storageId } = await resp.json();
        // We'll link it after submission
        const newB64_ = [...vB64]; newB64_[vi] = storageId; setVB64(newB64_);
      } catch (e) { console.warn("Voice upload failed, will use b64 fallback", e); }
      doSave();
      if (currentStep < STEPS.length - 1) setTimeout(() => setCurrentStep(s => s + 1), 500);
    };
    reader.readAsDataURL(blob);
  };

  const reRecord = (vi) => {
    const newBlobs = [...voiceBlobs]; newBlobs[vi] = null; setVoiceBlobs(newBlobs);
    const newDone = [...vDone]; newDone[vi] = false; setVDone(newDone);
    const newB64 = [...vB64]; newB64[vi] = ""; setVB64(newB64);
  };

  // Written answers
  const recordAnswer = (qid, oi) => {
    const newAnswers = { ...S.answers, [qid]: oi };
    setS(prev => ({ ...prev, answers: newAnswers }));
  };

  // Score calculation
  const calcScore = () => {
    const sc = {}; let tot = 0;
    examData.sections.forEach(sec => {
      let c = 0;
      sec.questions.forEach(q => { if (S.answers[q.id] === q.answer) { c++; tot++; } });
      sc[sec.id] = { c, t: sec.questions.length, pct: Math.round(c / sec.questions.length * 100) };
    });
    const allQ = examData.sections.reduce((a, s) => a + s.questions.length, 0);
    return { sc, tot, allQ, pct: Math.round(tot / allQ * 100) };
  };

  const handleSubmit = async () => {
    clearInterval(timerRef.current);
    if (isRecording) mrRef.current?.stop();
    const { sc, tot, allQ, pct } = calcScore();
    const level = getLevel(pct);
    const used = 900 - timeLeft;
    const timeStr = `${Math.floor(used/60)}m ${used%60}s`;
    const away = awaySecsRef.current;
    const risk = getRisk(tabSwRef.current, away);

    try {
      await submitExam({
        name: S.name, examNo: S.examNo, examType: S.examType,
        writtenPct: pct, level,
        grammar: sc.grammar?.pct || 0, reading: sc.reading?.pct || 0,
        vocabulary: sc.vocabulary?.pct || 0, errorDetection: sc.error?.pct || 0,
        correctAnswers: tot, totalQuestions: allQ, timeUsed: timeStr,
        tabSwitches: tabSwRef.current, awaySecs: away, risk,
        voice1Done: vDone[0], voice2Done: vDone[1],
        voice1StorageId: vB64[0] || undefined,
        voice2StorageId: vB64[1] || undefined,
      });
      await clearProgress({ examNo: S.examNo });
    } catch (e) { console.error(e); }

    onFinish({
      name: S.name, examNo: S.examNo, examType: S.examType,
      writtenPct: pct, level, sc, tot, allQ, timeStr,
      tabSwitches: tabSwRef.current, awaySecs: away, risk,
      v1Done: vDone[0], v2Done: vDone[1],
    });
  };

  // Progress
  const totalQ = examData.sections.reduce((a, s) => a + s.questions.length, 0);
  const answered = Object.keys(S.answers).length;
  const prog = Math.round((vDone.filter(Boolean).length + answered) / (2 + totalQ) * 100);

  const renderVoice = (vi) => {
    const vq = examData.voice[vi];
    const done = vDone[vi];
    const blob = voiceBlobs[vi];
    const isRec = isRecording && recStep === vi;
    return (
      <div className="card" style={{ padding: "1.8rem" }}>
        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.05rem", color: "var(--navy)", marginBottom: ".5rem", lineHeight: 1.5 }}>{vq.question}</div>
        <div style={{ fontSize: ".82rem", color: "var(--muted)", lineHeight: 1.6, marginBottom: "1.3rem", padding: "9px 13px", background: "var(--cream)", borderRadius: 8, borderLeft: "3px solid var(--gold)" }}>{vq.context}</div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 13 }}>
          {done ? (
            <>
              <div style={{ background: "rgba(42,122,90,.1)", border: "1px solid rgba(42,122,90,.3)", borderRadius: 8, padding: "10px 20px", color: "#1a5c30", fontSize: ".83rem", fontWeight: 500 }}>✓ Voice response recorded and accepted</div>
              <button className="btn-nav" onClick={() => reRecord(vi)}>🔄 Re-record</button>
            </>
          ) : blob && !isRec ? (
            <>
              <p style={{ fontSize: ".8rem", color: "var(--muted)" }}>Listen to your recording, then accept or re-record.</p>
              <audio controls src={URL.createObjectURL(blob)} style={{ width: "100%", maxWidth: 380 }} />
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
                <button onClick={() => acceptRec(vi)} style={{ padding: "9px 26px", background: "var(--success)", color: "#fff", border: "none", borderRadius: 8, fontSize: ".86rem", fontWeight: 500, cursor: "pointer" }}>✓ Accept Recording</button>
                <button className="btn-nav" onClick={() => reRecord(vi)}>🔄 Re-record</button>
              </div>
            </>
          ) : isRec ? (
            <>
              <div className="waveform">{[...Array(8)].map((_,i) => <span key={i}/>)}</div>
              <div style={{ fontSize: "1.05rem", fontFamily: "monospace", fontWeight: 600 }}>{Math.floor(recSecs/60)}:{(recSecs%60).toString().padStart(2,"0")}</div>
              <div style={{ position: "relative" }}>
                <div style={{ position: "absolute", inset: -8, borderRadius: "50%", border: "2px solid #e74c3c", animation: "pulse-r 1.2s infinite", opacity: 0 }} />
                <button className="rec-btn recording" onClick={() => stopRec(vi)}>⏹</button>
              </div>
              <div style={{ fontSize: ".81rem", color: "#e74c3c", fontWeight: 600 }}>● Recording in progress — click ⏹ to stop</div>
              <div style={{ fontSize: ".72rem", color: "var(--muted)" }}>Minimum 30 seconds required</div>
            </>
          ) : (
            <>
              <button className="rec-btn idle" onClick={() => startRec(vi)}>🎙</button>
              <div style={{ fontSize: ".81rem", color: "var(--muted)" }}>Click the microphone to begin recording</div>
              <div style={{ fontSize: ".72rem", color: "var(--muted)" }}>Minimum 30 seconds required</div>
              <div style={{ fontSize: ".73rem", color: "var(--warn)" }}>⚠ Voice response is required</div>
            </>
          )}
        </div>
      </div>
    );
  };

  const renderWritten = (wi) => {
    const sec = examData.sections[wi];
    const off = examData.sections.slice(0, wi).reduce((a, s) => a + s.questions.length, 0);
    return sec.questions.map((q, qi) => (
      <div key={q.id} className="card">
        <div style={{ fontSize: ".68rem", fontWeight: 600, color: "var(--gold)", letterSpacing: ".08em", textTransform: "uppercase", marginBottom: 5 }}>Question {off + qi + 1}</div>
        {q.passage && <div style={{ background: "var(--cream)", borderLeft: "3px solid var(--gold)", padding: "9px 13px", borderRadius: "0 6px 6px 0", fontSize: ".85rem", lineHeight: 1.6, color: "var(--muted)", marginBottom: ".85rem", fontStyle: "italic" }}>{q.passage}</div>}
        <div style={{ fontSize: ".92rem", lineHeight: 1.6, marginBottom: ".85rem" }}>{q.text}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
          {q.options.map((opt, oi) => (
            <label key={oi} style={{ display: "flex", alignItems: "flex-start", gap: 9, padding: "9px 13px", borderRadius: 8, border: `1.5px solid ${S.answers[q.id] === oi ? "var(--gold)" : "var(--border)"}`, cursor: "pointer", background: S.answers[q.id] === oi ? "rgba(201,168,76,.08)" : "transparent", fontSize: ".87rem", lineHeight: 1.4 }}>
              <input type="radio" name={q.id} checked={S.answers[q.id] === oi} onChange={() => recordAnswer(q.id, oi)} style={{ marginTop: 2, accentColor: "var(--gold)" }} />
              <span>{String.fromCharCode(65 + oi)}. {opt}</span>
            </label>
          ))}
        </div>
      </div>
    ));
  };

  const step = STEPS[currentStep];

  return (
    <div style={{ padding: "1.5rem" }}>
      {/* Tab warning overlay */}
      {showTabWarning && (
        <div className="tab-overlay">
          <div className="tw-box">
            <div style={{ fontSize: "2.4rem", marginBottom: 8 }}>⚠️</div>
            <h3>You Left the Exam!</h3>
            <p>Leaving this window is recorded and reported to the administrator.</p>
            <div className="tw-stats">
              <div className="tw-stat"><div className="v">{tabSwRef.current}</div><div className="l">Times Left</div></div>
              <div className="tw-stat"><div className="v">{awayStr(awaySecsRef.current)}</div><div className="l">Time Away</div></div>
            </div>
          </div>
          <button className="btn-return" onClick={returnToExam}>↩ Return to Exam</button>
        </div>
      )}

      <div style={{ maxWidth: 780, margin: "0 auto" }}>
        {/* Header bar */}
        <div style={{ background: "var(--navy)", color: "#fff", borderRadius: 12, padding: "1.1rem 1.7rem", marginBottom: "1.1rem", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "3px solid var(--gold)" }}>
          <div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.05rem" }}>{S.name}</div>
            <div style={{ fontSize: ".76rem", color: "rgba(255,255,255,.5)", marginTop: 2 }}>Exam No: {S.examNo} · {S.examType === "dev" ? "💻 Developer" : "📋 Project Manager"}</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ background: "rgba(230,126,34,.1)", border: "1px solid rgba(230,126,34,.3)", borderRadius: 8, padding: "5px 13px", textAlign: "center" }}>
              <div style={{ fontSize: "1rem", fontWeight: 700, color: "var(--warn)" }}>{tabSwRef.current}</div>
              <small style={{ fontSize: ".6rem", color: "rgba(255,255,255,.4)", display: "block", textTransform: "uppercase" }}>Tab Exits</small>
            </div>
            <div style={{ background: "rgba(201,168,76,.12)", border: "1px solid rgba(201,168,76,.3)", borderRadius: 8, padding: "5px 14px", textAlign: "center" }}>
              <div style={{ fontSize: "1.45rem", fontWeight: 600, color: "var(--gold-light)", fontFamily: "monospace", ...(timeLeft <= 120 ? { color: "#e74c3c" } : {}) }}>{fmtTime(timeLeft)}</div>
              <small style={{ fontSize: ".6rem", color: "rgba(255,255,255,.4)", display: "block", textTransform: "uppercase" }}>Remaining</small>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="prog-outer"><div className="prog-inner" style={{ width: prog + "%" }} /></div>

        {/* Step tabs */}
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: "1.1rem" }}>
          {STEPS.map((s, i) => {
            const isDone = s.type === "voice" ? vDone[s.vi] : examData.sections[s.wi]?.questions.every(q => S.answers[q.id] !== undefined);
            return (
              <button key={i} onClick={() => setCurrentStep(i)} style={{ padding: "5px 12px", borderRadius: 20, fontSize: ".75rem", cursor: "pointer", border: `1.5px solid ${currentStep === i ? "var(--navy)" : isDone ? "rgba(42,122,90,.4)" : "var(--border)"}`, background: currentStep === i ? "var(--navy)" : isDone ? "rgba(42,122,90,.06)" : "var(--white)", color: currentStep === i ? "var(--gold-light)" : isDone ? "#2a7a5a" : "var(--muted)", fontFamily: "'DM Sans', sans-serif" }}>
                {STEP_LABELS[i]}
              </button>
            );
          })}
        </div>

        {/* Section label */}
        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: ".92rem", fontWeight: 600, padding: "6px 13px", background: "var(--navy)", color: "var(--gold-light)", borderRadius: 6, display: "inline-block", marginBottom: ".9rem" }}>
          {step.type === "voice" ? `🎙 Voice Response ${step.vi + 1} of 2` : examData.sections[step.wi]?.title}
        </div>

        {/* Content */}
        {step.type === "voice" ? renderVoice(step.vi) : renderWritten(step.wi)}

        {/* Nav buttons */}
        <div style={{ display: "flex", gap: 10, justifyContent: "space-between", marginTop: "1.6rem", paddingTop: "1.1rem", borderTop: "1px solid var(--border)" }}>
          {currentStep > 0 ? <button className="btn-nav" onClick={() => setCurrentStep(s => s - 1)}>← Back</button> : <div />}
          <div style={{ flex: 1 }} />
          {currentStep < STEPS.length - 1 && <button className="btn-nav primary" onClick={() => setCurrentStep(s => s + 1)}>Next →</button>}
          {currentStep === STEPS.length - 1 && <button className="btn-nav primary" onClick={handleSubmit}>Submit Exam ✓</button>}
        </div>
      </div>
    </div>
  );
}
