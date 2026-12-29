# 6510 and C64 reference

A living record of the 6510 assembly Rich has learnt so far. It is deliberately not a complete manual.

Live site: https://rickbr0wn.github.io/c64-reference/

## Rules

- **Only add what Rich says they have covered.** Do not fill gaps with related instructions, modes or registers. Offer them in chat instead.
- **Adding content means editing `data/` only.** Change `js/`, `css/` or `index.html` only when new content cannot be shown by an existing renderer, or when asked for a design change. Never restyle or restructure the site as part of a content update.
- No frameworks, dependencies, build step or web fonts. Scripts are classic `<script>` files, not modules, so `index.html` also works when opened straight from disk.
- British English. Never use em dashes. Define a term the first time it appears.
- Check hardware facts (cycles, flags, addresses) against a trusted 6502 or C64 source, not memory alone.
- Code samples use Kick Assembler style: lower-case instructions, `label:`, `//` comments.

## Layout

| Path | Purpose |
| --- | --- |
| `data/sections.js` | Page order, headings and introductions. Drives the sidebar. |
| `data/*.js` | One collection per file, such as `C64.instructions`. |
| `js/asm.js` | Colours assembly code and looks up each line's cycles. |
| `js/search.js` | Builds the search index from the data. |
| `js/render.js` | One renderer per collection, in `renderers`. |
| `js/palette.js` | The clickable colour palette. |
| `js/app.js` | Assembles the page, sidebar, search and changelog. |
| `tests/check.mjs` | Validates data and runs the code samples in a tiny 6510 simulator. |
| `tests/opcodes.mjs` | Official sizes, cycles and flags that instructions are checked against. |
| `tools/` | Turns an entry pasted into the "New entry" issue form into a pull request. |
| `docs/chatgpt.md` | The entry format, written for ChatGPT. |

Each data file adds to the global `C64` object. A section's `shows` names a collection, which also picks its renderer.

Every item needs a unique `id` (its link target), a `title` and a `summary`. `name` is an optional longer title. Search reads every field of every item, so new content is searchable with no extra work. In text fields, backticks mark code.

## Adding content

Every content change also needs a new entry at the top of `data/changelog.js`. The "last updated" date comes from that entry.

**Instruction:** copy a similar entry in `data/instructions.js`. `section` must match a section `id`. List only the `forms` (addressing modes) covered. `flags` lists only flags that change, and `{}` means none. Branches also have `cyclesTaken`.

**Hardware address, flag, addressing mode, register or timing fact:** add an item to the matching file, in the same shape as its neighbours. For a hardware address that does not hold a colour, leave out `defaultColour`.

**Example:** add to `data/examples.js`. Use `code`, `points`, `table` and `strip` as needed. Cycle counts appear automatically for instructions in the data. `strip` draws one raster line for loops that change the border.

**Group of instructions:** add a section to `data/sections.js` with `shows: 'instructions'`, then point the new instructions at its `id`.

**New kind of content:** add a data file, a `<script>` tag in `index.html`, a section and a renderer in `js/render.js`. Reuse the existing helpers and styles.

**New addressing mode:** also teach `findForm` in `js/asm.js` to recognise its syntax, add its size and cycles to `tests/opcodes.mjs`, and list it in `docs/chatgpt.md`.

**If the shape of an item changes:** update `fields` in `tools/add-entry.mjs` and the table in `docs/chatgpt.md` to match.

**Entry written by ChatGPT:** with the JSON on the clipboard, `pbpaste | node tools/add-entry.mjs` adds it to `data/` without GitHub Actions. Then check and publish as below.

## Checking and publishing

1. Run `node tests/check.mjs`. If a code sample uses a new instruction, add it to the simulator in that file.
2. Look at the page: `python3 -m http.server`, then open it at desktop and phone widths.
3. Open a pull request. GitHub Pages publishes the root of `main` when it is merged, with no custom workflow. Changes can take a minute or two to appear, and browsers may cache files for 10 minutes.
