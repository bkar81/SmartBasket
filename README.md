# Smart Basket™ — Your Shopping Companion

**Developed by B.Y.K · Version 1.5.0**

Smart Basket makes shopping lists and vendor bills for fruits and vegetables. It is free and private and works offline: no login, no ads, no tracking, and all data stays on your device.

**Open the app:** https://bkar81.github.io/SmartBasket/

## Highlights
- 119 fruits and vegetables with pictures, in nine groups (Vegetables, Gourds, Roots & tubers, Greens, Beans & peas, Herbs & spices, Fruits, Bananas, Mangoes).
- Names in **English, Tamil, Thanglish, Hindi and Hinglish**. Search works in any of them (tomato, தக்காளி, thakkali, टमाटर, tamatar). You can add your own name sets, for example “Vendor 1”.
- **Shopping list** (no prices; tick items as you buy) or **Vendor bill** (rate, amount, discount, delivery, total).
- Quantities: quick 100 g – 2 kg buttons or any amount (580 g, 1.017 kg); kg, g, piece, dozen, bunch, packet or your own unit. Rates per kg or per piece/dozen/bunch/packet. Totals are calculated in exact paise.
- **Notepad toolbar** (1.4.0): formatting shows live while typing. Tick box, ★ Must, Section heading, line Colour, Mark (highlight), List numbering, Undo, Insert (½ ¼ ¾ ₹ kg date), View (finished page) and Page (paper, paper colour, pen colour, text size, date, star colour, signature) — all on the note screen, acting on the current or selected lines.
- **Write a note**: type or paste anything — a list in any language (½ kilo, 1 kg, தக்காளி), a medicine list, or a message. Each line becomes a line on the notebook page, long lines wrap, and it pages and shares like a list. A note has its own typed heading, pen colour, ruled/plain/squared/margin paper in white, cream or yellow, optional 1. 2. 3. or • numbering, three text sizes, highlighted lines (start with *), tick boxes ([ ] / [x]), a signature line, quick ½ ¼ ¾ ₹ kg and date buttons, a live page view while typing, and templates.
- **★ Pro mode** for lists: make your own groups (Sambar, Guests, Festival…) printed as headings, each in its own pen colour; mark items **Must buy** to print them with a dark-red ★ (star colour selectable) and a key line explaining it; **Must buy on top** sorts them first inside each group. Notes have the same in a notepad toolbar. Simple lists are unchanged.
- Realistic **pen colours** (dark blue, blue, black, red, green, violet, maroon) for notes and for the handwritten list styles.
- Handwritten **Notebook** bill in Font 1 (BKHand Bold) or Font 2 (BKHand Compact Bold), plus Classic Green, Premium Ivory, Modern White, Pastel Pink and Elegant Dark.
- A heading you write yourself: a colourful title plus any lines (name, address, phone), optional date, footer and logo.
- Share as an image to WhatsApp, or download PNG, JPEG, PDF or CSV. Long lists split into pages, and the heading repeats on every page.
- Saved lists, templates and history. Send a list to family as a file they can import.
- Add or edit items and pictures. Full backup and restore.
- Dark and light themes.

## Install on your phone
1. Open https://bkar81.github.io/SmartBasket/ in **Chrome** (Android) or **Safari** (iPhone).
2. Android: **⋮ → Install app**. iPhone: **Share → Add to Home Screen**.
3. Open it once while online. After that it works with no internet.

## Use without installing
`index.html` is completely self-contained: the code, all 119 pictures, the logo and the fonts are inside it. Download it and open it in a browser on a PC or phone, and it works with no other files. In this mode the lists are saved in that browser only, and the app cannot be installed.

## Repository
| File | Purpose |
|---|---|
| `index.html` | The whole app (single file) |
| `manifest.json`, `service-worker.js` | Installation and offline use |
| `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` | App icons |
| `readme.html`, `privacy.html`, `terms.html` | User guide, privacy policy and terms (also inside the app under About) |
| `source/` | Editable source: `app.js`, `export.js`, `style.css`, `catalog.json` (items, names, pictures), `logo.webp`, `fonts/`, and `build.py`, which rebuilds `index.html` |
| `TEST-REPORT.md` | What was tested for this release |

### Making a new release
1. Edit files in `source/` (for example item names in `catalog.json`).
2. Run `python source/build.py` to regenerate `index.html`.
3. Raise `APP_VERSION` in `source/app.js` and `VERSION` in `service-worker.js`.
4. Commit. Installed apps pick up the update from **About → Check for updates**.

## Credits
Smart Basket™, its artwork and item pictures, and the BKHand fonts © B.Y.K. Noto Sans Tamil and Noto Sans Devanagari © Google, SIL Open Font License 1.1 (`source/fonts/OFL-NotoSans.txt`). All rights reserved unless a licence file says otherwise.
