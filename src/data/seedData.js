/**
 * Sample seed data for initial demonstration
 */
const now = new Date();
const y = now.getFullYear();
const m = now.getMonth();

const SEED_TRANSACTIONS = [
  {
    id: 1,
    type: 'income',
    amount: 2500000,
    description: 'Infaq Jumat Minggu ke-1',
    category: 'Infaq Jumat',
    date: new Date(y, m, 4).toISOString().split('T')[0],
  },
  {
    id: 2,
    type: 'income',
    amount: 1000000,
    description: 'Donasi Renovasi Bapak Ahmad',
    category: 'Donasi Warga',
    date: new Date(y, m, 6).toISOString().split('T')[0],
  },
  {
    id: 3,
    type: 'expense',
    amount: 350000,
    description: 'Bayar Listrik Bulan Ini',
    category: 'Listrik',
    date: new Date(y, m, 8).toISOString().split('T')[0],
  },
  {
    id: 4,
    type: 'income',
    amount: 2000000,
    description: 'Infaq Jumat Minggu ke-2',
    category: 'Infaq Jumat',
    date: new Date(y, m, 11).toISOString().split('T')[0],
  },
  {
    id: 5,
    type: 'expense',
    amount: 500000,
    description: 'Beli Sajadah dan Mukena',
    category: 'Perlengkapan',
    date: new Date(y, m, 12).toISOString().split('T')[0],
  },
  {
    id: 6,
    type: 'expense',
    amount: 200000,
    description: 'Biaya Kebersihan Halaman',
    category: 'Kebersihan',
    date: new Date(y, m, 14).toISOString().split('T')[0],
  },
  {
    id: 7,
    type: 'income',
    amount: 500000,
    description: 'Infaq Harian Kotak Amal',
    category: 'Infaq Harian',
    date: new Date(y, m, 16).toISOString().split('T')[0],
  },
  {
    id: 8,
    type: 'expense',
    amount: 450000,
    description: 'Honorarium Guru Mengaji',
    category: 'Honorarium',
    date: new Date(y, m, 18).toISOString().split('T')[0],
  },
];

export default SEED_TRANSACTIONS;
