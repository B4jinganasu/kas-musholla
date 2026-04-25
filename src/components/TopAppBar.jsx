export default function TopAppBar({ onLogout }) {
  return (
    <header className="top-app-bar">
      <div className="top-app-bar-brand">
        <span className="material-symbols-outlined filled">mosque</span>
        <span className="top-app-bar-title">Kas Musholla</span>
      </div>
      <button
        className="top-app-bar-action"
        onClick={onLogout}
        aria-label="Logout"
      >
        <span className="material-symbols-outlined">logout</span>
      </button>
    </header>
  );
}
