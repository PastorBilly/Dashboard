# Sales Pipeline Risk Dashboard

A single-page dashboard that pulls together your **Prospects**, **Sales Pipeline**,
**Meeting Notes**, and a **Follow-Ups file**, then automatically flags which deals
are stuck or at risk and suggests the next move for each one.

No backend, no build step, no dependencies — it's plain HTML/CSS/JS. Your data is
stored in the browser (`localStorage`) and can be exported to CSV at any time.

## Quick start

Open `index.html` in a browser (double-click it, or serve the folder with any
static file server). It loads with sample data so you can see how it works, then
you can clear that out and drop in your own.

To host it so you can reach it from anywhere:

1. Push this repo to GitHub (already set up).
2. In the repo settings, enable **GitHub Pages** for the branch/folder this lives in.
3. Visit the published URL — your data stays local to whatever browser you use it in.

## How risk is calculated

For every **open** deal in the Pipeline (any stage except `Closed Won` /
`Closed Lost`), the dashboard looks at:

- **Days since last contact** — the most recent of the deal's `last_activity_date`
  or any meeting note logged for that company.
  - No contact ever → elevated risk
  - \>14 days silent → moderate risk
  - \>30 days silent → high risk
- **Expected close date** — if it's in the past and the deal isn't closed, that adds risk.
- **Follow-ups** — an overdue follow-up task adds risk; having *no* follow-up
  scheduled at all also adds risk (nothing is being tracked to move the deal forward).
- **Deal value** — among your open deals, ones in the top 25% by value get bumped
  up one risk level when they already show any risk signal, since a stalled
  big deal deserves more attention than a stalled small one.

These combine into a 0–100+ score, mapped to four levels: **On track**, **Watch**,
**At risk**, **Critical**. Each row also gets a plain-English "why" and a suggested
**next move** (e.g. "Re-engage now — 34 days silent", "Complete overdue action:
send revised proposal", "Call to confirm the proposal was received").

The logic lives in `computeRisk()` in `app.js` — thresholds are easy to tune there
if your sales cycle is faster/slower than the defaults assume.

## Data model

Everything links by **company name** (case-insensitive), so keep that column
consistent across your files. Each dataset has its own tab in the "Your data"
section at the bottom of the dashboard, where you can upload a CSV, paste CSV
text, edit rows inline, add rows, or download the current data back out as CSV.

### Prospects (`prospects`)
Pre-pipeline leads, not yet a tracked deal.
`company, contact_name, email, phone, source, status, created_date, notes`

### Pipeline (`pipeline`)
Your tracked deals — this is what risk is calculated against.
`id, company, contact_name, stage, deal_value, probability, expected_close_date, last_activity_date, owner, created_date`

Stage is free text but the dashboard treats `Closed Won` and `Closed Lost`
specially (they're excluded from risk). Suggested stages: `New, Contacted,
Qualified, Proposal Sent, Negotiation, Closed Won, Closed Lost`.

### Meeting Notes (`notes`)
`id, company, date, attendees, notes, next_steps`

The most recent note date per company counts toward "last contact," alongside
the pipeline row's own `last_activity_date`.

### Follow-Ups (`followups`) — the follow-up file
`id, company, action, due_date, priority, status, created_date, completed_date`

This is the file the dashboard is built to keep current: it's the record of what
you said you'd do next for each deal. Add follow-ups either from the form under
the Follow-ups panel, or with the **"+ Follow-up"** button on any row in the risk
table (pre-fills the company and suggested action). Mark them done as you
complete them — overdue, undone follow-ups are one of the strongest risk signals
on the board.

Sample starter files matching this schema are in `data/*.sample.csv` if you want
a template to fill in outside the browser and then upload.

## Notes on the data

- Data lives in `localStorage`, scoped to the browser/device you're using. It is
  **not** synced between devices — use "Download CSV" on each tab regularly to
  back up your data, and re-upload it on another device if needed.
- "Load sample data" (top right) resets all four datasets to the bundled example
  data — useful to see the dashboard's behavior or start over.
- "Clear all data" wipes everything in this browser.
