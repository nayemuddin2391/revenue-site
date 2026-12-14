export const dynamic = "force-dynamic";
import Link from "next/link";
import UploadTool from "@/components/UploadTool";

export const metadata = {
  title: "Revenue by Month",
  description:
    "Upload a spreadsheet and see revenue-by-month charted automatically.",
};

export default function RevenuePage() {
  return (
    <>
      <nav className="nav">
        <Link href="/">Home</Link>
        <Link href="/revenue">Revenue tool</Link>
      </nav>

      <main className="wrap">
        <h1>Revenue by month</h1>
        <p className="subtitle">
          Upload your sales / revenue export (any columns). The date and
          revenue columns are detected automatically — switch them if needed —
          and the monthly totals are charted instantly.
        </p>

        <div className="card">
          <UploadTool />
        </div>
      </main>
    </>
  );
}
