import { useState, useMemo } from 'react';
import { formatRupiah } from '../utils/helpers';

const CATEGORIES_INCOME = [
  'Infaq Jumat',
  'Infaq Harian',
  'Donasi Warga',
  'Zakat',
  'Sumbangan',
  'Lainnya',
];

const CATEGORIES_EXPENSE = [
  'Listrik',
  'Air',
  'Kebersihan',
  'Perlengkapan',
  'Renovasi',
  'Honorarium',
  'Kegiatan',
  'Lainnya',
];

// Parse bulk text lines into transaction objects
function parseBulkText(text) {
  const lines = text.split('\n').filter((l) => l.trim() !== '');
  const results = [];
  const errors = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    // Format: no|keterangan|jumlah|masuk/keluar  OR  no|keterangan|jumlah|masuk/keluar|tanggal
    const parts = line.split('|').map((p) => p.trim());

    if (parts.length < 4) {
      errors.push({ line: i + 1, text: line, msg: 'Format kurang (minimal: no|keterangan|jumlah|masuk/keluar)' });
      continue;
    }

    const no = parts[0];
    const desc = parts[1];
    const rawAmount = parts[2].replace(/\D/g, '');
    const typeRaw = parts[3].toLowerCase();
    const dateRaw = parts.length >= 5 ? parts[4] : '';

    // Validate amount
    const amount = parseInt(rawAmount, 10);
    if (isNaN(amount) || amount <= 0) {
      errors.push({ line: i + 1, text: line, msg: `Jumlah tidak valid: "${parts[2]}"` });
      continue;
    }

    // Validate type
    let type;
    if (typeRaw === 'masuk' || typeRaw === 'income' || typeRaw === 'pemasukan') {
      type = 'income';
    } else if (typeRaw === 'keluar' || typeRaw === 'expense' || typeRaw === 'pengeluaran') {
      type = 'expense';
    } else {
      errors.push({ line: i + 1, text: line, msg: `Tipe tidak dikenali: "${parts[3]}" (gunakan masuk/keluar)` });
      continue;
    }

    // Parse date (optional)
    let date = new Date().toISOString().split('T')[0]; // default today
    if (dateRaw) {
      // Try parsing common formats: YYYY-MM-DD, DD/MM/YYYY, DD-MM-YYYY
      const parsed = tryParseDate(dateRaw);
      if (parsed) {
        date = parsed;
      } else {
        errors.push({ line: i + 1, text: line, msg: `Format tanggal tidak valid: "${dateRaw}"` });
        continue;
      }
    }

    results.push({
      no,
      description: desc,
      amount,
      type,
      date,
      category: type === 'income' ? 'Lainnya' : 'Lainnya',
    });
  }

  return { results, errors };
}

function tryParseDate(str) {
  // YYYY-MM-DD
  if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(str)) {
    const d = new Date(str);
    if (!isNaN(d.getTime())) return str;
  }
  // DD/MM/YYYY or DD-MM-YYYY
  const match = str.match(/^(\d{1,2})[/\-](\d{1,2})[/\-](\d{4})$/);
  if (match) {
    const [, day, month, year] = match;
    const iso = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    const d = new Date(iso);
    if (!isNaN(d.getTime())) return iso;
  }
  return null;
}

export default function TransaksiPage({ onAddTransaction, onAddBulkTransactions }) {
  const [activeTab, setActiveTab] = useState('income');
  const [inputMode, setInputMode] = useState('single'); // 'single' | 'bulk'
  const [toast, setToast] = useState(null);

  // --- Single mode state ---
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  // --- Bulk mode state ---
  const [bulkText, setBulkText] = useState('');
  const [showPreview, setShowPreview] = useState(false);

  const categories = activeTab === 'income' ? CATEGORIES_INCOME : CATEGORIES_EXPENSE;

  // Parse bulk text for preview
  const parsed = useMemo(() => {
    if (!bulkText.trim()) return { results: [], errors: [] };
    return parseBulkText(bulkText);
  }, [bulkText]);

  const totalMasuk = parsed.results.filter((r) => r.type === 'income').reduce((s, r) => s + r.amount, 0);
  const totalKeluar = parsed.results.filter((r) => r.type === 'expense').reduce((s, r) => s + r.amount, 0);

  // ============ SINGLE MODE ============
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!amount || !description || !category) {
      showToast('Mohon lengkapi semua data', 'error');
      return;
    }
    const numAmount = parseInt(amount.replace(/\D/g, ''), 10);
    if (isNaN(numAmount) || numAmount <= 0) {
      showToast('Jumlah tidak valid', 'error');
      return;
    }
    onAddTransaction({
      id: Date.now(),
      type: activeTab,
      amount: numAmount,
      description,
      category,
      date,
    });
    setAmount('');
    setDescription('');
    setCategory('');
    setDate(new Date().toISOString().split('T')[0]);
    showToast(activeTab === 'income' ? 'Pemasukan berhasil dicatat!' : 'Pengeluaran berhasil dicatat!', 'success');
  };

  const handleAmountChange = (e) => {
    const raw = e.target.value.replace(/\D/g, '');
    if (raw === '') { setAmount(''); return; }
    setAmount(parseInt(raw, 10).toLocaleString('id-ID'));
  };

  // ============ BULK MODE ============
  const handleBulkSubmit = () => {
    if (parsed.results.length === 0) {
      showToast('Tidak ada data valid untuk disimpan', 'error');
      return;
    }
    if (parsed.errors.length > 0) {
      showToast(`${parsed.errors.length} baris error — perbaiki dulu atau lanjutkan?`, 'error');
    }

    const txList = parsed.results.map((r, i) => ({
      id: Date.now() + i,
      type: r.type,
      amount: r.amount,
      description: r.description,
      category: r.category,
      date: r.date,
    }));

    onAddBulkTransactions(txList);
    setBulkText('');
    setShowPreview(false);
    showToast(`✅ ${txList.length} transaksi berhasil disimpan!`, 'success');
  };

  const handleForceSubmit = () => {
    // Submit only valid rows even if there are errors
    if (parsed.results.length === 0) {
      showToast('Tidak ada data valid untuk disimpan', 'error');
      return;
    }

    const txList = parsed.results.map((r, i) => ({
      id: Date.now() + i,
      type: r.type,
      amount: r.amount,
      description: r.description,
      category: r.category,
      date: r.date,
    }));

    onAddBulkTransactions(txList);
    setBulkText('');
    setShowPreview(false);
    showToast(`✅ ${txList.length} transaksi berhasil disimpan!`, 'success');
  };

  // ============ SHARED ============
  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const sampleText = `1|sisa saldo bulan kemarin|1873000|masuk
2|uang masuk keliling bulan maret|2334000|masuk
3|uang kotak amal|900000|masuk
4|kipas|572000|keluar
5|beli sepull|110000|keluar
6|dari amat|1000000|masuk
7|listrik|103000|keluar
8|hamba Allah|300000|masuk`;

  const handleLoadSample = () => {
    setBulkText(sampleText);
    setShowPreview(true);
  };

  return (
    <div className="transaksi-page">
      <div className="page-title">Transaksi Baru</div>

      {/* Mode Toggle */}
      <div className="mode-toggle">
        <button
          className={`mode-btn ${inputMode === 'single' ? 'active' : ''}`}
          onClick={() => setInputMode('single')}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>edit_note</span>
          Input Satuan
        </button>
        <button
          className={`mode-btn ${inputMode === 'bulk' ? 'active' : ''}`}
          onClick={() => setInputMode('bulk')}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>list_alt</span>
          Input Masal
        </button>
      </div>

      {/* ========= SINGLE INPUT MODE ========= */}
      {inputMode === 'single' && (
        <>
          {/* Tab Bar */}
          <div className="tab-bar">
            <button
              className={`tab-item ${activeTab === 'income' ? 'active' : ''}`}
              onClick={() => { setActiveTab('income'); setCategory(''); }}
            >
              💰 Pemasukan
            </button>
            <button
              className={`tab-item ${activeTab === 'expense' ? 'active' : ''}`}
              onClick={() => { setActiveTab('expense'); setCategory(''); }}
            >
              💸 Pengeluaran
            </button>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Jumlah (Rp)</label>
              <input
                type="text"
                className="form-input"
                placeholder="Contoh: 500.000"
                value={amount ? `Rp ${amount}` : ''}
                onChange={(e) => {
                  const raw = e.target.value.replace(/[^\d]/g, '');
                  if (raw === '') { setAmount(''); return; }
                  setAmount(parseInt(raw, 10).toLocaleString('id-ID'));
                }}
                inputMode="numeric"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Keterangan</label>
              <input
                type="text"
                className="form-input"
                placeholder="Contoh: Infaq Jumat Minggu ke-1"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Kategori</label>
              <select
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">Pilih Kategori</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Tanggal</label>
              <input
                type="date"
                className="form-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            <button type="submit" className="btn-primary" style={{ marginTop: '8px' }}>
              {activeTab === 'income' ? '✅ Simpan Pemasukan' : '✅ Simpan Pengeluaran'}
            </button>
          </form>
        </>
      )}

      {/* ========= BULK INPUT MODE ========= */}
      {inputMode === 'bulk' && (
        <div className="bulk-input-section">
          {/* Instructions */}
          <div className="bulk-instruction-card">
            <div className="bulk-instruction-title">
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>info</span>
              Format Input
            </div>
            <div className="bulk-instruction-text">
              Ketik satu transaksi per baris, pisahkan dengan tanda <strong>|</strong>
            </div>
            <div className="bulk-format-example">
              <code>no | keterangan | jumlah | masuk/keluar</code>
            </div>
            <div className="bulk-instruction-text" style={{ fontSize: '11px', marginTop: '4px' }}>
              Opsional tambahkan tanggal: <code>no | keterangan | jumlah | masuk | 24/04/2026</code>
            </div>
            <button className="bulk-sample-btn" onClick={handleLoadSample}>
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>content_paste</span>
              Muat Contoh
            </button>
          </div>

          {/* Text Area */}
          <div className="form-group">
            <label className="form-label">
              Daftar Transaksi
              {bulkText.trim() && (
                <span className="bulk-line-count">
                  {bulkText.split('\n').filter(l => l.trim()).length} baris
                </span>
              )}
            </label>
            <textarea
              className="form-input bulk-textarea"
              placeholder={`1|sisa saldo bulan kemarin|1873000|masuk\n2|uang kotak amal|900000|masuk\n3|listrik|103000|keluar`}
              value={bulkText}
              onChange={(e) => {
                setBulkText(e.target.value);
                if (e.target.value.trim()) setShowPreview(true);
              }}
              rows={8}
              spellCheck={false}
            />
          </div>

          {/* Live Preview */}
          {showPreview && bulkText.trim() && (
            <div className="bulk-preview">
              <div className="bulk-preview-header">
                <span className="bulk-preview-title">
                  <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>preview</span>
                  Preview ({parsed.results.length} valid)
                </span>
                {parsed.errors.length > 0 && (
                  <span className="bulk-error-badge">
                    {parsed.errors.length} error
                  </span>
                )}
              </div>

              {/* Errors */}
              {parsed.errors.length > 0 && (
                <div className="bulk-errors">
                  {parsed.errors.map((err, i) => (
                    <div key={i} className="bulk-error-item">
                      <span className="material-symbols-outlined" style={{ fontSize: '14px', color: 'var(--error)' }}>warning</span>
                      <span>Baris {err.line}: {err.msg}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Preview Table */}
              {parsed.results.length > 0 && (
                <div className="bulk-preview-table-wrap">
                  <table className="bulk-preview-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Keterangan</th>
                        <th>Jumlah</th>
                        <th>Tipe</th>
                      </tr>
                    </thead>
                    <tbody>
                      {parsed.results.map((r, i) => (
                        <tr key={i}>
                          <td className="bulk-td-no">{r.no}</td>
                          <td className="bulk-td-desc">
                            {r.description}
                            {r.date !== new Date().toISOString().split('T')[0] && (
                              <span className="bulk-td-date">{new Date(r.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</span>
                            )}
                          </td>
                          <td className={`bulk-td-amount ${r.type}`}>
                            {formatRupiah(r.amount)}
                          </td>
                          <td>
                            <span className={`bulk-td-type ${r.type}`}>
                              {r.type === 'income' ? 'Masuk' : 'Keluar'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {/* Summary */}
                  <div className="bulk-preview-summary">
                    <div className="bulk-summary-row">
                      <span>Total Masuk</span>
                      <span className="bulk-summary-val income">+ {formatRupiah(totalMasuk)}</span>
                    </div>
                    <div className="bulk-summary-row">
                      <span>Total Keluar</span>
                      <span className="bulk-summary-val expense">- {formatRupiah(totalKeluar)}</span>
                    </div>
                    <div className="bulk-summary-row total">
                      <span>Selisih</span>
                      <span className={`bulk-summary-val ${totalMasuk - totalKeluar >= 0 ? 'income' : 'expense'}`}>
                        {formatRupiah(totalMasuk - totalKeluar)}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                className="btn-primary"
                onClick={handleForceSubmit}
                disabled={parsed.results.length === 0}
              >
                ✅ Simpan {parsed.results.length} Transaksi Sekaligus
              </button>
            </div>
          )}
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`toast ${toast.type === 'error' ? 'error' : ''}`}>
          <span className="material-symbols-outlined">
            {toast.type === 'error' ? 'error' : 'check_circle'}
          </span>
          {toast.message}
        </div>
      )}
    </div>
  );
}
