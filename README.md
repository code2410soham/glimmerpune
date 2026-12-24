# Glimmer Coffee Bar — Website (Concept Preview)

> *"A little of this. A little of that. A lot of Glimmer."*  
> Koregaon Park Annexe, Pune · `@glimmerpune`

## Stack
- Vite + React 19 + TypeScript (strict)
- Tailwind CSS v4 + custom brand tokens (`src/index.css`)
- Motion + Lenis smooth scroll
- Vercel Serverless Function (`api/specials.ts`) + PapaParse + Zod

## Quick Start

```bash
npm install
npm run dev      # Local dev server
npm run test     # Run Vitest unit & UI tests
npm run lint     # Oxlint check
npm run build    # TypeScript check + production build
```

---

## Owner's Guide: Updating "Today at Glimmer" Specials (No Coding)

Your **"Today at Glimmer"** strip is powered by a Google Sheet. Edit the sheet anytime from your phone or laptop:

### Columns (Row 1 — exact lowercase names)
| Column | Required | Rules & Examples |
| --- | --- | --- |
| `active` | Yes | `TRUE` to show, `FALSE` to hide |
| `title` | Yes | Plain text, max 60 characters (e.g. `Mont Blanc`) |
| `description` | No | Plain text, max 140 characters |
| `price` | No | Short text, max 20 characters (e.g. `₹260`) — leave blank to hide |
| `tag` | No | Short badge, max 30 characters (e.g. `Today Only`) |
| `image` | Yes | Exact filename from `/public/media/` (e.g. `menu5.jpg`, `menu3.jpg`, `menu2.jpg`, `menu4.jpg`, `menu14.jpg`) |
| `start_date` | No | `YYYY-MM-DD` in IST (leave blank to start immediately) |
| `end_date` | No | `YYYY-MM-DD` in IST (leave blank for no end date) |
| `order` | No | Number (`1`, `2`, `3`…) — lower numbers appear first (max 6 shown) |

### Common Tasks
- **Add a special**: Add a new row, set `active` to `TRUE`, pick an existing `image` filename (like `menu3.jpg`), and fill `title`.
- **Hide a special immediately**: Change `active` from `TRUE` to `FALSE` (or delete the row). If no rows are `TRUE`, the entire strip hides automatically.
- **Schedule a special**: Fill `start_date` and `end_date` as `YYYY-MM-DD` (evaluated in India Standard Time, `Asia/Kolkata`).
- **How long changes take**: Google Sheets CSV updates within **~1–5 minutes** after editing, and Vercel caches `/api/specials` for **5 minutes (`s-maxage=300`)**. Open tabs also auto-refresh every 10 minutes.
