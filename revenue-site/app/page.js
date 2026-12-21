"use client";

import Link from "next/link";

const ME = {
  location: "Chattogram, Bangladesh",
  name: "Mohammed Nayem",
  photo: "/bio-photo.jpg",
  title: "Accounts & Finance Professional · Costing & Budgeting · 7+ Years",
  degree: "MBA & BBA (Accounting), University of Chittagong · CMA (ICMAB, Intermediate Level)",
  bio: [
    "Accounts and finance professional with 7+ years of progressive experience in manufacturing — spanning product costing, budgeting, variance analysis, financial reporting and statutory compliance (VAT, AIT, TDS, VDS). Currently working with clients in the United States through Eagle Rock CFO, managing the full accounts payable cycle, bank and vendor reconciliations, and financial statement analysis in QuickBooks Online.",
    "Previously served as Assistant Manager – Accounts at Mamiya-OP (Bangladesh) Ltd., where I prepared annual budgets from sales forecasts, analysed actual-vs-budget variances, and supported month-end and year-end closing. My earlier roles at Kabir Steels and Epyllion Group built deep hands-on grounding in bank reconciliation, L/C operations, fund management and post-costing.",
    "I'm comfortable across Oracle E-Business Suite, SAP-FICO and Oracle NetSuite — including building software automation in NetSuite to make routine accounting faster and more reliable. I also put AI tools such as Claude to work on day-to-day accounting tasks: drafting reports, troubleshooting Excel formulas, and cleaning transaction data — always verified against source records. That combination of costing expertise and automation is what powers the revenue tool on this site.",
  ],
  skills: [
    "🟢 QuickBooks Online",
    "🔵 Xero",
    "🔴 Oracle NetSuite",
    "🟡 SAP FICO",
    "🟠 Oracle EBS",
    "📊 Excel (Advanced)",
    "Costing & Budgeting",
    "Variance Analysis",
    "VAT · AIT · TDS · VDS",
    "Month/Year-end Close",
    "Bank Reconciliation",
    "AI-assisted Accounting & Finance",
  ],
};

export default function Home() {
  return (
    <>
      <nav className="nav">
        <span className="brand">{ME.name}</span>
        <span className="nav-links">
          <Link href="/">Home</Link>
          <Link href="/revenue">Revenue tool</Link>
        </span>
      </nav>

      <main className="wrap">
        <section className="card hero-card">
          <div className="hero">
            <div className="hero-text">
              <p className="location">{ME.location}</p>
              <h1>{ME.name}</h1>
              <p className="subtitle">{ME.title}</p>
            </div>
            <img className="avatar" src={ME.photo} alt={`Photo of ${ME.name}`} />
          </div>

          <div className="bio">
            {ME.bio.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          <Link href="/revenue" className="btn">
            Try the revenue tool →
          </Link>
        </section>

        <section className="card skills-card">
          <h2>Skills &amp; tools</h2>
          <div className="chips">
            {ME.skills.map((s) => (
              <span key={s} className="chip">{s}</span>
            ))}
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-left">
          <span className="footer-copy">© 2026 {ME.name} · {ME.location}</span>
          <span className="credential-line">{ME.degree}</span>
        </div>
        <div className="footer-right">
          <div className="logos-row">
            <span className="logo-badge" style={{ background: "#2CA01C" }}>Q</span>
            <span className="logo-badge" style={{ background: "#13B5EA" }}>X</span>
            <span className="logo-badge" style={{ background: "#C74634" }}>O</span>
            <span className="logo-badge" style={{ background: "#0A6ED1" }}>S</span>
            <span className="logo-badge" style={{ background: "#107C41" }}>E</span>
          </div>
          <span className="badge-dark">⚡ Built with AI · Powered by Vercel</span>
        </div>
      </footer>
    </>
  );
}
