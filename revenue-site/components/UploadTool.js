"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import {
  readWorkbook,
  detectColumns,
  revenueByMonth,
  fmtMoney,
  toDate,
} from "@/lib/parseXlsx";
import RevenueChart from "./RevenueChart";
const ACCEPT = ".xlsx,.xls,.csv,.ods";

export default function UploadTool() {
  const inputRef = useRef(null);
  const [fileName, setFileName] = useState(null);
  const [headers, setHeaders] = useState([]);
  const [rows, setRows] = useState([]);
  const [dateCol, setDateCol] = useState("");
  const [amountCol, setAmountCol] = useState("");
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState(null);

  const applyData = useCallback(({ headers, rows }) => {
    const { dateCol, amountCol } = detectColumns({ headers, rows });
    setHeaders(headers);
    setRows(rows);
    setDateCol(dateCol || "");
    setAmountCol(amountCol || "");
    setError(null);
  }, []);

  const handleFile = useCallback(async (file) => {
    setError(null);
    setFileName(null);
    setRows([]);
    setHeaders([]);
    try {
      const parsed = await readWorkbook(file);
      if (!parsed.headers.length) {
        setError("No columns found in the first sheet. Is it empty?");
        return;
      }
      if (!parsed.rows.length) {
        setError("No data rows found in the first sheet.");
        return;
      }
      setFileName(file.name);
      applyData(parsed);
    } catch (err) {
      setError(
        "Could not read that file. Make sure it is an .xlsx, .xls, .csv or .ods spreadsheet.\n" +
          (err.message || "")
      );
    }
  }, [applyData]);

  const loadSample = useCallback(async () => {
    setError(null);
    setFileName("sample-data (built-in)");
    try {
      const res = await fetch("/sample-revenue.csv");
      const text = await res.text();
      const XLSX = await import("xlsx");
      const wb = XLSX.read(text, { type: "string" });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const headers = String(sheet["!ref"])
        ? XLSX.utils.sheet_to_json(sheet, { header: 1 })[0].map((c) => String(c ?? ""))
        : [];
      const rows = XLSX.utils.sheet_to_json(sheet, { defval: "", raw: false });
      applyData({ headers, rows });
    } catch (err) {
      setError("Could not load sample data. " + (err.message || ""));
    }
  }, [applyData]);

  const clearAll = useCallback(() => {
    setFileName(null);
    setRows([]);
    setHeaders([]);
    setDateCol("");
    setAmountCol("");
    setError(null);
  }, []);

  const onDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragging(false);
      const f = e.dataTransfer?.files?.[0];
      if (f) handleFile(f);
    },
    [handleFile]
  );

  const data = useMemo(() => {
    if (!rows.length || !dateCol || !amountCol) return [];
    try {
      return revenueByMonth(rows, dateCol, amountCol);
    } catch {
      return [];
    }
  }, [rows, dateCol, amountCol]);

  const total = useMemo(() => data.reduce((s, d) => s + d.revenue, 0), [data]);
  const rowCount = useMemo(
    () => rows.filter((r) => toDate(r[dateCol])).length,
    [rows, dateCol]
  );

  return (
    <div>
      <div
        className={`dropzone${dragging ? " dragging" : ""}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
      >
        <div className="big">
          {fileName ? `Loaded: ${fileName}` : "Click or drop your spreadsheet here"}
        </div>
        <p className="hint">
          {fileName
            ? `${rowCount} rows will be charted.`
            : "Any .xlsx / .xls / .csv — columns auto-detected."}
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          style={{ display: "none" }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
            e.target.value = "";
          }}
        />
      </div>

      <div className="label-controls">
        <button className="btn" onClick={loadSample}>
          Try sample data
        </button>
        {fileName && (
          <button
            className="btn"
            onClick={clearAll}
            style={{ background: "#e2e8f0", color: "#1e293b" }}
          >
            Clear
          </button>
        )}
        {rows.length > 0 && (
          <p className="hint" style={{ alignSelf: "center" }}>
            Columns auto-detected below — adjust if needed.
          </p>
        )}
      </div>

      {rows.length > 0 && (
        <div className="label-controls">
          <div className="control">
            <label htmlFor="dateCol">Date column</label>
            <select
              id="dateCol"
              value={dateCol}
              onChange={(e) => setDateCol(e.target.value)}
            >
              <option value="">(none)</option>
              {headers.map((h) => (
                <option key={h} value={h}>
                  {h || "(blank)"}
                </option>
              ))}
            </select>
          </div>
          <div className="control">
            <label htmlFor="amountCol">Revenue / amount column</label>
            <select
              id="amountCol"
              value={amountCol}
              onChange={(e) => setAmountCol(e.target.value)}
            >
              <option value="">(none)</option>
              {headers.map((h) => (
                <option key={h} value={h}>
                  {h || "(blank)"}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {error && <div className="error">{error}</div>}

      {data.length > 0 && (
        <>
          <div className="stats">
            <div className="stat">
              <div className="value">{fmtMoney(total)}</div>
              <div className="name">Total revenue</div>
            </div>
            <div className="stat">
              <div className="value">{data.length}</div>
              <div className="name">Months</div>
            </div>
            <div className="stat">
              <div className="value">{rowCount.toLocaleString()}</div>
              <div className="name">Rows used</div>
            </div>
          </div>

          <div className="chart-box">
            <RevenueChart data={data} />
          </div>

          <h2>Revenue by month</h2>
          <table className="data">
            <thead>
              <tr>
                <th>Month</th>
                <th>Revenue</th>
              </tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d.month}>
                  <td>{d.month}</td>
                  <td>{fmtMoney(d.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {fileName && data.length === 0 && (
        <div className="error">
          Couldn&apos;t find usable date + revenue columns. Please pick the correct
          two columns in the dropdowns above.
        </div>
      )}
    </div>
  );
}
