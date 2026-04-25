import { useMemo } from 'react';
import { formatRupiah } from '../utils/helpers';

const MONTH_NAMES_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'];
const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export default function DashboardPage({ transactions, onNavigate }) {
  // ========== SALDO SAAT INI ==========
  // Find the latest month that has transactions
  const { saldoSaatIni, latestMonthLabel, latestMonthIncome, latestMonthExpense } = useMemo(() => {
    if (transactions.length === 0) {
      return { saldoSaatIni: 0, latestMonthLabel: '-', latestMonthIncome: 0, latestMonthExpense: 0 };
    }

    // Group transactions by "YYYY-MM" and find the latest month
    const monthMap = {};
    transactions.forEach((tx) => {
      const d = new Date(tx.date);
      const key = `${d.getFullYear()}-${String(d.getMonth()).padStart(2, '0')}`;
      if (!monthMap[key]) {
        monthMap[key] = { income: 0, expense: 0, year: d.getFullYear(), month: d.getMonth() };
      }
      if (tx.type === 'income') {
        monthMap[key].income += tx.amount;
      } else {
        monthMap[key].expense += tx.amount;
      }
    });

    // Find the latest month key
    const sortedKeys = Object.keys(monthMap).sort();
    const latestKey = sortedKeys[sortedKeys.length - 1];
    const latest = monthMap[latestKey];

    const saldo = latest.income - latest.expense;
    const label = `${MONTH_NAMES[latest.month]} ${latest.year}`;

    return {
      saldoSaatIni: saldo,
      latestMonthLabel: label,
      latestMonthIncome: latest.income,
      latestMonthExpense: latest.expense,
    };
  }, [transactions]);

  // ========== CURRENT MONTH TOTALS (for mini cards) ==========
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const currentMonthTx = useMemo(() => {
    return transactions.filter((tx) => {
      const d = new Date(tx.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });
  }, [transactions, currentMonth, currentYear]);

  const incomeThisMonth = currentMonthTx.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expenseThisMonth = currentMonthTx.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  // ========== YEARLY STATISTICS (12 months) ==========
  const yearlyStats = useMemo(() => {
    const stats = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(currentYear, currentMonth - i, 1);
      const m = d.getMonth();
      const y = d.getFullYear();

      const monthTx = transactions.filter((tx) => {
        const td = new Date(tx.date);
        return td.getMonth() === m && td.getFullYear() === y;
      });

      const inc = monthTx.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
      const exp = monthTx.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

      stats.push({
        month: m,
        year: y,
        label: MONTH_NAMES_SHORT[m],
        fullLabel: `${MONTH_NAMES_SHORT[m]} ${y}`,
        income: inc,
        expense: exp,
        saldo: inc - exp,
      });
    }
    return stats;
  }, [transactions, currentMonth, currentYear]);

  const maxYearlyValue = Math.max(
    ...yearlyStats.map(s => Math.max(s.income, s.expense)),
    1 // prevent division by zero
  );

  const totalYearIncome = yearlyStats.reduce((s, st) => s + st.income, 0);
  const totalYearExpense = yearlyStats.reduce((s, st) => s + st.expense, 0);

  // ========== RECENT TRANSACTIONS ==========
  const recentTx = useMemo(() => {
    return [...transactions]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);
  }, [transactions]);

  return (
    <div className="dashboard">
      {/* Greeting */}
      <div className="greeting">
        <div className="greeting-text">Assalamu'alaikum, Pengurus</div>
        <div className="greeting-title">Ringkasan Kas</div>
      </div>

      {/* ===== SALDO SAAT INI Card ===== */}
      <div className="balance-card">
        <div className="balance-card-glow" />
        <div className="saldo-badge">
          <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>calendar_month</span>
          {latestMonthLabel}
        </div>
        <div className="balance-label">Saldo Saat Ini</div>
        <div className="balance-amount">{formatRupiah(saldoSaatIni)}</div>
        <div className="saldo-detail-row">
          <div className="saldo-detail income">
            <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>arrow_downward</span>
            <span>Masuk: {formatRupiah(latestMonthIncome)}</span>
          </div>
          <div className="saldo-detail expense">
            <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>arrow_upward</span>
            <span>Keluar: {formatRupiah(latestMonthExpense)}</span>
          </div>
        </div>
        <div className="saldo-note">
          * Saldo berdasarkan bulan terakhir yang memiliki transaksi
        </div>
      </div>

      {/* Mini Cards - Current Month */}
      <div className="mini-cards">
        <div className="mini-card">
          <div className="mini-card-header">
            <div className="mini-card-icon income">
              <span className="material-symbols-outlined">arrow_downward</span>
            </div>
            <span className="mini-card-type">Masuk</span>
          </div>
          <div>
            <div className="mini-card-amount income">{formatRupiah(incomeThisMonth)}</div>
            <div className="mini-card-desc">Pemasukan {MONTH_NAMES_SHORT[currentMonth]} {currentYear}</div>
          </div>
        </div>
        <div className="mini-card">
          <div className="mini-card-header">
            <div className="mini-card-icon expense">
              <span className="material-symbols-outlined">arrow_upward</span>
            </div>
            <span className="mini-card-type">Keluar</span>
          </div>
          <div>
            <div className="mini-card-amount expense">{formatRupiah(expenseThisMonth)}</div>
            <div className="mini-card-desc">Pengeluaran {MONTH_NAMES_SHORT[currentMonth]} {currentYear}</div>
          </div>
        </div>
      </div>

      {/* ===== STATISTIK TAHUNAN ===== */}
      <div className="chart-section">
        <div className="chart-card">
          <div className="chart-card-title">
            📊 Statistik 12 Bulan Terakhir
          </div>

          {/* Yearly Summary */}
          <div className="yearly-summary">
            <div className="yearly-summary-item">
              <span className="yearly-summary-label">Total Masuk</span>
              <span className="yearly-summary-val income">+ {formatRupiah(totalYearIncome)}</span>
            </div>
            <div className="yearly-summary-item">
              <span className="yearly-summary-label">Total Keluar</span>
              <span className="yearly-summary-val expense">- {formatRupiah(totalYearExpense)}</span>
            </div>
            <div className="yearly-summary-item total">
              <span className="yearly-summary-label">Selisih Setahun</span>
              <span className={`yearly-summary-val ${totalYearIncome - totalYearExpense >= 0 ? 'income' : 'expense'}`}>
                {formatRupiah(totalYearIncome - totalYearExpense)}
              </span>
            </div>
          </div>

          {/* Monthly Bar Chart */}
          <div className="yearly-chart">
            {yearlyStats.map((s, i) => (
              <div key={i} className="yearly-bar-col">
                <div className="yearly-bars">
                  {/* Income bar */}
                  <div
                    className="yearly-bar income"
                    style={{ height: s.income > 0 ? `${Math.max((s.income / maxYearlyValue) * 100, 3)}%` : '0' }}
                    title={`Masuk: ${formatRupiah(s.income)}`}
                  >
                    <div className="bar-tooltip">{formatRupiah(s.income)}</div>
                  </div>
                  {/* Expense bar */}
                  <div
                    className="yearly-bar expense"
                    style={{ height: s.expense > 0 ? `${Math.max((s.expense / maxYearlyValue) * 100, 3)}%` : '0' }}
                    title={`Keluar: ${formatRupiah(s.expense)}`}
                  >
                    <div className="bar-tooltip">{formatRupiah(s.expense)}</div>
                  </div>
                </div>
                <span className="yearly-bar-label">{s.label}</span>
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="chart-legend">
            <div className="chart-legend-item">
              <span className="chart-legend-dot income" />
              Pemasukan
            </div>
            <div className="chart-legend-item">
              <span className="chart-legend-dot expense" />
              Pengeluaran
            </div>
          </div>
        </div>

        {/* Monthly Detail Table */}
        <div className="chart-card">
          <div className="chart-card-title">📋 Detail Per Bulan</div>
          <div className="monthly-table-wrap">
            <table className="monthly-table">
              <thead>
                <tr>
                  <th>Bulan</th>
                  <th style={{ textAlign: 'right' }}>Masuk</th>
                  <th style={{ textAlign: 'right' }}>Keluar</th>
                  <th style={{ textAlign: 'right' }}>Saldo</th>
                </tr>
              </thead>
              <tbody>
                {yearlyStats.map((s, i) => (
                  <tr key={i} className={s.income === 0 && s.expense === 0 ? 'row-empty' : ''}>
                    <td>{s.fullLabel}</td>
                    <td className="td-income">{s.income > 0 ? formatRupiah(s.income) : '-'}</td>
                    <td className="td-expense">{s.expense > 0 ? formatRupiah(s.expense) : '-'}</td>
                    <td className={`td-saldo ${s.saldo >= 0 ? 'income' : 'expense'}`}>
                      {s.income === 0 && s.expense === 0 ? '-' : formatRupiah(s.saldo)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="recent-transactions">
        <div className="section-header">
          <div className="section-title">Transaksi Terakhir</div>
          <button className="section-action" onClick={() => onNavigate('laporan')}>
            Lihat Semua
            <span className="material-symbols-outlined">chevron_right</span>
          </button>
        </div>

        {recentTx.length === 0 ? (
          <div className="empty-state">
            <span className="material-symbols-outlined">receipt_long</span>
            <div className="empty-state-text">Belum ada transaksi</div>
          </div>
        ) : (
          <div className="transaction-list">
            {recentTx.map((tx) => (
              <div key={tx.id} className="transaction-item">
                <div className={`transaction-icon ${tx.type}`}>
                  <span className="material-symbols-outlined">
                    {tx.type === 'income' ? 'arrow_downward' : 'arrow_upward'}
                  </span>
                </div>
                <div className="transaction-info">
                  <div className="transaction-name">{tx.description}</div>
                  <div className="transaction-date">
                    {new Date(tx.date).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </div>
                </div>
                <div className={`transaction-amount ${tx.type}`}>
                  {tx.type === 'income' ? '+' : '-'} {formatRupiah(tx.amount)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
