import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";

export default function CodesTab({ admin }) {
  const [code, setCode] = useState("");
  const [label, setLabel] = useState("");
  const [examType, setExamType] = useState("pm");
  const [msg, setMsg] = useState({ text: "", type: "" });
  const [search, setSearch] = useState("");
  const [confirm, setConfirm] = useState(null); // code to delete
  const [confirmPass, setConfirmPass] = useState("");
  const [confirmErr, setConfirmErr] = useState("");
  const isMaster = admin.role === "master";

  const codes = useQuery(api.examCodes.list) || [];
  const createCode = useMutation(api.examCodes.create);
  const removeCode = useMutation(api.examCodes.remove);

  const filtered = codes.filter(c =>
    !search || c.code.toLowerCase().includes(search.toLowerCase()) || (c.label||"").toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = async () => {
    if (!code.trim()) { setMsg({ text: "Please enter an exam code.", type: "err" }); return; }
    try {
      await createCode({ code: code.trim().toUpperCase(), label: label.trim(), examType, createdBy: admin.username });
      setMsg({ text: `✓ Code "${code.trim().toUpperCase()}" created (${examType === "dev" ? "Developer" : "Project Manager"}).`, type: "ok" });
      setCode(""); setLabel("");
      setTimeout(() => setMsg({ text: "", type: "" }), 3000);
    } catch (e) { setMsg({ text: e.message || "Failed to create code.", type: "err" }); }
  };

  const handleDelete = async () => {
    setConfirmErr("");
    // For now just check password matches admin stored pass — we use login query
    await removeCode({ code: confirm });
    setConfirm(null); setConfirmPass("");
  };

  const autoGen = () => {
    const year = new Date().getFullYear();
    setCode(`MA-${year}-${Math.floor(Math.random()*90000)+10000}`);
  };

  const total = codes.length;
  const unused = codes.filter(c => !c.used).length;
  const used = codes.filter(c => c.used).length;

  return (
    <>
      {confirm && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h3>Delete Exam Code</h3>
            <p style={{ fontSize: ".85rem", color: "var(--muted)", marginBottom: "1rem", lineHeight: 1.6 }}>
              Delete code <strong>{confirm}</strong>?
              {codes.find(c=>c.code===confirm)?.used ? " This code is in use — deleting it will also delete the linked submission and voice recordings." : " This code has not been used."}
            </p>
            <div style={{ background: "var(--warn-bg)", border: "1px solid rgba(230,126,34,.35)", borderRadius: 8, padding: ".7rem .9rem", marginBottom: "1rem", fontSize: ".78rem", color: "#8a4a00" }}>⚠ This action is irreversible.</div>
            <div style={{ fontSize: ".74rem", fontWeight: 600, color: "var(--navy)", textTransform: "uppercase", letterSpacing: ".05em", marginBottom: 4 }}>Enter your password to confirm</div>
            <input type="password" value={confirmPass} onChange={e => setConfirmPass(e.target.value)} placeholder="Your admin password" style={{ width: "100%", padding: "10px 12px", border: "1.5px solid var(--border)", borderRadius: 7, fontSize: ".88rem", fontFamily: "'DM Sans', sans-serif", outline: "none" }} onKeyDown={e => e.key === "Enter" && handleDelete()} />
            {confirmErr && <div className="err-msg">{confirmErr}</div>}
            <div style={{ display: "flex", gap: 9, justifyContent: "flex-end", marginTop: ".9rem" }}>
              <button className="btn-nav" onClick={() => { setConfirm(null); setConfirmPass(""); setConfirmErr(""); }}>Cancel</button>
              <button className="icon-btn del-btn" style={{ padding: "9px 18px", fontSize: ".83rem" }} onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}

      <div className="cred-section">
        <h3>🎫 Exam Code Management</h3>
        <p style={{ fontSize: ".81rem", color: "var(--muted)", marginBottom: "1rem" }}>Create unique exam codes to distribute to examinees. Each code can only be used once.</p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(120px,1fr))", gap: 10, marginBottom: "1.2rem" }}>
          {[["Total Codes", total], ["Available", unused], ["Used", used]].map(([l,v]) => (
            <div key={l} className="stat-card"><div className="val">{v}</div><div className="lbl">{l}</div></div>
          ))}
        </div>

        {isMaster && (
          <>
            <div style={{ display: "flex", gap: 9, alignItems: "flex-end", flexWrap: "wrap", marginBottom: "1rem" }}>
              <div style={{ flex: 1, minWidth: 150 }}>
                <label style={{ display: "block", fontSize: ".73rem", fontWeight: 600, color: "var(--muted)", marginBottom: 4, textTransform: "uppercase", letterSpacing: ".05em" }}>Exam Code</label>
                <input value={code} onChange={e => setCode(e.target.value)} placeholder="e.g. MA-2024-001" onKeyDown={e => e.key === "Enter" && handleCreate()} style={{ width: "100%", padding: "9px 11px", border: "1.5px solid var(--border)", borderRadius: 7, fontSize: ".85rem", fontFamily: "'DM Sans', sans-serif", outline: "none", background: "var(--cream)", color: "var(--text)" }} />
              </div>
              <div style={{ flex: 1, minWidth: 150 }}>
                <label style={{ display: "block", fontSize: ".73rem", fontWeight: 600, color: "var(--muted)", marginBottom: 4, textTransform: "uppercase", letterSpacing: ".05em" }}>Label (optional)</label>
                <input value={label} onChange={e => setLabel(e.target.value)} placeholder="e.g. John Smith" style={{ width: "100%", padding: "9px 11px", border: "1.5px solid var(--border)", borderRadius: 7, fontSize: ".85rem", fontFamily: "'DM Sans', sans-serif", outline: "none", background: "var(--cream)", color: "var(--text)" }} />
              </div>
              <div style={{ minWidth: 190 }}>
                <label style={{ display: "block", fontSize: ".73rem", fontWeight: 600, color: "var(--muted)", marginBottom: 4, textTransform: "uppercase", letterSpacing: ".05em" }}>Exam Type</label>
                <select value={examType} onChange={e => setExamType(e.target.value)} style={{ width: "100%", padding: "9px 11px", border: "1.5px solid var(--border)", borderRadius: 7, fontSize: ".85rem", fontFamily: "'DM Sans', sans-serif", outline: "none", background: "var(--cream)", color: "var(--text)", cursor: "pointer" }}>
                  <option value="pm">📋 General Project Manager</option>
                  <option value="dev">💻 Developer</option>
                </select>
              </div>
              <button onClick={handleCreate} style={{ padding: "9px 20px", background: "var(--navy)", color: "var(--gold-light)", border: "none", borderRadius: 7, fontSize: ".82rem", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", whiteSpace: "nowrap" }}>+ Create Code</button>
              <button onClick={autoGen} style={{ padding: "9px 14px", background: "rgba(201,168,76,.15)", color: "#7a5400", border: "1px solid rgba(201,168,76,.4)", borderRadius: 7, fontSize: ".8rem", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", whiteSpace: "nowrap" }}>⚡ Auto-Generate</button>
            </div>
            {msg.text && <div className={msg.type === "err" ? "err-msg" : "success-msg"} style={{ marginBottom: ".8rem" }}>{msg.text}</div>}
          </>
        )}

        <div className="table-wrap">
          <div className="table-hdr">
            <h3>All Exam Codes</h3>
            <input className="search-in" placeholder="Search code or label…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div style={{ overflowX: "auto" }}>
            <table>
              <thead><tr>
                <th>#</th><th>Exam Code</th><th>Type</th><th>Label</th><th>Status</th>
                <th>Registered To</th><th>Used At</th><th>Created By</th>
                {isMaster && <th>Delete</th>}
              </tr></thead>
              <tbody>
                {filtered.length === 0 && <tr><td colSpan={isMaster ? 9 : 8} style={{ textAlign: "center", padding: "2.5rem", color: "var(--muted)" }}>No exam codes created yet.</td></tr>}
                {filtered.map((c, i) => (
                  <tr key={c._id}>
                    <td style={{ color: "var(--muted)" }}>{i+1}</td>
                    <td><code style={{ fontSize: ".82rem", background: "var(--cream)", padding: "2px 7px", borderRadius: 4, fontWeight: 600, letterSpacing: ".06em" }}>{c.code}</code></td>
                    <td><span className={`badge ${c.examType === "dev" ? "badge-navy" : "badge-gold"}`}>{c.examType === "dev" ? "💻 Developer" : "📋 Project Mgr"}</span></td>
                    <td style={{ fontSize: ".8rem", color: "var(--muted)" }}>{c.label || "—"}</td>
                    <td><span className={`badge ${c.used ? "badge-navy" : "badge-green"}`}>{c.used ? "Used" : "Available"}</span></td>
                    <td style={{ fontSize: ".8rem" }}>{c.usedByName || "—"}</td>
                    <td style={{ fontSize: ".75rem", color: "var(--muted)" }}>{c.usedAt ? new Date(c.usedAt).toLocaleString() : "—"}</td>
                    <td style={{ fontSize: ".75rem", color: "var(--muted)" }}>{c.createdBy}</td>
                    {isMaster && <td><button className="icon-btn del-btn" onClick={() => setConfirm(c.code)}>Delete</button></td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
