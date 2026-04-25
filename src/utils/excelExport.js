/**
 * Pure JS Excel Export - generates CSV that opens in Excel
 * Uses UTF-8 BOM for proper Indonesian character display
 */

/**
 * Convert transactions to Excel and trigger download
 * @param {Array} transactions - Array of transaction objects
 * @param {string} monthName - e.g. "April 2026"
 */
export function exportToExcel(transactions, monthName) {
  const income = transactions.filter(t => t.type === 'income');
  const expense = transactions.filter(t => t.type === 'expense');
  const totalIncome = income.reduce((s, t) => s + t.amount, 0);
  const totalExpense = expense.reduce((s, t) => s + t.amount, 0);
  const saldo = totalIncome - totalExpense;

  const rows = [];

  rows.push(['Laporan Kas Musholla']);
  rows.push([`Periode: ${monthName}`]);
  rows.push([`Dicetak: ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`]);
  rows.push([]);

  rows.push(['RINGKASAN']);
  rows.push(['Total Pemasukan', '', '', formatNumber(totalIncome)]);
  rows.push(['Total Pengeluaran', '', '', formatNumber(totalExpense)]);
  rows.push(['Saldo', '', '', formatNumber(saldo)]);
  rows.push([]);

  rows.push(['No', 'Tanggal', 'Keterangan', 'Kategori', 'Tipe', 'Jumlah (Rp)']);

  const sorted = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date));
  sorted.forEach((tx, i) => {
    rows.push([
      i + 1,
      new Date(tx.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
      tx.description,
      tx.category || '-',
      tx.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
      tx.type === 'income' ? formatNumber(tx.amount) : `-${formatNumber(tx.amount)}`,
    ]);
  });

  const csvContent = generateCSV(rows);
  downloadFile(csvContent, `Laporan_Kas_Musholla_${monthName.replace(/\s/g, '_')}.csv`, 'text/csv;charset=utf-8;');
}

/**
 * Export ALL transactions to Excel
 */
export function exportAllToExcel(transactions) {
  const rows = [];

  rows.push(['Laporan Kas Musholla - Semua Transaksi']);
  rows.push([`Dicetak: ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`]);
  rows.push([]);

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  rows.push(['RINGKASAN KESELURUHAN']);
  rows.push(['Total Pemasukan', '', '', formatNumber(totalIncome)]);
  rows.push(['Total Pengeluaran', '', '', formatNumber(totalExpense)]);
  rows.push(['Saldo', '', '', formatNumber(totalIncome - totalExpense)]);
  rows.push([]);

  rows.push(['No', 'Tanggal', 'Keterangan', 'Kategori', 'Tipe', 'Jumlah (Rp)']);

  const sorted = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date));
  sorted.forEach((tx, i) => {
    rows.push([
      i + 1,
      new Date(tx.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
      tx.description,
      tx.category || '-',
      tx.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
      tx.type === 'income' ? formatNumber(tx.amount) : `-${formatNumber(tx.amount)}`,
    ]);
  });

  const csvContent = generateCSV(rows);
  downloadFile(csvContent, `Laporan_Kas_Musholla_Semua.csv`, 'text/csv;charset=utf-8;');
}

function formatNumber(num) {
  return num.toLocaleString('id-ID');
}

function generateCSV(rows) {
  return '\uFEFF' + rows.map(row =>
    row.map(cell => {
      const str = String(cell ?? '');
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    }).join(',')
  ).join('\r\n');
}

function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
