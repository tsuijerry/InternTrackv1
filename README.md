# InternTrack

A clean, minimal internship tracker for UK university students applying to finance, consulting, and related roles across the UK, US, and Hong Kong.

**Live data from a Google Sheet → no backend, free to host on GitHub Pages.**

---

## Quick start

### 1. Set up your Google Sheet

1. Go to [sheets.new](https://sheets.new) and create a new spreadsheet.
2. In row 1, add these **exact** column headers (column order doesn't matter, but spelling does):

   ```
   Company | Logo URL | Sector | Region | Role Type | Status | Opening Date | Deadline | Application Link | Notes
   ```

3. Add your internship listings. Valid values:
   - **Sector**: `IBD` / `S&T` / `Asset Management` / `Consulting` / `Other`
   - **Region**: `UK` / `US` / `HK`
   - **Role Type**: `Summer Internship` / `Off-cycle` / `Graduate Role`
   - **Status**: `Open` / `Closed` / `Rolling`
   - **Opening Date / Deadline**: `DD/MM/YYYY` format, or `Rolling` for Deadline
   - **Logo URL**: use `https://logo.clearbit.com/{domain}` (e.g. `https://logo.clearbit.com/goldmansachs.com`)

4. Publish the sheet as CSV:
   - **File → Share → Publish to web**
   - Set "Entire document" and format to **Comma-separated values (.csv)**
   - Click **Publish** and copy the URL (looks like `https://docs.google.com/spreadsheets/d/…/pub?output=csv`)

### 2. Wire the sheet URL into the site

Open `app.js` and replace the placeholder at the very top:

```js
const SHEET_CSV_URL = 'REPLACE_WITH_YOUR_SHEET_CSV_URL';
```

Paste your CSV URL between the quotes. Save.

### 3. (Optional) Add a "Submit a listing" button

Create a Google Form with the same fields, copy its URL, and replace:

```js
const FORM_URL = 'REPLACE_WITH_YOUR_GOOGLE_FORM_URL';
```

The button appears in the header automatically once this is filled in.

### 4. Test locally

Open `index.html` directly in a browser (drag it into Chrome/Safari). The table loads from your live sheet. No server needed.

---

## Deploy to GitHub Pages (free)

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/interntrack.git
git push -u origin main
```

Then in your GitHub repo: **Settings → Pages → Source: Deploy from branch → main / (root) → Save**.

Your site will be live at `https://YOUR_USERNAME.github.io/interntrack/` within a minute or two.

---

## Keeping data fresh

Just edit your Google Sheet — changes appear on the site the next time anyone loads the page. No rebuilds, no deploys.

---

## File structure

```
InternTrackv1/
├── index.html    ← page structure and filter bar
├── styles.css    ← all visual design
├── app.js        ← data fetching, filtering, rendering
└── README.md
```

---

## Deadline colour coding

| Colour | Meaning |
|--------|---------|
| Red    | Deadline passed, or within 7 days |
| Amber  | Deadline within 8–14 days |
| None   | More than 14 days away, or Rolling |
