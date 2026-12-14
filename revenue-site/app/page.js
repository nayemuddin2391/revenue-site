"use client";

import Link from "next/link";

const ME = {
  name: "Your Name",
  photo: "/bio-photo.jpg",
  subtitle: "Accountant - Automator - Coffee-powered",
  bio: [
    "This is placeholder biography text. Replace the paragraphs below with your real story - who you are, what you do, and why clients should care.",
    "Example: I help small businesses turn messy spreadsheets and ugly ERP exports into clean, automated workflows that save days of manual labor each month.",
    "Push your edits to GitHub and Vercel will rebuild the site automatically in under a minute.",
  ],
  links: [{ label: "Revenue tool", href: "/revenue" }],
};

export default function Home() {
  return (
    <>
      <nav className="nav">
        <Link href="/">Home</Link>
        <Link href="/revenue">Revenue tool</Link>
      </nav>

      <main className="wrap">
        <header className="hero">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="avatar"
            src={ME.photo}
            alt={`Photo of ${ME.name}`}
          />
          <div>
            <h1>{ME.name}</h1>
            <p className="subtitle">{ME.subtitle}</p>
            <p>
              {ME.links.map((l) => (
                <Link key={l.href} href={l.href}>
                  {l.label}{" "}
                </Link>
              ))}
            </p>
          </div>
        </header>

        <section className="card">
          {ME.bio.map((p, i) => (
            <p key={i} className="bio">
              {p}
            </p>
          ))}
        </section>
      </main>
    </>
  );
}
