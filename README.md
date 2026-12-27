# Integrity Credit Solutions

A static guide for U.S. consumers reviewing their credit reports. It includes a five-item checklist, common questions, and links to external resources. It does not fetch credit reports, collect customer information, or submit disputes.

## Local development

Use Node.js 24 (tested on 24.22.3) with npm. If you use nvm, run `nvm install` from the repository root to select the version in `.nvmrc`.

```sh
npm ci
npm run dev
```

Open the address printed by Vite on port 3000. No API keys, database, or environment file are required. Installation needs access to the npm registry. The page serves its own fonts and illustrations.

## Verification

```sh
npm test
npm run build
npm run preview
```

The Node test runner uses jsdom to exercise progress tracking, saved state, reset behavior, unavailable storage, and link targets. The link test checks destination URLs locally and makes no external requests.

Preview serves the production build on port 4173. Check an item, reload, and confirm the selection persists. Reset the checklist and confirm progress returns to zero. Follow the dispute link and confirm the answer expands. For static hosting, serve the contents of `dist/` at the site root. The development and preview servers are for local use.

## Project layout

- `index.html` contains the educational copy, navigation, checklist, and FAQ.
- `src/main.js` connects the checklist and FAQ to the page.
- `src/checklist.js` stores selected item IDs under `integrity.review.v1` in browser local storage. Keep checkbox values stable when editing labels. The checklist works in memory when storage is unavailable.
- `src/style.css`, `src/valley.svg`, and `public/mark.svg` define the visual design.
- `public/` includes the SIL Open Font License notices for Newsreader and DM Sans.
- `test/` contains the automated checks.

Before a public launch, review the educational content, external links, and branding for the intended business and audience.
