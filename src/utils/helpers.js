/**
 * Format number to Indonesian Rupiah string
 * @param {number} amount
 * @returns {string} e.g. "Rp 5.500.000"
 */
export function formatRupiah(amount) {
  if (typeof amount !== 'number' || isNaN(amount)) return 'Rp 0';
  return 'Rp ' + Math.abs(amount).toLocaleString('id-ID');
}

/**
 * Get a greeting based on current time
 * @returns {string}
 */
export function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 10) return 'Selamat Pagi';
  if (hour < 15) return 'Selamat Siang';
  if (hour < 18) return 'Selamat Sore';
  return 'Selamat Malam';
}
