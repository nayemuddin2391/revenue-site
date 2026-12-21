"use client";

import Link from "next/link";

const ME = {
  location: "Chittagong, Bangladesh",
  name: "Mohammed Nayem uddin",
  photo: "/bio-photo.jpg",
  title: "Professional Accountant, CMA (In Progress), ICMAB — MBA & BBA (Accounting)",
  bio: [
    "I'm an accounting and finance professional who spends most of my time on the unglamorous parts of the books: accounts payable, bank and ledger reconciliations, VAT returns and month-end close. I'm a certified Xero Advisor and QuickBooks ProAdvisor, and I hold a business degree with a focus on accounting.",
    "Lately I've been putting AI tools to work on the repetitive parts of bookkeeping — cleaning transaction data, matching records and building small utilities like the monthly revenue tool on this site — so the numbers get done faster and with fewer manual slips.",
  ],
  skills: [
    "🟢 QuickBooks Online",
    "🔵 Xero",
    "🔴 Oracle NetSuite",
    "🟡 SAP FICO",
    "📊 Excel",
    "Reconciliations",
    "VAT",
    "Month-end close",
    "Costing & Budgeting",
    "Oracle EBS",
    "AI-assisted automation",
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
            <img className="avatar" src={ME.photo} alt={`Photo of ${ME.name}`} />
            <div>
              <p className="location">{ME.location}</p>
              <h1>{ME.name}</h1>
              <p className="subtitle">{ME.title}</p>
            </div>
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
        <span>© 2026 {ME.name} · {ME.location}</span>
        <span className="credential-line">MBA &amp; BBA (Accounting)</span>
        <span className="footer-badges">
          <span className="badge-dark">⚡ Built with AI · Powered by Vercel</span>
        </span>
      </footer>
    </>
  );
}
