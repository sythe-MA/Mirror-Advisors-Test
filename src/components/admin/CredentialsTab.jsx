import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";

export default function CredentialsTab({ admin }) {
  const [newUser, setNewUser] = useState("");
  const [newPass, setNewPass] = useState("");
  const [masterUser, setMasterUser] = useState("");
  const [masterPass, setMasterPass] = useState("");
  const [masterMsg, setMasterMsg] = useState({ text: "", type: "" });
  const [subMsg, setSubMsg] = useState({ text: "", type: "" });

  const subs = useQuery(api.auth.listSubAdmins) || [];
  const changePw = useMutation(api.auth.changePassword);
  const createSub = useMutation(api.auth.createSubAdmin);
  const deleteSub = useMutation(api.auth.deleteSubAdmin);

  const handleChangeMaster = async () => {
    if (!masterUser.trim() || !masterPass.trim()) { setMasterMsg({ text: "Both fields required.", type: "err" }); return; }
    try {
      await changePw({ currentUsername: admin.username, newUsername: masterUser.trim(), newPassword: masterPass.trim() });
      setMasterMsg({ text: "✓ Master credentials updated. Please log in again.", type: "ok" });
      setMasterUser(""); setMasterPass("");
    } catch (e) { setMasterMsg({ text: e.message, type: "err" }); }
  };

  const handleAddSub = async () => {
    if (!newUser.trim() || !newPass.trim()) { setSubMsg({ text: "Both fields required.", type: "err" }); return; }
    try {
      await createSub({ username: newUser.trim(), password: newPass.trim() });
      setSubMsg({ text: `✓ Sub-admin "${newUser.trim()}" added.`, type: "ok" });
      setNewUser(""); setNewPass("");
      setTimeout(() => setSubMsg({ text: "", type: "" }), 3000);
    } catch (e) { setSubMsg({ text: e.message, type: "err" }); }
  };

  const handleDeleteSub = async (username) => {
    if (!confirm(`Remove sub-admin "${username}"?`)) return;
    await deleteSub({ username });
  };

  return (
    <>
      <div className="cred-section">
        <h3>🔐 Master Admin Credentials</h3>
        <p style={{ fontSize: ".81rem", color: "var(--muted)", marginBottom: ".8rem" }}>Change the master admin username and password.</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 9 }}>
          <input value={masterUser} onChange={e => setMasterUser(e.target.value)} placeholder="New username" style={{ padding: "9px 11px", border: "1.5px solid var(--border)", borderRadius: 7, fontSize: ".82rem", fontFamily: "'DM Sans', sans-serif", outline: "none", background: "var(--cream)", color: "var(--text)" }} />
          <input type="password" value={masterPass} onChange={e => setMasterPass(e.target.value)} placeholder="New password" style={{ padding: "9px 11px", border: "1.5px solid var(--border)", borderRadius: 7, fontSize: ".82rem", fontFamily: "'DM Sans', sans-serif", outline: "none", background: "var(--cream)", color: "var(--text)" }} />
        </div>
        <button onClick={handleChangeMaster} style={{ marginTop: ".7rem", padding: "9px 18px", background: "var(--success)", color: "#fff", border: "none", borderRadius: 7, fontSize: ".82rem", cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>Save Changes</button>
        {masterMsg.text && <div className={masterMsg.type === "err" ? "err-msg" : "success-msg"} style={{ marginTop: ".5rem" }}>{masterMsg.text}</div>}
      </div>

      <div className="cred-section">
        <h3>👥 Sub-Admin Accounts</h3>
        <p style={{ fontSize: ".81rem", color: "var(--muted)", marginBottom: ".9rem" }}>Sub-admins can view submissions and grade voice recordings. They cannot delete exams or manage credentials.</p>

        {subs.length === 0 && <p style={{ fontSize: ".82rem", color: "var(--muted)", padding: ".5rem 0" }}>No sub-admin accounts yet.</p>}
        {subs.map(s => (
          <div key={s.username} style={{ display: "flex", alignItems: "center", gap: 10, padding: ".7rem 0", borderBottom: "1px solid var(--border)", flexWrap: "wrap" }}>
            <div style={{ fontWeight: 500, fontSize: ".85rem", flex: 1, minWidth: 120 }}>👤 {s.username}</div>
            <div style={{ fontSize: ".75rem", color: "var(--muted)" }}>Sub-Admin</div>
            <button className="icon-btn del-btn" onClick={() => handleDeleteSub(s.username)}>Remove</button>
          </div>
        ))}

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 9, marginTop: "1rem", alignItems: "end" }}>
          <input value={newUser} onChange={e => setNewUser(e.target.value)} placeholder="Username" style={{ padding: "9px 11px", border: "1.5px solid var(--border)", borderRadius: 7, fontSize: ".82rem", fontFamily: "'DM Sans', sans-serif", outline: "none", background: "var(--cream)", color: "var(--text)" }} />
          <input type="password" value={newPass} onChange={e => setNewPass(e.target.value)} placeholder="Password" style={{ padding: "9px 11px", border: "1.5px solid var(--border)", borderRadius: 7, fontSize: ".82rem", fontFamily: "'DM Sans', sans-serif", outline: "none", background: "var(--cream)", color: "var(--text)" }} />
          <button onClick={handleAddSub} style={{ padding: "9px 18px", background: "var(--navy)", color: "var(--gold-light)", border: "none", borderRadius: 7, fontSize: ".82rem", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", whiteSpace: "nowrap" }}>Add</button>
        </div>
        {subMsg.text && <div className={subMsg.type === "err" ? "err-msg" : "success-msg"} style={{ marginTop: ".5rem" }}>{subMsg.text}</div>}
      </div>
    </>
  );
}
