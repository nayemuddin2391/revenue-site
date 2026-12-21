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
  const [sheetNames, setSheetNames] = useState([]);
  const [sheets, setSheets] = useState({});
  const [currentSheet, setCurrentSheet] = useState("");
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

  const handleFile = useCallback(
    async (file) => {
      setError(null);
      setFileName(null);
      setRows([]);
      setHeaders([]);
      try {
        const { sheets } = await readWorkbook(file);
        if (!sheets.length) {
          setError("The file has no sheets.");
          return;
        }
        const map = {};
        sheets.forEach((s) => (map[s.name] = s));
        setSheets(map);
        setSheetNames(sheets.map((s) => s.name));
        setCurrentSheet(sheets[0].name);
        setFileName(file.name);
        applyData(sheets[0]);
      } catch (err) {
        setError(
          "Could not read that file. Make sure it is an .xlsx, .xls, .csv or .ods spreadsheet.\n" +
            (err.message || "")
        );
      }
    },
    [applyData]
  );

  const loadSample = useCallback(() => {
    setError(null);
    setFileName("sample-data (built-in)");
    const headers = ["Invoice", "Customer", "Posting Date", "Description", "Amount"];
    const dataRows = [
      ["INV-1001", "Acme Corp", "2026-01-05", "Monthly retainer", "$5,250.00"],
      ["INV-1002", "Globex", "2026-02-14", "Project Billing", "$3,400.00"],
      ["INV-1003", "Acme Corp", "2026-02-02", "Monthly retainer", "$9,100.00"],
      ["INV-1004", "Initech", "2026-02-11", "Consulting", "$2,750.00"],
      ["INV-1005", "Umbrella", "2026-03-21", "Quarterly retainer", "$12,500.00"],
      ["INV-1006", "Acme Corp", "2026-03-03", "Monthly retainer", "$6,800.00"],
      ["INV-1007", "Globex", "2026-04-18", "Project Billing", "$4,200.00"],
      ["INV-1008", "Initech", "2026-04-29", "Maintenance", "$1,950.00"],
      ["INV-1009", "Acme Corp", "2026-05-06", "Monthly retainer", "$7,300.00"],
      ["INV-1010", "Umbrella", "2026-05-15", "Onboarding", "$11,000.00"],
      ["INV-1011", "Globex", "2026-06-01", "Monthly retainer", "$5,600.00"],
      ["INV-1012", "Acme Corp", "2026-06-16", "Project Billing", "$8,450.00"],
      ["INV-1013", "Initech", "2026-07-27", "Support", "$2,300.00"],
      ["INV-1014", "Acme Corp", "2026-08-04", "Monthly retainer", "$6,900.00"],
      ["INV-1015", "Umbrella", "2026-09-19", "Quarterly retainer", "$13,750.00"],
      ["INV-1016", "Globex", "2026-09-07", "Consulting", "$3,800.00"],
      ["INV-1017", "Acme Corp", "2026-10-14", "Monthly retainer", "$7,100.00"],
      ["INV-1018", "Initech", "2026-10-03", "Project Billing", "$5,250.00"],
      ["INV-1019", "Globex", "2026-10-20", "Maintenance", "$2,100.00"],
      ["INV-1020", "Acme Corp", "2026-11-01", "Monthly retainer", "$8,000.00"],
      ["INV-1021", "Umbrella", "2026-11-12", "Onboarding", "$10,400.00"],
      ["INV-1022", "Initech", "2026-12-05", "Consulting", "$4,600.00"],
      ["INV-1023", "Acme Corp", "2026-12-21", "Monthly retainer", "$6,500.00"],
    ];
    const rows = dataRows.map((cells) => {
      const o = {};
      headers.forEach((h, i) => (o[h] = cells[i]));
      return o;
    });
    setSheets({ Sample: { name: "Sample", headers, rows } });
    setSheetNames(["Sample"]);
    setCurrentSheet("Sample");
    applyData({ headers, rows });
  }, [applyData]);

  const changeSheet = useCallback(
    (name) => {
      setCurrentSheet(name);
      const s = sheets[name];
      if (s) applyData(s);
    },
    [sheets, applyData]
  );

  const clearAll = useCallback(() => {
    setFileName(null);
    setSheetNames([]);
    setSheets({});
    setCurrentSheet("");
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
      </div>

      {rows.length > 0 && (
        <div className="card" style={{ padding: "24px 28px" }}>
          <h2>Columns</h2>
          <div className="label-controls">
            <div className="control">
              <label htmlFor="sheetSel">Sheet</label>
              <select
                id="sheetSel"
                value={currentSheet}
                onChange={(e) => changeSheet(e.target.value)}
              >
                {sheetNames.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
            <div className="control">
              <label htmlFor="dateCol">Date column</label>
              <select
                id="dateCol"
                value={dateCol}
                onChange={(e) => {
                  if (e.target.value === "auto") {
                    const d = detectColumns({ headers, rows });
                    setDateCol(d.dateCol || "");
                  } else {
                    setDateCol(e.target.value);
                  }
                }}
              >
                <option value="auto">Auto-detect</option>
                {headers.map((h) => (
                  <option key={h} value={h}>
                    {h || "(blank)"}
                  </option>
                ))}
              </select>
            </div>
            <div className="control">
              <label htmlFor="amountCol">Revenue column</label>
              <select
                id="amountCol"
                value={amountCol}
                onChange={(e) => {
                  if (e.target.value === "auto") {
                    const d = detectColumns({ headers, rows });
                    setAmountCol(d.amountCol || "");
                  } else {
                    setAmountCol(e.target.value);
                  }
                }}
              >
                <option value="auto">Auto-detect</option>
                {headers.map((h) => (
                  <option key={h} value={h}>
                    {h || "(blank)"}
                  </option>
                ))}
              </select>
            </div>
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
