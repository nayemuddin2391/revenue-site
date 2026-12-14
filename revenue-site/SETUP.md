# Launch guide: GitHub → Vercel (free Hobby plan)

These are the three steps that get your site live on the internet. Full run
through is ~10 minutes. You only need a browser — no command line required
past the commit step below.

---

## Part 1 — Create the GitHub repo (≈2 min)

1. Go to **https://github.com/new** (you'll need a free GitHub account;
   sign up if you don't have one).
2. Under **Repository name**, type something like `revenue-site`.
3. Leave it **Public** (private works too) and **do NOT** tick
   "Add a README", ".gitignore" or "license" — the project already has these.
4. Click **Create repository**.

Now put the project code into that repo. Simplest path (no terminal):

- On the new repo's page, click **"uploading an existing file"** (the link in
  the gray box).
- Drag the whole contents of the **`revenue-site`** folder into the drop zone
  (click "choose your files" and select them, or drag files in).
  ⚠️ Skip/do-not-upload `node_modules` and `.next` if they exist — they're
  not needed and should have been ignored.
- Scroll down, click **Commit changes**.

> Alternative (terminal, one push):
> ```
> cd revenue-site
> git init -b main
> git add .
> git commit -m "Initial commit"
> git branch -M main
> git remote add origin https://github.com/<your-username>/revenue-site.git
> git push -u origin main
> ```

---

## Part 2 — Connect GitHub to Vercel and deploy (≈3 min)

1. Go to **https://vercel.com** and click **Sign Up** → **Continue with
   GitHub**. Authorize Vercel to access GitHub (it just needs to read your
   repos; you can scope it to only `revenue-site`).
2. You'll land in Vercel's dashboard. Click **Add New…** →
   **Project**.
3. Vercel lists your GitHub repos — find **`revenue-site`** and click
   **Import**.
4. On the configure screen, Vercel will auto-detect **Next.js** and the
   build command (`next build`). **Leave everything as-is** and click
   **Deploy**.
5. Wait ~30–60 seconds. You get a URL like
   `https://revenue-site-xxxx.vercel.app` (**your deployed site**).

That's it — the site is live on Vercel's free Hobby plan.

---

## Part 3 — Make it *yours* (photo + bio)

1. **Photo:** add a file named `bio-photo.jpg` into the project's `public/`
   folder (keep it roughly square, 500×500 is a good size).
2. **Bio:** open `app/page.js`, edit the `ME` object near the top — your
   name, subtitle, and replace the `bio` paragraphs with your real text.
3. Push to GitHub again (`git add . && git commit -m "my bio" && git push`).

Vercel watches your GitHub repo: every push automatically rebuilds and
redeploys in under a minute. No action needed on Vercel's side.

---

## Using the revenue tool

1. Go to `https://<your-site>.vercel.app/revenue`.
2. Upload your spreadsheet, or the sample: `sample-data/sample-revenue.csv`.
3. The date + revenue columns are picked automatically; override them from the
   dropdowns if your file is unusual. The monthly chart + table update live.

Your real ERP export can have **any number of columns** — the tool finds the
date and the amount columns on its own and buckets revenue by month.

---

## Free Hobby plan facts (good to know)

- **Free** — no credit card required to start.
- Hobby allows **100 GB–1 TB bandwidth/mo** and 12–24 build hours flown monthly,
  plenty for this.
- No custom domain on Hobby (you can use `*.vercel.app`), but you can add your
  own domain later if you upgrade.
- Cold-start / dynamically-rendered pages sleep after 300s of inactivity, but
  that doesn't apply to static pages like this site — it's always responsive.

---

## Troubleshooting

- **Deploy fails on the build step:** the most common cause is a missing
  dependency. If you see it, on the Vercel project page go to
  **Settings → Git → "Update"** and re-trigger, or open an issue.
  (This project has no build scripts tied to your machine.)
- **Photo shows initials instead of a picture:** `public/bio-photo.jpg`
  isn't there yet — add it and push.
- **Chart is empty after upload:** your file's date/amount columns weren't
  auto-detected. Pick them manually in the two dropdowns.
