---
name: BASS Global reporter app
description: Visual system for the BASS Global reporting app prototype
---

# Design system

Mode: Operate. A calm, credible native-style shell: navy for structure and trust, teal for every action, orange only for danger.

## Colour

| Token | Value | Role |
|---|---|---|
| navy-900 | #0E1B33 | Headers, hero panels, primary text |
| navy-800 | #162848 | Case slips on navy, logo tile |
| navy-100 | #E3E8F1 | Neutral icon tiles, progress track |
| teal-600 | #0B7C74 | Primary buttons, selection, completed states (white text 5:1) |
| teal-400 | #2BB3A8 | Accents on navy, focus ring |
| teal-50 | #EBF7F5 | Selected backgrounds, reassurance notices |
| orange-700 / 500 / 50 | #A83A0B / #E8590C / #FFF2EA | Emergency and attention only |
| ground | #F3F5F8 | App background |
| card | #FFFFFF | Cards, lists, inputs |
| ink / ink-2 / ink-3 | #0E1B33 / #47556E / #66748C | Text hierarchy (all ≥4.5:1 on ground) |

Status pills: neutral (Submitted), blue (Under review, Pending verification, Processing), teal (Referred, Response, Approved), amber (Outcome pending, Awaiting approval), green (Paid), grey (Closed, Not yet eligible). Every pill carries a text label, never colour alone.

## Type

- Display: Lexend 500–600 for headings, IDs and report references (tabular numerals).
- UI: Source Sans 3 400/600/700, 16–17px body, 13px minimum.

## Shape and depth

Radii 10 / 14 / 20 / 26px. Shadows are soft and offset (`0 1px 2px`, `0 2px 8px` at 5–6% navy). Buttons 54px tall, inputs 52px, every target ≥44px.

## Signature

- **Case slip**: reporter IDs and report references sit on a perforated receipt with side notches (`.slip`), on navy or white.
- **Stop line**: status history drawn as a vertical line of stops, past filled, current ringed, future hollow.

## Motion

Exponential ease-out (`cubic-bezier(0.22,1,0.36,1)`): 140ms presses, 240ms screen push, 380ms sheets. Splash is the one authored moment. All motion collapses under `prefers-reduced-motion`.

## Components

TopBar, Button (primary/secondary/ghost/danger), StatusPill, CompPill, CaseSlip, ListGroup/ListRow, Field, Toggle (switch role), Sheet (modal dialog with focus return), Notice (info/teal/alert), bottom TabBar with a raised Report action.
