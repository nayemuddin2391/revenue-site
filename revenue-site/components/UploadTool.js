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
  const [autoDetected, setAutoDetected] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState(null);

  const handleFile = useCallback(async (file) => {
    setError(null);
    setFileName(null);
    setRows([]);
    setHeaders([]);
    try {
      const { headers, rows } = await readWorkbook(file);
      if (!headers.length) {
        setError("No columns found in the first sheet. Is it empty?");
        return;
      }
      if (!rows.length) {
        setError("No data rows found in the first sheet.");
        return;
      }
      const { dateCol, amountCol } = detectColumns({ headers, rows });
      setHeaders(headers);
      setRows(rows);
      setDateCol(dateCol || "");
      setAmountCol(amountCol || "");
      setAutoDetected(Boolean(dateCol && amountCol));
      setFileName(file.name);
    } catch (err) {
      setError(
        "Could not read that file. Make sure it is an .xlsx, .xls, .csv or .ods spreadsheet.\n" +
          (err.message || "")
      );
    }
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
    [rows, dateCol, amountCol]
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

      {autoDetected && (
        <p className="hint">
          The columns below were auto-detected. If they look wrong, pick the
          correct ones from the dropdowns — the chart updates instantly.
        </p>
      )}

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

          <h2>Monthly table</h2>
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
