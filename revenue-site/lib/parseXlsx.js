/**
 * Client-side parsing of an uploaded spreadsheet (xlsx / csv / ods / xls)
 * into "revenue by month" buckets.
 */

import * as XLSX from "xlsx";

/**
 * Read a File and return:
 *   { sheets: [{ name, headers, rows }, ...] }
 */
export function readWorkbook(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const wb = XLSX.read(data, { type: "array", cellDates: true });
        const sheets = wb.SheetNames.map((name) => {
          const sheet = wb.Sheets[name];
          const headerRow =
            XLSX.utils.sheet_to_json(sheet, { header: 1 }).find(
              (row) => row && row.some((c) => typeof c === "string" && c.trim() !== "")
            ) || [];
          const headers = headerRow.map((c) => String(c ?? ""));
          const rows = XLSX.utils.sheet_to_json(sheet, { defval: "", raw: false });
          return { name, headers, rows };
        });
        resolve({ sheets });
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error("Could not read that file."));
    reader.readAsArrayBuffer(file);
  });
}

/* ---------------- Column detection ---------------- */

const DATE_HEADER_RE =
  /date|post(?:ing)?|period|month|day|trans(?:action)?_?date|doc(?:ument)?_?date|time|fiscal/i;
const AMOUNT_HEADER_RE =
  /revenue|amount|net|total|sales|gross|debit|credit|value|price|sum|invoice|posted/i;

const nonNumericNotes = new Set(["", " ", "-", "--", "N/A", "n/a", "null", "NULL"]);

export function looksNumeric(v) {
  if (typeof v === "number") return isFinite(v);
  if (v == null) return false;
  const s = String(v).trim();
  if (nonNumericNotes.has(s)) return false;
  const cleaned = s.replace(/[$,%\s]/g, "").replace(/[()]/g, "");
  if (cleaned === "" || /[a-zA-Z]/.test(cleaned)) return false;
  return !isNaN(parseFloat(cleaned)) && cleaned.split(".").length <= 2;
}

export function toNumber(v) {
  if (typeof v === "number") return isFinite(v) ? v : NaN;
  if (v == null) return NaN;
  const s = String(v).trim();
  if (s === "" || nonNumericNotes.has(s)) return NaN;
  let cleaned = s.replace(/[$,%\s]/g, "");
  let negative = cleaned[0] === "(" || cleaned.startsWith("-");
  cleaned = cleaned.replace(/[()]/g, "").replace(/-/g, "");
  const n = parseFloat(cleaned);
  if (isNaN(n)) return NaN;
  return negative ? -Math.abs(n) : n;
}

function fromExcelSerial(serial) {
  if (!serial || typeof serial !== "number") return null;
  if (serial < 20000 || serial > 90000) return null;
  const ms = Math.round((serial - 25569) * 86400 * 1000);
  return new Date(ms);
}

export function toDate(v) {
  if (v == null || v === "") return null;
  if (v instanceof Date) {
    return isNaN(v.getTime()) ? null : v;
  }
  if (typeof v === "number") {
    return fromExcelSerial(v);
  }
  const s = String(v).trim();
  if (s === "") return null;
  let d = new Date(s);
  if (!isNaN(d.getTime())) return d;
  const yyyymm = s.match(/^(\d{4})-(\d{1,2})$/);
  if (yyyymm) return new Date(+yyyymm[1], +yyyymm[2] - 1, 1);
  const mm = s.match(/^(\d{1,2})\/(\d{4})$/u);
  if (mm) return new Date(+mm[2], +mm[1] - 1, 1);
  const monthYear = s.match(/^([A-Za-z]{3,9})\s+(\d{4})$/);
  if (monthYear) {
    const mo = Date.parse(monthYear[1] + " 1, 2000");
    if (!isNaN(mo)) return new Date(+monthYear[2], new Date(mo).getMonth(), 1);
  }
  return null;
}

function scoreColumn(header, samples) {
  const h = String(header).toLowerCase();
  let dateScore = 0;
  let amountScore = 0;

  if (DATE_HEADER_RE.test(h)) dateScore += 3;
  if (/date/i.test(h)) dateScore += 2;
  if (AMOUNT_HEADER_RE.test(h)) amountScore += 3;
  if (/^(amount|total|revenue)$/i.test(header)) amountScore += 2;

  let dateHits = 0;
  let amountHits = 0;
  for (const v of samples) {
    if (Array.isArray(v) || v == null) continue;
    if (toDate(v)) dateHits++;
    if (looksNumeric(v)) amountHits++;
  }
  const n = Math.max(1, samples.length);
  dateScore += (dateHits / n) * 4;
  amountScore += (amountHits / n) * 4;

  return { dateScore, amountScore };
}

export function detectColumns({ headers, rows }) {
  const sample = rows.slice(0, 30);
  let bestDate = null;
  let bestAmount = null;
  let bestDateScore = -1;
  let bestAmountScore = -1;

  for (const header of headers) {
    if (header === "") continue;
    const samples = sample
      .map((r) => r[header])
      .filter((v) => v !== "" && v != null);
    const { dateScore, amountScore } = scoreColumn(header, samples);

    if (dateScore > bestDateScore) {
      bestDateScore = dateScore;
      bestDate = header;
    }
    if (amountScore > bestAmountScore) {
      bestAmountScore = amountScore;
      bestAmount = header;
    }
  }

  return {
    dateCol: bestDateScore > 0 ? bestDate : null,
    amountCol: bestAmountScore > 0 ? bestAmount : null,
  };
}

/* ---------------- Aggregation ---------------- */

export function revenueByMonth(rows, dateCol, amountCol) {
  const buckets = new Map();

  for (const row of rows) {
    const d = toDate(row[dateCol]);
    if (!d) continue;
    const amount = toNumber(row[amountCol]);
    if (isNaN(amount)) continue;

    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    buckets.set(key, (buckets.get(key) || 0) + amount);
  }

  const data = Array.from(buckets.entries())
    .map(([month, revenue]) => ({ month, revenue: round2(revenue) }))
    .sort((a, b) => (a.month < b.month ? -1 : 1));

  return data;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

export function fmtMoney(n) {
  return (
    (n < 0 ? "-" : "") +
    "$" +
    Math.abs(n).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}
