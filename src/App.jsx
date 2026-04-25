import { useState, useCallback } from 'react';
import './App.css';

// Components
import SplashScreen from './components/SplashScreen';
import LoginScreen from './components/LoginScreen';
import TopAppBar from './components/TopAppBar';
import BottomNav from './components/BottomNav';

// Pages
import DashboardPage from './pages/DashboardPage';
import TransaksiPage from './pages/TransaksiPage';
import LaporanPage from './pages/LaporanPage';

// Data
import SEED_TRANSACTIONS from './data/seedData';

// Screen states
const SCREEN_SPLASH = 'splash';
const SCREEN_LOGIN = 'login';
const SCREEN_APP = 'app';

// Load transactions from localStorage, fallback to seed data
function loadTransactions() {
  try {
    const saved = localStorage.getItem('kas-musholla-transactions');
    if (saved) {
      return JSON.parse(saved);
    }
  } catch {
    // ignore
  }
  return SEED_TRANSACTIONS;
}

function saveTransactions(transactions) {
  try {
    localStorage.setItem('kas-musholla-transactions', JSON.stringify(transactions));
  } catch {
    // ignore
  }
}

function App() {
  const [screen, setScreen] = useState(SCREEN_SPLASH);
  const [activePage, setActivePage] = useState('dashboard');
  const [transactions, setTransactions] = useState(loadTransactions);

  // Splash finished → go to login
  const handleSplashFinish = useCallback(() => {
    setScreen(SCREEN_LOGIN);
  }, []);

  // Login success → go to app
  const handleLogin = useCallback(() => {
    setScreen(SCREEN_APP);
  }, []);

  // Logout → back to login
  const handleLogout = useCallback(() => {
    setScreen(SCREEN_LOGIN);
    setActivePage('dashboard');
  }, []);

  // Add single transaction
  const handleAddTransaction = useCallback((tx) => {
    setTransactions((prev) => {
      const updated = [...prev, tx];
      saveTransactions(updated);
      return updated;
    });
  }, []);

  // Add multiple transactions at once (bulk)
  const handleAddBulkTransactions = useCallback((txArray) => {
    setTransactions((prev) => {
      const updated = [...prev, ...txArray];
      saveTransactions(updated);
      return updated;
    });
  }, []);

  // Delete single transaction
  const handleDeleteTransaction = useCallback((id) => {
    setTransactions((prev) => {
      const updated = prev.filter((tx) => tx.id !== id);
      saveTransactions(updated);
      return updated;
    });
  }, []);

  // Delete multiple transactions at once
  const handleDeleteBulkTransactions = useCallback((ids) => {
    setTransactions((prev) => {
      const idSet = new Set(ids);
      const updated = prev.filter((tx) => !idSet.has(tx.id));
      saveTransactions(updated);
      return updated;
    });
  }, []);

  // Navigate between pages
  const handleNavigate = useCallback((page) => {
    setActivePage(page);
  }, []);

  // --- Render ---

  // Splash Screen
  if (screen === SCREEN_SPLASH) {
    return <SplashScreen onFinish={handleSplashFinish} />;
  }

  // Login Screen
  if (screen === SCREEN_LOGIN) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  // Main App
  return (
    <>
      <TopAppBar onLogout={handleLogout} />

      <main>
        {activePage === 'dashboard' && (
          <DashboardPage
            transactions={transactions}
            onNavigate={handleNavigate}
          />
        )}
        {activePage === 'transaksi' && (
          <TransaksiPage
            onAddTransaction={handleAddTransaction}
            onAddBulkTransactions={handleAddBulkTransactions}
          />
        )}
        {activePage === 'laporan' && (
          <LaporanPage
            transactions={transactions}
            onDeleteTransaction={handleDeleteTransaction}
            onDeleteBulk={handleDeleteBulkTransactions}
          />
        )}
      </main>

      <BottomNav activePage={activePage} onNavigate={handleNavigate} />
    </>
  );
}

export default App;
