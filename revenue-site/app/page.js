"use client";

import Link from "next/link";

const ME = {
  location: "Chattogram, Bangladesh",
  name: "Mohammed Nayem",
  photo: "/bio-photo.jpg",
  title: "Accounts & Finance Professional · Costing & Budgeting · 7+ Years",
  bio: [
    "Accounts and finance professional with 7+ years in manufacturing — product costing, budgeting, variance analysis, financial reporting and statutory compliance (VAT, AIT, TDS, VDS). Currently serving US clients through Eagle Rock CFO: accounts payable, bank and vendor reconciliations, and financial statement analysis in QuickBooks Online.",
    "Formerly Assistant Manager – Accounts at Mamiya-OP (Bangladesh) Ltd., with earlier roles at Kabir Steels and Epyllion Group. Hands-on across Oracle EBS, SAP-FICO and Oracle NetSuite — including building NetSuite automation — and I use AI tools like Claude for day-to-day accounting, always verifying outputs against source records.",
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
    "AI-assisted Accounting",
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
        <span className="footer-copy">© 2026 {ME.name} · {ME.location}</span>
        <span className="badge-dark">⚡ Built with AI · Powered by Vercel</span>
      </footer>
    </>
  );
}
