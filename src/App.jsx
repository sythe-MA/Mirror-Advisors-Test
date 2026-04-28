import { useState, useEffect } from "react";
import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import Header from "./components/Header";
import LandingPage from "./pages/LandingPage";
import ExamPage from "./pages/ExamPage";
import ResultsPage from "./pages/ResultsPage";
import AdminPage from "./pages/AdminPage";
import ResumeModal from "./components/ResumeModal";

export default function App() {
  const [page, setPage] = useState("landing"); // landing | exam | results | admin
  const [examState, setExamState] = useState(null);
  const [resultsData, setResultsData] = useState(null);
  const [adminUser, setAdminUser] = useState(null);
  const [showResume, setShowResume] = useState(false);
  const seedAdmin = useMutation(api.auth.seedAdmin);

  useEffect(() => {
    seedAdmin();
  }, []);

  const goHome = (fromExam = false) => {
    if (fromExam && examState) {
      setShowResume(true);
      setPage("landing");
    } else {
      setPage("landing");
      setShowResume(false);
    }
  };

  const startExam = (state) => {
    setExamState(state);
    setShowResume(false);
    setPage("exam");
  };

  const finishExam = (data) => {
    setResultsData(data);
    setExamState(null);
    setPage("results");
  };

  const viewResults = (data) => {
    setResultsData(data);
    setPage("results");
  };

  const loginAdmin = (user) => {
    setAdminUser(user);
    setPage("admin");
  };

  const logoutAdmin = () => {
    setAdminUser(null);
    setPage("landing");
  };

  return (
    <div>
      <Header
        onLogoClick={() => goHome(page === "exam")}
        onAdminClick={() => setPage("login")}
        page={page}
      />

      {showResume && examState && (
        <ResumeModal
          savedState={examState}
          onResume={(state) => { setExamState(state); setShowResume(false); setPage("exam"); }}
          onCancel={() => { setShowResume(false); setExamState(null); }}
        />
      )}

      {page === "landing" && (
        <LandingPage
          onStartExam={startExam}
          onViewResults={viewResults}
          onAdminLogin={loginAdmin}
        />
      )}
      {page === "exam" && examState && (
        <ExamPage
          examState={examState}
          setExamState={setExamState}
          onFinish={finishExam}
          onLogoClick={() => goHome(true)}
        />
      )}
      {page === "results" && resultsData && (
        <ResultsPage
          data={resultsData}
          onHome={() => setPage("landing")}
        />
      )}
      {page === "admin" && adminUser && (
        <AdminPage admin={adminUser} onLogout={logoutAdmin} />
      )}
    </div>
  );
}
