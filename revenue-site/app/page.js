"use client";
export const dynamic = "force-dynamic";
import Link from "next/link";

/**
 * ============================================================
 *  EDIT ME: Your bio + photo.
 * ============================================================
 *  STEP 1 — Your photo:
 *     Drop your photo at  public/bio-photo.jpg
 *     (any JPEG works; make it roughly square, e.g. 500x500px).
 *     The page uses it automatically.
 *
 *  STEP 2 — Your bio text:
 *     Replace the name, subtitle and the bio paragraphs below
 *     with your own text. Save the file, commit, push — Vercel
 *     will redeploy automatically.
 * ============================================================
 */

const ME = {
  name: "Your Name", // <-- your name
  photo: "/bio-photo.jpg", // <-- file in /public (add your own)
  subtitle: "Accountant · Automator · Coffee-powered", // <-- short tagline
  bio: [
    // <-- your biography (each item = one paragraph)
    "This is placeholder biography text. Replace the paragraphs below with your real story — who you are, what you do, and why clients should care.",
    "Example: I help small businesses turn messy spreadsheets and ugly ERP exports into clean, automated workflows that save days of manual labor each month.",
    "Push your edits to GitHub and Vercel will rebuild the site automatically in under a minute.",
  ],
  links: [
    { label: "Revenue tool ↗", href: "/revenue" },
    // { label: "LinkedIn", href: "https://linkedin.com/in/your-handle" },
    // { label: "Email", href: "mailto:you@example.com" },
  ],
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
            onError={(e) => {
              // Fallback placeholder while you drop in real /public/bio-photo.jpg
              e.currentTarget.src =
                "data:image/svg+xml;utf8," +
                encodeURIComponent(
                  `<svg xmlns="http://www.w3.org/2000/svg" width="148" height="148"><rect width="148" height="148" rx="74" fill="#273449"/><text x="50%" y="54%" font-family="Arial" font-size="52" fill="#94a3b8" text-anchor="middle" dy=".35em">${ME.name
                    .split(" ")
                    .map((w) => w[0])
                    .join("")}</text></svg>`
                );
            }}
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
            <p key={i} className={i === 0 ? "bio" : "bio"}>
              {p}
            </p>
          ))}
        </section>
      </main>
    </>
  );
}
