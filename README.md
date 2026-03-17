# Rural Solar — Rebate Funnel

A solar rebate eligibility funnel for Queensland homeowners. Built with React, Vite, TypeScript, and Tailwind CSS.

## What it does

Walks homeowners through a 3-step funnel:
1. Enter postcode
2. Select monthly electricity bill range
3. Enter contact details → see personalised rebate estimate

Results page shows real STC rebate calculations, before/after May 1, 2026 battery rebate comparison, 15-year savings chart, and testimonial video.

## Lead capture

- "See My Rebate" submission → tagged `Normal Lead` → Google Sheets
- "Claim My Rebate" CTA → tagged `🔥 Hot Lead - Contact ASAP` → Google Sheets

## Tech stack

- React 18 + TypeScript
- Vite
- Tailwind CSS + shadcn/ui
- Recharts (savings chart)
- Google Apps Script webhook (lead capture)

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Output goes to `dist/`.
