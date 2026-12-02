# Wedding Invitation — Digital Template

A premium, scroll-driven wedding invitation. One HTML page, one JSON data file.
Change the JSON and the whole invitation (names, dates, venues, events, photos,
music, RSVP) updates — no HTML editing needed.

```
Wedding-Invitation/
│
├── index.html            the invitation layout (no content to edit here)
├── data/
│   └── invitation.json   ← EDIT THIS: every word, date, link and toggle
├── js/
│   └── invitation.js     renders the JSON + animations/interactions
├── assets/
│   ├── css/styles.css    design, fonts, animations (edit colours at the top)
│   ├── images/           photos, backgrounds, envelope, favicon
│   ├── videos/           optional (this design uses photos + music, no video)
│   ├── music/            background music (wedding.mp3)
│   └── fonts/            self-hosted Cormorant Garamond, Manrope, Noto Serif Tamil
└── README.md
```

---

## 1. Run it locally

The page loads `data/invitation.json` with `fetch()`, so it must be served over
HTTP (opening `index.html` by double-click will show a data-loading warning).

Any static server works:

```bash
# Node
npx serve .

# Python
python -m http.server 8080

# VS Code: right-click index.html → "Open with Live Server"
```

Then open <http://localhost:8080>.

---

## 2. Edit the content

Open **`data/invitation.json`**. Every key is optional — leave a value out and
the built-in text stays. Use `<br>` for line breaks, `<em>…</em>` for the gold
italic accent, and `&amp;` for a literal ampersand inside HTML text.

### Couple & hero

| Key | Example |
| --- | --- |
| `couple.brideName` / `groomName` | `Harshinee` / `Raghavender` — the big hero names |
| `couple.brideShortName` / `groomShortName` | `Harsha` / `Raghav` — envelope, footer, calendar titles |
| `couple.brideFullName` / `groomFullName` | `S. Harshinee` / `R. Durai Raghavender` |
| `couple.brideQualification` / `groomQualification` | degrees under each name |
| `couple.monogramBride` / `monogramGroom` | `H` / `R` — seal, envelope, header, favicon |
| `couple.tagline` | `TOGETHER, A BRIGHTER FOREVER` |
| `couple.introEyebrow`, `introClosing` | envelope card copy |
| `couple.heroEyebrow`, `heroScript`, `heroNoteLeft/Right` | hero ornaments (`<br>` allowed) |
| `couple.formalPreface`, `memoryLine` | formal invitation paragraphs |

### Wedding day, venue & families

| Key | Meaning |
| --- | --- |
| `wedding.date` | ISO date `YYYY-MM-DD` — drives `<time>`, calendars, weekday-sensitive copy |
| `wedding.displayDate`, `displayDateDots`, `displayDateShort` | how the date is printed |
| `wedding.day`, `dayNumber`, `month`, `monthIndex`, `year` | weekday + scratch card + big date lockups |
| `wedding.city` | hero + envelope city |
| `wedding.countdownEnabled` | show/hide the “FOREVER BEGAN ON” block |
| `venue.*` | name, address, Google Maps link, optional `mapEmbedUrl` |
| `venue.dates[]` | small `12 Sep / RECEPTION` pairs |
| `families.*` | parents lines on the formal invitation + side notes |

### Sections you can switch on/off

```json
"settings": {
  "showCountdown": true,
  "showEvents": true,
  "showStory": true,
  "showScratchDate": true,
  "showCampusStory": true,
  "showChennaiReception": true,
  "showRSVP": true,
  "showMusic": true,
  "showFamilyDetails": true,
  "showMap": false,
  "showGallery": false
}
```

Each content block also has its own `"enabled": true` flag
(`reception`, `weddingCelebration`, `saveTheDate`, `story`, `campusStory`,
`scratchDate`, `chennaiReception`, `rsvp`).

### Events & schedule rows

`reception.schedule` and `weddingCelebration.schedule` are lists:

```json
{ "icon": "dinner", "time": "From 7:00 PM onwards", "title": "Dinner",
  "note": "Vegetarian · Buffet &amp; Traditional Serving" }
```

Supported `icon` values: `dj`, `concert`, `dinner`, `breakfast`,
`muhurtham`, `lunch`. Add or remove rows freely — the timeline grows with them.

### Calendar highlights

`saveTheDate.highlights` marks days in the month grid and writes the legend:

```json
{ "day": 13, "label": "Wedding", "legend": "Wedding" }
```

The day matching `wedding.dayNumber` automatically gets the hand-drawn circle.
“Add to Google Calendar” buttons build their links from these dates, so no
manual calendar URLs are needed.

### Photos & music

Replace files in `assets/images/` (keep the same filenames) **or** point the
JSON at new filenames:

* `media.heroImage` (+ optional `heroImageSrcSet`, `heroImageSizes`)
* `media.introImage`, `media.introImageDesktop` — envelope artwork
* `media.campusImage`, `media.scratchImage`, `media.formalImage` — section art
* `story.chapters[].image` — the three polaroids
* `media.backgroundMusic` — background track (leave `""` to disable)
* `media.heroImageAlt`, etc. — alt text for accessibility

Recommended: portrait photos ≥ 1000 px wide, WebP or JPG. Music autoplays after
the guest taps the wax seal (mobile browsers block autoplay before a tap) and
can be paused with the gold music button.

### RSVP

```json
"rsvp": {
  "method": "whatsapp",
  "endpoint": "",
  "thankYouTitle": "Thank you!",
  "thankYouMessage": "Your RSVP has reached us…",
  "declineThankYouMessage": "Thank you for letting us know…"
}
```

* `"whatsapp"` — opens WhatsApp with the guest’s reply pre-filled, sent to
  `contact.whatsappNumber`. Works with no backend.
* `"endpoint"` — POSTs JSON `{guestName, attendance, message, submittedAt}` to
  `rsvp.endpoint` (Google Apps Script, Formspree, Netlify function, etc.).
* `"local"` — shows the thank-you message only (demo mode).

### Contact & footer

`contact.whatsappNumber`, `contact.groomPhone`, `contact.bridePhone`,
`footer.coupleLine`, `footer.dateLine`, `footer.creditName`, `footer.ctaUrl`.

---

## 3. Colours & type

All design tokens live at the top of `assets/css/styles.css`:

```css
--wine: #4a071b;  --wine-deep: #26030e;  --gold: #c6a15b;
--ivory: #f7f0e4; --muted: #82796f;
```

Fonts are self-hosted in `assets/fonts/` — no Google Fonts request, works
offline.

---

## 4. Deploy

Upload the whole folder to any static host: Netlify, Vercel, GitHub Pages,
Cloudflare Pages, cPanel, S3. No build step, no server code. Keep the folder
structure so `data/`, `js/` and `assets/` resolve.

> Note: if you host on Netlify and want Netlify Forms, set
> `rsvp.method` to `endpoint` and point it at your form handler.

---

## 5. What guests can do

* Tap the wax seal → envelope opens, music starts
* Scroll-triggered reveals on every section
* Scratch the gold card (or press the button) to reveal the wedding date
* Save events to Google Calendar
* Open the venue in Google Maps
* Send an RSVP with a personal note (500-character counter)
* Pause/resume music from the floating button
