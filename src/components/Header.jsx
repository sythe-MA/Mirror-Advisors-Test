export default function Header({ onLogoClick, onAdminClick, page }) {
  return (
    <header className="header">
      <div className="logo" onClick={onLogoClick} title="Return to Home">
        <img src="/logo.png" alt="Mirror Advisors" />
        <div className="logo-text">
          <h1>Language Proficiency Assessment</h1>
          <p>Mirror Advisors Test</p>
        </div>
      </div>
      {page !== "admin" && (
        <button className="btn-ghost" onClick={onAdminClick}>Admin Panel</button>
      )}
    </header>
  );
}
