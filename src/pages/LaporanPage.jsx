import { useState, useMemo, useCallback } from 'react';
import { formatRupiah } from '../utils/helpers';
import { exportToExcel, exportAllToExcel } from '../utils/excelExport';

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export default function LaporanPage({ transactions, onDeleteTransaction, onDeleteBulk }) {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth());
  const [year, setYear] = useState(now.getFullYear());
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [editMode, setEditMode] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null); // null | 'single-ID' | 'bulk'
  const [toast, setToast] = useState(null);

  const filteredTx = useMemo(() => {
    return transactions.filter((tx) => {
      const d = new Date(tx.date);
      return d.getMonth() === month && d.getFullYear() === year;
    }).sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [transactions, month, year]);

  const totalIncome = filteredTx.filter((t) => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = filteredTx.filter((t) => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const saldo = totalIncome - totalExpense;

  // Navigation
  const handlePrevMonth = () => {
    if (month === 0) { setMonth(11); setYear(year - 1); }
    else { setMonth(month - 1); }
    exitEditMode();
  };
  const handleNextMonth = () => {
    if (month === 11) { setMonth(0); setYear(year + 1); }
    else { setMonth(month + 1); }
    exitEditMode();
  };

  // Export
  const handleExportMonth = () => {
    if (filteredTx.length === 0) return;
    exportToExcel(filteredTx, `${MONTH_NAMES[month]} ${year}`);
    setShowExportMenu(false);
  };
  const handleExportAll = () => {
    if (transactions.length === 0) return;
    exportAllToExcel(transactions);
    setShowExportMenu(false);
  };

  // ========== DELETE LOGIC ==========

  const exitEditMode = useCallback(() => {
    setEditMode(false);
    setSelectedIds(new Set());
    setConfirmDelete(null);
  }, []);

  const toggleEditMode = () => {
    if (editMode) {
      exitEditMode();
    } else {
      setEditMode(true);
      setSelectedIds(new Set());
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredTx.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredTx.map((tx) => tx.id)));
    }
  };

  const handleDeleteSingle = (id) => {
    setConfirmDelete({ type: 'single', id });
  };

  const handleDeleteSelected = () => {
    if (selectedIds.size === 0) return;
    setConfirmDelete({ type: 'bulk', ids: [...selectedIds] });
  };

  const confirmDeleteAction = () => {
    if (!confirmDelete) return;

    if (confirmDelete.type === 'single') {
      onDeleteTransaction(confirmDelete.id);
      showToast('1 transaksi dihapus');
    } else if (confirmDelete.type === 'bulk') {
      onDeleteBulk(confirmDelete.ids);
      showToast(`${confirmDelete.ids.length} transaksi dihapus`);
    }

    setConfirmDelete(null);
    setSelectedIds(new Set());
  };

  const cancelDelete = () => {
    setConfirmDelete(null);
  };

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 2500);
  };

  const isAllSelected = filteredTx.length > 0 && selectedIds.size === filteredTx.length;

  return (
    <div className="laporan-page">
      {/* Header Row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div className="page-title">Laporan</div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {/* Export Button */}
          <div className="export-wrapper">
            <button className="export-btn" onClick={() => setShowExportMenu(!showExportMenu)} aria-label="Export">
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>download</span>
              Export
            </button>
            {showExportMenu && (
              <>
                <div className="export-backdrop" onClick={() => setShowExportMenu(false)} />
                <div className="export-menu">
                  <button className="export-menu-item" onClick={handleExportMonth}>
                    <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>calendar_month</span>
                    <div>
                      <div className="export-menu-title">Export Bulan Ini</div>
                      <div className="export-menu-desc">{MONTH_NAMES[month]} {year} ({filteredTx.length} transaksi)</div>
                    </div>
                  </button>
                  <button className="export-menu-item" onClick={handleExportAll}>
                    <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>select_all</span>
                    <div>
                      <div className="export-menu-title">Export Semua Data</div>
                      <div className="export-menu-desc">Total {transactions.length} transaksi</div>
                    </div>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Month Selector */}
      <div className="month-selector">
        <button className="month-nav-btn" onClick={handlePrevMonth} aria-label="Bulan sebelumnya">
          <span className="material-symbols-outlined">chevron_left</span>
        </button>
        <div className="month-display">{MONTH_NAMES[month]} {year}</div>
        <button className="month-nav-btn" onClick={handleNextMonth} aria-label="Bulan selanjutnya">
          <span className="material-symbols-outlined">chevron_right</span>
        </button>
      </div>

      {/* Summary Card */}
      <div className="card">
        <div className="section-title" style={{ marginBottom: '12px' }}>Ringkasan</div>
        <div className="summary-row">
          <span className="summary-row-label">Total Pemasukan</span>
          <span className="summary-row-value income">+ {formatRupiah(totalIncome)}</span>
        </div>
        <div className="summary-row">
          <span className="summary-row-label">Total Pengeluaran</span>
          <span className="summary-row-value expense">- {formatRupiah(totalExpense)}</span>
        </div>
        <div className="summary-row">
          <span className="summary-row-label">Saldo Bulan Ini</span>
          <span className={`summary-row-value ${saldo >= 0 ? 'income' : 'expense'}`}>
            {formatRupiah(saldo)}
          </span>
        </div>
      </div>

      {/* Transaction List Header with Edit/Delete controls */}
      <div>
        <div className="delete-toolbar">
          <div className="section-title">
            Daftar Transaksi ({filteredTx.length})
          </div>
          {filteredTx.length > 0 && (
            <button className={`edit-mode-btn ${editMode ? 'active' : ''}`} onClick={toggleEditMode}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                {editMode ? 'close' : 'delete_sweep'}
              </span>
              {editMode ? 'Batal' : 'Hapus'}
            </button>
          )}
        </div>

        {/* Edit Mode: Select All + Delete Selected */}
        {editMode && filteredTx.length > 0 && (
          <div className="delete-actions-bar">
            <button className="select-all-btn" onClick={toggleSelectAll}>
              <span className={`checkbox-custom ${isAllSelected ? 'checked' : ''}`}>
                {isAllSelected && <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>check</span>}
              </span>
              Pilih Semua ({selectedIds.size}/{filteredTx.length})
            </button>
            {selectedIds.size > 0 && (
              <button className="delete-selected-btn" onClick={handleDeleteSelected}>
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>delete</span>
                Hapus ({selectedIds.size})
              </button>
            )}
          </div>
        )}

        {/* Transaction List */}
        {filteredTx.length === 0 ? (
          <div className="empty-state">
            <span className="material-symbols-outlined">event_busy</span>
            <div className="empty-state-text">
              Tidak ada transaksi di bulan {MONTH_NAMES[month]} {year}
            </div>
          </div>
        ) : (
          <div className="full-transaction-list">
            {filteredTx.map((tx) => (
              <div
                key={tx.id}
                className={`transaction-item ${editMode ? 'edit-mode' : ''} ${selectedIds.has(tx.id) ? 'selected' : ''}`}
                onClick={editMode ? () => toggleSelect(tx.id) : undefined}
              >
                {/* Checkbox (visible in edit mode) */}
                {editMode && (
                  <span className={`checkbox-custom ${selectedIds.has(tx.id) ? 'checked' : ''}`}>
                    {selectedIds.has(tx.id) && (
                      <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>check</span>
                    )}
                  </span>
                )}

                <div className={`transaction-icon ${tx.type}`}>
                  <span className="material-symbols-outlined">
                    {tx.type === 'income' ? 'arrow_downward' : 'arrow_upward'}
                  </span>
                </div>
                <div className="transaction-info">
                  <div className="transaction-name">{tx.description}</div>
                  <div className="transaction-date">
                    {tx.category} • {new Date(tx.date).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </div>
                </div>
                <div className={`transaction-amount ${tx.type}`}>
                  {tx.type === 'income' ? '+' : '-'} {formatRupiah(tx.amount)}
                </div>

                {/* Individual delete button (non-edit mode) */}
                {!editMode && (
                  <button
                    className="tx-delete-btn"
                    onClick={(e) => { e.stopPropagation(); handleDeleteSingle(tx.id); }}
                    aria-label="Hapus transaksi"
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>delete_outline</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ===== DELETE CONFIRMATION MODAL ===== */}
      {confirmDelete && (
        <>
          <div className="modal-backdrop" onClick={cancelDelete} />
          <div className="modal-confirm">
            <div className="modal-icon">
              <span className="material-symbols-outlined" style={{ fontSize: '32px', color: 'var(--error)' }}>warning</span>
            </div>
            <div className="modal-title">Konfirmasi Hapus</div>
            <div className="modal-text">
              {confirmDelete.type === 'single'
                ? 'Apakah Anda yakin ingin menghapus transaksi ini?'
                : `Apakah Anda yakin ingin menghapus ${confirmDelete.ids.length} transaksi yang dipilih?`}
            </div>
            <div className="modal-actions">
              <button className="modal-btn cancel" onClick={cancelDelete}>Batal</button>
              <button className="modal-btn delete" onClick={confirmDeleteAction}>
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>delete</span>
                Hapus
              </button>
            </div>
          </div>
        </>
      )}

      {/* Toast */}
      {toast && (
        <div className="toast">
          <span className="material-symbols-outlined">check_circle</span>
          {toast}
        </div>
      )}
    </div>
  );
}
