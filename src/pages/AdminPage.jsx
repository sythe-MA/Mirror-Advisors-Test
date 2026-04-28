import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { calcFinal, DEFAULT_PM, DEFAULT_DEV } from "../lib/examData";
import SubmissionsTab from "../components/admin/SubmissionsTab";
import CodesTab from "../components/admin/CodesTab";
import QuestionsTab from "../components/admin/QuestionsTab";
import CredentialsTab from "../components/admin/CredentialsTab";

export default function AdminPage({ admin, onLogout }) {
  const [activeTab, setActiveTab] = useState("submissions");
  const isMaster = admin.role === "master";

  const tabs = [
    { id: "submissions", label: "📋 Submissions" },
    { id: "codes", label: "🎫 Exam Codes" },
    { id: "questions", label: "📝 Exam Questions" },
    ...(isMaster ? [{ id: "credentials", label: "🔑 Credentials" }] : []),
  ];

  return (
    <div style={{ padding: "1.6rem 1.5rem", background: "var(--cream)", minHeight: "calc(100vh - 66px)" }}>
      <div style={{ maxWidth: 1300, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.3rem", flexWrap: "wrap", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.35rem", color: "var(--navy)" }}>Admin Dashboard</h2>
            <span className={`badge ${isMaster ? "badge-gold" : "badge-navy"}`}>{isMaster ? "⭐ Master Admin" : "Sub-Admin"}</span>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <span style={{ fontSize: ".8rem", color: "var(--muted)" }}>Logged in as: <strong>{admin.username}</strong></span>
            <button className="btn-ghost" onClick={onLogout} style={{ fontSize: ".75rem", padding: "5px 12px" }}>Logout</button>
          </div>
        </div>

        <div className="admin-nav-tabs">
          {tabs.map(t => (
            <button key={t.id} className={`a-tab${activeTab === t.id ? " active" : ""}`} onClick={() => setActiveTab(t.id)}>{t.label}</button>
          ))}
        </div>

        {activeTab === "submissions" && <SubmissionsTab admin={admin} />}
        {activeTab === "codes" && <CodesTab admin={admin} />}
        {activeTab === "questions" && <QuestionsTab admin={admin} />}
        {activeTab === "credentials" && isMaster && <CredentialsTab admin={admin} />}
      </div>
    </div>
  );
}
