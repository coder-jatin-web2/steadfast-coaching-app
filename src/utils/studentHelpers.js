/**
 * Format YYYY-MM-DD into a readable date like "10 Jan 2025".
 */
export function formatDisplayDate(isoDate) {
  if (!isoDate) return '—';
  const parts = String(isoDate).split('-');
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  if (!year || monthIdx < 0 || monthIdx > 11 || !day) return isoDate;
  return `${String(day).padStart(2, '0')} ${months[monthIdx]} ${year}`;
}

/**
 * Parse a duration string like "6 Months" or "1 Year" into total months when possible.
 */
export function parseDurationMonths(durationStr) {
  if (!durationStr) return null;
  const raw = String(durationStr).trim().toLowerCase();
  const yearMatch = raw.match(/(\d+(?:\.\d+)?)\s*year/);
  const monthMatch = raw.match(/(\d+(?:\.\d+)?)\s*month/);
  let total = 0;
  let matched = false;
  if (yearMatch) {
    total += Number(yearMatch[1]) * 12;
    matched = true;
  }
  if (monthMatch) {
    total += Number(monthMatch[1]);
    matched = true;
  }
  if (!matched) {
    const pureNum = raw.match(/^(\d+)$/);
    if (pureNum) return Number(pureNum[1]);
    return null;
  }
  return total;
}

/**
 * Compute extended duration text when adding extra months to a current duration.
 */
export function computeExtendedDuration(currentDuration, extraMonths) {
  const add = Number(extraMonths);
  if (!add || add <= 0) return currentDuration || '—';
  const currentMonths = parseDurationMonths(currentDuration);
  if (currentMonths !== null) {
    const nextTotal = currentMonths + add;
    return `${nextTotal} ${nextTotal === 1 ? 'Month' : 'Months'}`;
  }
  return `${currentDuration || 'Batch'} (+${add} ${add === 1 ? 'Month' : 'Months'})`;
}
