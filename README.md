# Glimmer Coffee Bar — Website

> *"A little of this. A little of that. A lot of Glimmer."*  
> Koregaon Park Annexe, Pune · `@glimmerpune`

## Stack
- Vite + React 19 + TypeScript (strict)
- Tailwind CSS v4 + custom brand tokens (`src/index.css`)
- Motion (`motion/react` + Motion-Primitives patterns) + Lenis smooth scroll
- React Hook Form + Zod validation

## Quick Start

```bash
npm install
npm run dev      # Local dev server
npm run lint     # Oxlint check
npm run build    # TypeScript check + production build
npm run preview  # Preview production build
```

## Editing Café Content
All business data, hours, reviews, menu posters, and videos live in **`src/data/cafe.ts`**:
- Update `CAFE_INFO.phone` and `CAFE_INFO.fssaiNumber` when available.
- Update `CAFE_INFO.hours` or `GOOGLE_REVIEWS` anytime.
- Optional Formspree endpoint for the enquiry form: copy `.env.example` to `.env` and set `VITE_FORMSPREE_ENDPOINT`.

## Deploy
Configured for Vercel (`vercel.json` includes security headers, CSP, HSTS, and long-lived immutable cache headers for `/media/*` and `/assets/*`):
1. Push repository to GitHub.
2. Import into Vercel (`npm run build`, output directory `dist`).
3. (Optional) Add `VITE_FORMSPREE_ENDPOINT` in Vercel Environment Variables.
