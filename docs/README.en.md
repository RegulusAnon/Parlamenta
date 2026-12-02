# Parlamenta — Fictional parliamentary wikibox builder

[Português](../README.md) · **English** · [Русский](README.ru.md) · [Français](README.fr.md) · [Español](README.es.md)

![Browser editor preview](screenshot.png)

**A self-contained, multilingual, static editor** for fictional parliament, senate, assembly and council compositions, with styling inspired by Wikipedia infoboxes. Independent project; not affiliated with Wikipedia or the Wikimedia Foundation.

## New in v3: one dot per parliamentary seat

The hemicycle now draws **exactly one colored circle per seat**, with a total in the center, an optional structure summary with root-group subtotals, and a seat legend. Select **Diagram → Hemicycle** (or **Both**), then adjust rows (0 = automatic), dot radius, grouping order, total, summary and legend in **Hemicycle projection**. All changes appear live.

Select **594-seat example** to load the fictional Congress of Lyria: **81 seats in the Senate** plus **513 seats in the Federal Chamber**, totaling **594 individual dots**. Use **Download PNG** for the entire infobox, or **Hemicycle-only PNG** for just the chart, both generated offline at **3×**. An independent sample is available at `examples/lyria-594.json`.

The chart is generated locally as SVG without external dependencies and supports **up to 20,000 individual seats**. Above that threshold, the proportional bar is shown to avoid memory or performance issues. Increase box width for large chambers. All settings are saved in JSON and the browser.

## Run locally

1. Download/clone this repository.
2. Open `index.html` in Chrome, Firefox, Edge, or Safari.
3. Edit parties, groups, seats, colors, names, acronyms and alignments. The preview updates immediately.

**No server, Node, npm, Python, installation, or network connection is required.** Choose any of five languages: Portuguese, English, Russian, French, and Spanish.

## Deploy to GitHub Pages

1. Create a GitHub repository, e.g. `parlamenta-fictional-wikibox`.
2. Upload the **unzipped project files** with `index.html` and `assets/` in the repository root (GitHub: **Add file → Upload files**), or use Git:
   ```bash
   git clone https://github.com/YOUR_USERNAME/parlamenta-fictional-wikibox.git
   cd parlamenta-fictional-wikibox
   # Copy the project files into this folder if needed
   git add .
   git commit -m "Add fictional parliament editor"
   git push -u origin main
   ```
3. Open your repository's **Settings → Pages**.
4. Under **Build and deployment → Source**, choose **Deploy from a branch**.
5. Select **main** and **/(root)** and press **Save**.
6. Your site will appear at `https://YOUR_USERNAME.github.io/parlamenta-fictional-wikibox/` once deployment completes.

No backend, Actions workflow, tokens, or external APIs are needed. `.nojekyll` is included.

## Features

- Unlimited-in-practice editable parties, federations, coalitions, parliamentary blocs and independents, nested to multiple levels.
- Name, acronym, HEX/color picker, own seats, political alignment and parent group; add/remove/reorder/collapse items.
- Government, opposition, independents, other, and inherited alignment.
- Live display modes: full hierarchy, parties, top-level groups and alignment totals.
- Proportional seat bar, hemicycle with individual seats (up to 20,000), or both; proportional bar works at all sizes.
- Accurate aggregation: a parent with children displays their sum rather than double-counting its original seats; a leaf group can have its own seats. Optional official total displays vacancies.
- Local autosave, JSON upload/download, standalone HTML/CSS, Canvas PNG (subject to browser limits), MediaWiki `wikitable` source and HTML clipboard copy.
- Mobile-friendly design, five fully translated UI languages, MIT license.

## Fictional examples

**Aurora Federation Assembly** (default): Pact of Aurora 130 seats, Renewal Front 94 seats and Free Bench 16 seats: 240 total. Demonstrates bloc → coalition → federation → party nesting.

**Nereida Republic Council**: import `examples/nereida.json` using **Import JSON**.

Seats for groups with children are **calculated**; adding the first child resets its parent's direct seats to zero. The parent selector prevents ancestry cycles. Imported JSON is validated and repaired before rendering.

## Exports and Wikipedia compatibility

**Wikipedia-style theme:** default `#f8f9fa` background, `#a2a9b1` border, `#cccccc` bar track, `#aaa` bar outline, and a ~`22em` box (adjustable). The header color and individual bar width (default `100px`) are editable. PNG export uses the *same HTML and CSS as the live preview*, rasterized locally at 3× via SVG/Canvas with a native Canvas fallback. No network or external dependencies. Browser canvas limits apply to very large exports.



**JSON** restores the full edit state and language. **HTML** is a complete, portable styled page that works in ordinary websites. **PNG** is drawn entirely offline in Canvas. **Wikitext** produces an editable MediaWiki table. Wikipedia articles do **not** accept arbitrary pasted HTML, CSS or JavaScript, and the exported wikitable is **not** an official Wikipedia template. Check your destination wiki's rules before publishing. Extremely large boxes may exceed the browser’s Canvas memory limits; use HTML export if necessary.

## Development and privacy

JavaScript source: `assets/core.js` (data and charts), `assets/app.js` (UI), `assets/export.js` (exports), `assets/i18n.js` (translations). Editor stylesheet: `assets/style.css`; no third-party dependencies. Optional developer test: `node tests/core.test.js` (Node is not needed by users). Data is stored on your own device using `localStorage`, not transmitted to external servers.

Licensed under **MIT**. Wikimedia/Wikipedia names and trademarks are not used as this project's identity. This tool is intended only for hypothetical or fictional scenarios.

**Powered by Patheon Team**
