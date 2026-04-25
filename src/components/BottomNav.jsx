const navItems = [
  { id: 'dashboard', icon: 'dashboard', label: 'Beranda' },
  { id: 'transaksi', icon: 'add_circle', label: 'Transaksi' },
  { id: 'laporan', icon: 'assessment', label: 'Laporan' },
];

export default function BottomNav({ activePage, onNavigate }) {
  return (
    <nav className="bottom-nav">
      {navItems.map((item) => (
        <button
          key={item.id}
          className={`nav-item ${activePage === item.id ? 'active' : ''}`}
          onClick={() => onNavigate(item.id)}
          aria-label={item.label}
        >
          <span className={`material-symbols-outlined ${activePage === item.id ? 'filled' : ''}`}>
            {item.icon}
          </span>
          <span className="nav-item-label">{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
