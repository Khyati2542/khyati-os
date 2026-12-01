# khyati.os — Portfolio (v3 matte indigo)

Personal portfolio of Khyati Verma, Software Engineer · AI/ML. Built with Next.js 16, TypeScript and Tailwind CSS v4.

> ⚠️ **Repo rule:** Do not create a GitHub repository on my behalf. I create repos myself on my personal GitHub account (**Khyati2542**), only when needed. Anyone helping should prepare code and instructions only.

The site is one long scrolling page in one matte indigo on warm paper (with an automatic dark version): header → ticker → hero with a live LLM-router diagram → "Interrogate my agent" terminal → Things I shipped → The route so far → Field notes → indigo contact band.

---

## 1. What you need

| Tool | Why | Get it |
| --- | --- | --- |
| Node.js (LTS) | Runs the project | https://nodejs.org |
| Git | Saves and uploads code | https://git-scm.com |
| VS Code (optional) | Code editor | https://code.visualstudio.com |
| GitHub account | Hosts the code (my personal one: Khyati2542) | https://github.com |

Check they are installed:

```bash
node -v
npm -v
git --version
```

## 2. Run it on your computer

The project is already created. From the `khyati-os` folder:

```bash
npm install     # only the first time, or after pulling new dependencies
npm run dev
```

Open http://localhost:3000. Changes show up instantly when you save a file.

## 3. Folder structure

```
khyati-os/
├── assets/fonts/            ← font files used to draw the LinkedIn preview image
├── public/
│   └── projects/            ← screenshots / demo GIFs (optional)
├── src/
│   ├── app/
│   │   ├── layout.tsx       ← fonts, page title, SEO, analytics
│   │   ├── page.tsx         ← puts all sections in order
│   │   ├── globals.css      ← DESIGN TOKENS (colors, shadows, animations), dot grid, outline text
│   │   ├── opengraph-image.tsx ← generates the 1200×630 LinkedIn/WhatsApp preview
│   │   ├── icon.svg         ← favicon
│   │   ├── sitemap.ts / robots.ts
│   │   ├── admin/           ← private /admin page: upload résumé, review, publish
│   │   └── api/resume/upload/ ← lets /admin upload the PDF to Vercel Blob
│   ├── components/          ← one file per section (Hero, RouterLab, AskAgent, Shipped, Route…)
│   ├── data/                ← starter content (shown until the first publish) + articles
│   └── lib/
│       ├── auth.ts          ← admin password login
│       └── content/         ← content types, Blob storage, Gemini résumé reader
```

> **Tailwind v4 note:** there is no `tailwind.config.ts`. Colors, shadows and animations live in the `@theme` block at the top of `src/app/globals.css`. Change a hex value there and it updates everywhere.

## 4. Update my content (from my résumé, no code)

The site's text comes from my résumé. I go to **`/admin`** on the live site (e.g. `https://khyati-verma.vercel.app/admin`), log in with my admin password, and:

1. **Upload** my résumé PDF. Google Gemini reads it and fills in every section.
2. **Review** what it wrote: fix, reorder, add or remove anything. Nothing is live yet.
3. Click **Publish**. The live site updates within seconds, and the "CV" buttons link to the new PDF. No code change, no redeploy.

I can also just edit text in `/admin` and publish without uploading anything.

What comes from the résumé: name, role, intro, "currently curious about", hero numbers, ticker, the "Interrogate my agent" answers, projects (and which small drawing each gets), the career route, email, GitHub/LinkedIn and the contact note.
Still in code: the **articles** in `src/data/articles.ts` (they're not on a résumé) and the design.

How it works: the published content is one JSON file in Vercel Blob (`content/site.json`), next to the uploaded PDF. The files in `src/data/` are only the starter content shown before the first publish.

### One-time setup on Vercel

1. **Storage:** Vercel project → **Storage** → **Create** → **Blob** → choose **Public** access → connect it to this project (all environments). This adds `BLOB_READ_WRITE_TOKEN` automatically.
2. **Gemini key (free):** go to https://aistudio.google.com/apikey → **Create API key** → copy it.
3. **Environment variables:** Vercel project → **Settings → Environment Variables** → add:

   | Name | Value |
   | --- | --- |
   | `ADMIN_PASSWORD` | a long password only I know (at least 8 characters; 16+ recommended) |
   | `GEMINI_API_KEY` | the key from step 2 |
   | `GEMINI_MODEL` | *(optional — leave it out)* without it, the newest stable Flash model my key can use is picked automatically |

4. **Redeploy:** **Deployments** → latest → **⋯ → Redeploy**, so the new settings are picked up.

> `/admin` is hidden from search engines and every action on it checks the password session. Changing `ADMIN_PASSWORD` (then redeploying) logs out every session.

## 5. Test before uploading

```bash
npm run lint
npm run build
```

If the build finishes with no red errors, the site is ready to go online. To click around the production version locally, run `npm start` afterwards and open http://localhost:3000.

> On Windows PowerShell, run commands one per line (PowerShell 5 doesn't support `&&`).

## 6. Put the code on GitHub (I do this myself)

1. Log in to github.com with my personal account (**Khyati2542**).
2. Click **+ → New repository**.
3. Name it `khyati-os`.
4. Keep it **empty** (don't add a README, .gitignore or license). Click **Create repository**.
5. In the `khyati-os` folder, run:

```bash
git init
git add .
git commit -m "feat: KHYATI.OS v2 portfolio"
git branch -M main
git remote add origin https://github.com/Khyati2542/khyati-os.git
git push -u origin main
```

> Before the first commit, check `git config user.email` shows my **personal** email — otherwise the commits get attributed to whatever account is configured on this machine. Set it for this repo only with `git config user.email "khyativerma942@gmail.com"`.

## 7. Host on Vercel (free, with preview links)

My site will be live at `https://khyati-verma.vercel.app` (or similar).

1. Go to [vercel.com](https://vercel.com) → **Sign up / Log in with GitHub** (use Khyati2542). The Hobby plan is free.
2. Click **Add New → Project**.
3. Find the `khyati-os` repo and click **Import**.
4. Don't change any settings (Framework: Next.js). Click **Deploy**.
5. Wait about 1 minute. Vercel shows the live link. 🎉
6. (Optional) **Settings → General** → rename the project to `khyati-verma` for a nicer URL, then redeploy.
7. **Visitor stats:** open the **Analytics** tab → **Enable**. The `<Analytics />` component is already in `layout.tsx`, nothing else to install.

The site URL used for SEO, the sitemap and the share image is picked up from Vercel automatically (`src/lib/site.ts`), so renaming the project or adding a domain needs no code change — just redeploy.

## 8. Update the site later

Edit files → then:

```bash
git add .
git commit -m "update: new article"
git push
```

Vercel redeploys automatically on every push to `main`.

> **Tip:** push to a different branch first (`git checkout -b new-section`) — Vercel gives you a private preview link to check before merging into `main`.

## 9. Custom domain (optional)

Bought a domain like `khyativerma.dev`?

On Vercel: project **Settings → Domains** → add it, then copy the DNS records Vercel shows into your domain provider. Redeploy once so the share links use the new domain.

## 10. Quick fixes

| Problem | Fix |
| --- | --- |
| `npm run build` fails | Read the first red error; it names the file and line |
| Vercel build fails | Open the deployment → **Build Logs**; the first red error names the file |
| Vercel can't see my repo | Vercel → Settings → Git → **Adjust GitHub App permissions** and allow `khyati-os` |
| Site didn't update after push | Check you pushed to `main`, then look at the **Deployments** tab |
| LinkedIn preview shows old image | Paste the URL into [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/) to refresh |
| Want a hand-designed share image | Delete `src/app/opengraph-image.tsx`, add `public/og.png` (1200×630) and `images: ['/og.png']` under `openGraph` in `layout.tsx` |
| Animations feel like too much | They already switch off for visitors with "reduce motion" turned on in their OS |

## Later upgrades (phase 5)

- Case-study page per project at `/work/[slug]`
- Blog section using MDX
- Make AskAgent real: an API route that answers from my résumé + articles with RAG
- Hidden easter egg that opens the v3 KHYATI.OS retro desktop

---

## Contact

📧 khyativerma942@gmail.com · 🐙 [github.com/Khyati2542](https://github.com/Khyati2542) · 💼 LinkedIn
