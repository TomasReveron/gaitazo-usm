const BCV_API_URL = 'https://ve.dolarapi.com/v1/dolares/oficial';
const CACHE_TTL_MS = 15 * 60 * 1000;

let cachedRate = null;
let cachedAt = 0;
let inFlightPromise = null;

/**
 * Rounds a bolívar amount to 2 decimal places.
 * @param {number} value
 * @returns {number}
 */
export function roundBs(value) {
  return Math.round(value * 100) / 100;
}

/**
 * Formats a bolívar amount with es-VE locale separators (e.g. "Bs. 39.240,41").
 * @param {number} value
 * @returns {string}
 */
export function formatBs(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '';
  return `Bs. ${new Intl.NumberFormat('es-VE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)}`;
}

/**
 * Formats an ISO timestamp into DD/MM/YYYY for Caracas time, or returns '' if invalid.
 * @param {string} isoString
 * @returns {string}
 */
export function formatBcvDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('es-VE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'America/Caracas',
  }).format(date);
}

/**
 * Fetches the official BCV USD exchange rate with 15-minute memory caching
 * and in-flight request deduplication.
 * @returns {Promise<{ rate: number, updatedAt: string }>}
 */
export async function getBcvRate() {
  const now = Date.now();
  if (cachedRate && now - cachedAt < CACHE_TTL_MS) {
    return cachedRate;
  }

  if (inFlightPromise) {
    return inFlightPromise;
  }

  inFlightPromise = (async () => {
    const response = await fetch(BCV_API_URL);
    if (!response.ok) {
      throw new Error(`BCV API responded with status ${response.status}`);
    }

    const data = await response.json();
    if (
      typeof data?.promedio !== 'number' ||
      !Number.isFinite(data.promedio) ||
      data.promedio <= 0
    ) {
      throw new Error('Invalid BCV exchange rate payload');
    }

    const result = {
      rate: data.promedio,
      updatedAt: typeof data.fechaActualizacion === 'string' ? data.fechaActualizacion : '',
    };

    cachedRate = result;
    cachedAt = Date.now();
    return result;
  })();

  try {
    return await inFlightPromise;
  } finally {
    inFlightPromise = null;
  }
}
