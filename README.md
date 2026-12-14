# Personal site + Revenue-by-month tool

A small Next.js site with two pages:

1. **Home** — a short biography and photo about you.
2. **/revenue** — upload a spreadsheet (`.xlsx` / `.xls` / `.csv`), and it
   auto-detects the date and revenue columns, then charts **revenue by month**.

Deployed free on Vercel's Hobby plan.

## Project layout

```
app/
  layout.js        site-wide metadata + fonts
  page.js          Your bio + photo (edit the ME object at the top)
  revenue/page.js  The upload tool page
  globals.css      Styles
components/
  UploadTool.js    File upload + column pickers + the UI
  RevenueChart.js  The chart (Recharts)
lib/
  parseXlsx.js     SheetJS parsing + auto column detection + aggregation
public/            Put your photo here as bio-photo.jpg
sample-data/
  sample-revenue.csv   A sample file to test the upload with
```

## Run locally

```bash
npm install
npm run dev
# open http://localhost:3000
```

To verify it builds like Vercel will:

```bash
npm run build
```

## Deploying (GitHub + Vercel)

Follow **SETUP.md** in this folder — it steps through creating the GitHub
repo, pushing, and connecting it to Vercel.

## Customize

- **Photo:** add `public/bio-photo.jpg` (roughly square, e.g. 500×500).
- **Bio:** edit the `ME` object at the top of `app/page.js`.
- After any edit: commit + push, and Vercel redeploys in under a minute.

## Notes on the parser

- It opens the **first sheet** of the workbook.
- Date column and amount column are **auto-detected**, and you can override
  either with the dropdowns that appear after uploading.
- Handles `$`, commas, parentheses-for-negatives, Excel serial dates, and
  common date formats. Aggregates by calendar month (`YYYY-MM`) and sums.
- Everything runs **in the browser** — no data is uploaded to any server.
