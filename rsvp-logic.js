// Kerry Parivar Adhyatmika Samithi - Core RSVP Business Logic

/**
 * Normalizes name casing (Title Case, collapses extraneous spaces).
 * @param {string} raw
 * @returns {string}
 */
function normalizeName(raw) {
  if (!raw) return "";
  let clean = String(raw).trim().replace(/\s+/g, ' ');
  return clean.split(' ').map(w => {
    if (w.length > 3 && w === w.toUpperCase()) {
      return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
    } else if (w === w.toLowerCase()) {
      return w.charAt(0).toUpperCase() + w.slice(1);
    }
    return w;
  }).join(' ');
}

/**
 * Normalizes phone numbers: repairs prefixes, handles missing zeros,
 * formats standard 10-digit Irish mobiles as '08X XXX XXXX'.
 * @param {string} raw
 * @returns {string}
 */
function normalizePhone(raw) {
  if (!raw) return "Not provided";
  let p = String(raw).trim();
  if (!p || p.toLowerCase() === "not provided" || p.toLowerCase() === "none") return "Not provided";

  let clean = p.replace(/[\s\-\(\)]/g, '');

  // International numbers (e.g. India +91)
  if (clean.startsWith('+91')) {
    let digits = clean.slice(3);
    return digits.length === 10 ? `+91 ${digits.slice(0, 5)} ${digits.slice(5)}` : clean;
  }

  // Repair prefixes
  if (clean.startsWith('+0')) clean = clean.slice(1);
  if (clean.startsWith('00353')) clean = '+353' + clean.slice(5);
  if (clean.startsWith('+3530')) clean = '+353' + clean.slice(5);
  if (clean.startsWith('353')) clean = '+353' + clean.slice(3);
  if (clean.startsWith('+87')) clean = '087' + clean.slice(3);

  // Missing leading zero on 9-digit Irish mobiles (e.g. 894152891 -> 0894152891)
  if (/^8[3-9]\d{7}$/.test(clean)) clean = '0' + clean;

  // Standardize Irish mobiles from +3538X to 08X
  if (clean.startsWith('+353')) clean = '0' + clean.slice(4);

  // Format standard 10-digit Irish mobile as 08X XXX XXXX
  if (clean.startsWith('08') && clean.length === 10) {
    return `${clean.slice(0, 3)} ${clean.slice(3, 6)} ${clean.slice(6)}`;
  }
  return clean;
}

/**
 * Deduplicates and cleans raw guest list.
 * Chronologically sorts submissions so latest entry for any guest wins.
 * @param {Array} rawList
 * @returns {Array} Deduplicated list, newest first
 */
function getCleanedGuests(rawList) {
  if (!Array.isArray(rawList)) return [];

  // Sort chronological (oldest to newest) so latest submission wins
  const sorted = [...rawList].sort((a, b) => 
    new Date(a.created_at || a.submittedAt || 0) - new Date(b.created_at || b.submittedAt || 0)
  );

  const dedupedMap = new Map();

  sorted.forEach(item => {
    const cleanN = normalizeName(item.name || "");
    const cleanP = normalizePhone(item.phone || "");
    const lowerN = cleanN.toLowerCase();
    const phoneDigits = (cleanP || "").replace(/\D/g, "");

    // Filter out dummy test users and test data marked with is_test / name containing test
    if (item.is_test || lowerN.includes("test user") || lowerN.includes("test data") || lowerN.startsWith("test ") || phoneDigits === "53766466464" || phoneDigits === "353870000000") {
      return;
    }

    // Deduplication key: phone digits if provided and >= 7 digits, else normalized name
    const key = (cleanP !== "Not provided" && phoneDigits.length >= 7)
      ? `phone:${phoneDigits}`
      : `name:${lowerN}`;

    const status = (item.status || "yes").toLowerCase();
    const count = status === "no" ? 0 : (parseInt(item.count, 10) || 1);

    dedupedMap.set(key, {
      ...item,
      name: cleanN,
      phone: cleanP,
      status,
      count
    });
  });

  // Return newest first for display
  return Array.from(dedupedMap.values()).reverse();
}

/**
 * Calculates aggregated stats and headcounts from a cleaned guest list.
 * @param {Array} cleanedList
 * @returns {{ yesCount: number, maybeCount: number, noCount: number, totalHeadcount: number }}
 */
function calculateStats(cleanedList) {
  let yesCount = 0;
  let maybeCount = 0;
  let noCount = 0;
  let totalHeadcount = 0;

  if (Array.isArray(cleanedList)) {
    cleanedList.forEach(g => {
      const status = (g.status || "").toLowerCase();
      if (status === 'yes') {
        yesCount++;
        totalHeadcount += (parseInt(g.count, 10) || 0);
      } else if (status === 'maybe') {
        maybeCount++;
      } else if (status === 'no') {
        noCount++;
      }
    });
  }

  return { yesCount, maybeCount, noCount, totalHeadcount };
}

// Support both Node.js (CommonJS) and browser globals
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    normalizeName,
    normalizePhone,
    getCleanedGuests,
    calculateStats
  };
}
