# BASS Global Reporting App: Interactive Prototype

A clickable, high-fidelity prototype of the BASS Global mobile app for reporting suspected human trafficking and sexual exploitation. Built as a mobile-first React + TypeScript web app so it can be shared with a link. On a desktop it appears inside a phone frame with presenter controls; on a phone it runs full screen like an app.

All data is fictional. Nothing is sent anywhere: reports, IDs and notifications live in the browser's local storage.

**Live prototype:** https://dotsquaresanalyst-bot.github.io/bass-global-app/

## Deployment

Every push to `main` builds the Vite project and publishes `dist/` to the `gh-pages` branch, which GitHub Pages serves. To run it locally: `npm ci && npm run dev`.

## Demo script for the client

1. Splash, then Welcome. Tap **Continue anonymously** to get a reporter ID (for example User #4821) and recovery key.
2. Tap **Submit a new report**.
3. Pick an incident type, drop a pin on the map (or tap a sample place such as Durban), check the country.
4. Describe what happened, then add evidence. **Add sample files (demo)** shows upload progress and a file rejected for being too large.
5. Confirm anonymity, review (every section has Edit), tick the safety declaration and submit.
6. Note the reference (BASS-2026-00125), then **View report status** for the status history.
7. From Home, open **Compensation information** to see eligibility.

For a rich history, choose **Sign in with a reporter ID** on the Welcome screen and use the demo account:
**User #125 · AMBER-RIVER-4127** (there is also a "Fill demo details" button). It has four reports in different statuses, notifications, and one approved compensation that walks through the secure payment placeholder.

On desktop, the panel beside the phone can **advance the latest report's status**, **send an "information requested" notification**, or **restart the prototype**.

## What's included

Splash · Welcome · anonymous reporter ID and recovery key · sign in with ID · Home · 6-step report (type, map location, details, evidence upload with validation, anonymous identity, review and declaration) · confirmation with reference · My Reports with filters · Track a report · Report details with status history · Compensation overview, status and secure payment placeholder · Notification centre · Profile (ID, notifications, privacy, language, support, clear phone) · Safety guidelines · About · emergency numbers sheet.

Safeguarding built in: anonymous by default, no name/phone/email requested, exact pins never shown back, investigation details hidden, compensation never promised, emergency guidance on Home and in Safety, and repeated advice not to approach, investigate or rescue.

## Things the client still needs to supply

- The official BASS Global logo (the shield mark here is a placeholder).
- Registration details, website and support contact for the About screen.
- Confirmed compensation criteria and timelines (current wording is illustrative).
- Translations (the language picker is in place; the prototype shows English).
- The emergency numbers shown are general public numbers; confirm the list per launch country.

## Notes

- The map uses Leaflet with CARTO/OpenStreetMap tiles, which need an internet connection. Country outlines are bundled, so the map still works if tiles cannot load.
- Location sharing asks for consent in the app first, then uses the browser's own permission prompt.

## Working on the source

The `source/` folder is a Vite + React 19 + TypeScript project.

```bash
cd source
npm install
npm run dev      # local development at http://localhost:5173
npm run build    # production build into dist/
```

Structure: `src/screens` (screens), `src/components` (shared UI and map), `src/state` (local store and navigation), `src/data` (types and fictional mock data), `src/index.css` (design tokens and styles). `DESIGN.md` documents the visual system and `PRODUCT.md` the product rules taken from the brief.
