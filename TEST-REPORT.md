# Smart Basket™ 1.5.0 — test report

Tested on 13 Dec 2026 in Chromium (Playwright) with a phone-size screen (400×860), in two ways: served over HTTP as GitHub Pages serves it, and opened directly as a single `index.html` file. These are real results from automated runs; they do not replace a check on real phones.

| Area | Check | Result |
|---|---|---|
| Single file | `index.html` opened directly (file://): all 119 pictures, logo, fonts, bills and exports work with no other files; data survives reload | Pass |
| Web app | Served over HTTP: service worker installs; app and pictures load with the network switched off | Pass |
| Catalogue | 119 items in 9 groups; names in English, Tamil, Thanglish, Hindi, Hinglish; search finds “thakkali”, “aloo”, “bhindi”, “nungu”, “vazhakkai” | Pass |
| Bill maths | 1.017 kg × ₹84 = ₹85.43; 580 g × ₹138 = ₹80.04; 5 pieces × ₹5 = ₹25; total ₹305.47 | Pass |
| Notebook bill | Text on ruled lines, pictures on the left, “Half Kilo / 1 Kilo 17 gm / 5 Nos / 1 Bunch / 1 Dozen”; shopping list shows no prices or total | Pass |
| Tamil / Hindi | Bills drawn in Tamil and Hindi script with correct letter shaping | Pass |
| Exports | PNG, PDF and CSV downloaded and checked; the PDF opens | Pass |
| Sharing lists | A list file made in the standalone file imports into the web app with its items | Pass |
| Backup | Full backup export works (pictures are built in, so backups stay small) | Pass |
| Upgrade from test builds | Older saved data moves to the final catalogue. Items still used in saved lists are kept, unused old items are removed, and favourites, rates and custom names are kept. Telugu/Malayalam names are removed; the name setting falls back to English | Pass |
| Write a note (1.1.0) | Typed/pasted Tamil, English and Hindi lines, a blank line, a long passage (wraps onto following lines) and a very long word (broken at the edge); 18 lines per page → 2 pages, heading repeated, “Page 1 of 2”; Notebook and Classic Green styles; PDF and CSV; saved, reloaded, shared as a file and imported into the standalone file; picking produce while a note is open starts a new shopping list | Pass |
| Note extras (1.2.0) | Typed heading “Medicines” printed on top (no list heading); date on/off; ink colours; ruled, squared and margin paper; cream paper; 1. 2. 3. and • numbering with hanging indent on wrapped lines; * highlight; [ ] and [x] tick boxes; signature on the last page; Large text; live page view updates while typing; ½/¼/₹/date quick inserts at the cursor; Use as template → offered when starting a new note; settings saved and restored after reload | Pass |
| Pen colours on lists (1.2.0) | Notebook vendor bill drawn in violet, red and blue; Pen colour on the Preview screen and in Settings → Bill design | Pass |
| Pro mode (1.3.0) | Groups made in My groups (Sambar, Guests), items assigned from the item sheet, must-buy switch; Basket shows items by group with ★ Must tags; image shows coloured group headings, “Others”, ★ in dark red, Must buy on top inside each group, key line; 5 per page splits into 2 pages with “Guests (contd.)”; note with # Vegetables / # Fruits / # Medicines sections in their own colours and ! lines starred | Pass |
| Notepad toolbar (1.4.0) | Typed lines and used Section, Must, Colour (red section), Tick, Mark, List numbering, Insert ½ and kg, Undo; Enter keeps tick boxes and colour, not the star; Enter on an empty tick line ends the checklist; tapping a box ticks it; pasting 3 lines splits them (a pasted “#…” stays plain text); View and Page panel; output page matches the editor; notes from 1.2/1.3 with # ! [ ] * marks open formatted | Pass |
| 1.5.0 | Tick boxes on the shared page drawn in their line's colour (red section, green line, plain); ticked lines stay coloured (faded) in the notepad; “Developed by B.Y.K” on the About page and B.Y.K in guide, privacy, terms, README and manifest | Pass |
| Earlier checks (beta, same code) | Pagination (12 + 7, no “Page 1 of 1”), six bill styles, light/dark themes, saved lists, templates, history, import safety (ID clashes, unsafe SVG removed), CSV formula protection, back button | Pass |

## Not tested here
- Real Android Chrome and iPhone Safari: installing, the WhatsApp share sheet, and downloads on iOS.
- Storage-limit behaviour with many large custom pictures.

## Known limitations
- 11 Hindi names for South Indian greens and yams use the nearest common name and are marked “Check Hindi” in Settings → Products.
- PDF pages are images, so their text cannot be selected or searched.
- When `index.html` is opened directly as a file, lists stay in that browser and the app cannot be installed.
