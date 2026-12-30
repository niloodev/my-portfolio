---
name: niloo.dev
description: Ezequiel Nilo's portfolio as a retro desktop with windows, built on @niloodev/frog-ui 0.4.0 with the green accent.
colors:
  accent: "#4ee98a"
  accent-on: "#04160c"
  accent-dim: "#309056"
  surface-sunken: "#090b0f"
  surface-app: "#0c0e12"
  surface-card: "#14171d"
  surface-raised: "#1b1f27"
  surface-well: "#232833"
  text-strong: "#e8ecf1"
  text-body: "#9aa4b2"
  text-dim: "#8791a1"
  border: "#2a3039"
  border-strong: "#3a414d"
  link: "#5cc8e8"
  danger: "#ff6b6b"
  # only inside /notes (Field Notes)
  kind-article: "#e16bd0"
  kind-note: "#f5c451"
  kind-ship: "#5cc8e8"
  pond-azure: "#4d8bff"
typography:
  display:
    fontFamily: "VT323, Frog Pixel Fallback, monospace"
    fontSize: "clamp(2.75rem, 6.4vw, 13rem)"
    lineHeight: 0.86
  headline:
    fontFamily: "VT323, Frog Pixel Fallback, monospace"
    fontSize: "clamp(1.875rem, 2.6vw, 2.75rem)"
    lineHeight: 1.05
  numeral:
    fontFamily: "VT323, Frog Pixel Fallback, monospace"
    fontSize: "1.5rem"
    fontFeature: "tnum"
  body:
    fontFamily: "JetBrains Mono, Frog Mono Fallback, ui-monospace, monospace"
    fontSize: "0.875rem"
    lineHeight: 1.65
  small:
    fontFamily: "JetBrains Mono, Frog Mono Fallback, ui-monospace, monospace"
    fontSize: "0.8125rem"
    lineHeight: 1.3
  meta:
    fontFamily: "JetBrains Mono, Frog Mono Fallback, ui-monospace, monospace"
    fontSize: "0.75rem"
  label:
    fontFamily: "Silkscreen, Frog Label Fallback, monospace"
    fontSize: "0.6875rem"
    letterSpacing: "0.08em"
rounded:
  sm: "3px"
  md: "5px"
  lg: "8px"
spacing:
  menubar: "40px"
  taskbar: "48px"
  gap: "16px"
  gap-tablet: "10px"
  gap-phone: "8px"
  icon-rail: "104px"
  overlap: "40px"
  cascade: "32px"
  window-pad: "24px"
  window-pad-flat: "16px"
components:
  menubar:
    backgroundColor: "{colors.surface-card}"
    height: "{spacing.menubar}"
  taskbar:
    backgroundColor: "{colors.surface-card}"
    height: "{spacing.taskbar}"
  window:
    backgroundColor: "{colors.surface-card}"
    rounded: "{rounded.lg}"
    padding: "{spacing.window-pad}"
  window-title:
    textColor: "{colors.text-strong}"
    typography: "{typography.label}"
  task-tab:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text-body}"
    typography: "{typography.meta}"
    rounded: "{rounded.sm}"
    height: "30px"
    padding: "0 12px"
  task-tab-active:
    backgroundColor: "{colors.surface-well}"
    textColor: "{colors.accent}"
  phone-tab:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text-body}"
    typography: "{typography.meta}"
    rounded: "{rounded.sm}"
    height: "44px"
    padding: "0 12px"
  phone-tab-active:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.accent}"
  desktop-icon:
    textColor: "{colors.text-strong}"
    typography: "{typography.meta}"
    width: "88px"
  flow-box:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text-strong}"
    typography: "{typography.small}"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
  flow-box-gate:
    backgroundColor: "{colors.surface-well}"
    textColor: "{colors.accent}"
  report-value:
    textColor: "{colors.text-strong}"
    typography: "{typography.numeral}"
  report-value-lit:
    textColor: "{colors.accent}"
  tree-item-active:
    backgroundColor: "{colors.surface-well}"
    textColor: "{colors.accent}"
    rounded: "{rounded.sm}"
    padding: "8px"
---

# Design System: niloo.dev

> **Established world: @niloodev/frog-ui 0.4.0.** The system source is `frog-ui/docs/DESIGN.md` and `frog-ui/HANDBOOK.md`: palette, materials (key, well, panel, LED, phosphor, screen), the type families and their recipes, focus, the flush title bar and the accessibility floor all live there and are not restated here. This file records only what the portfolio adds on top of the package or constrains in it. Where this file is silent, the package wins.
>
> Derived from the built prototype (`design/prototype/index.html`, `app.js`, `visuals.js`), captures in `design/rounds/v7/` and `.impeccable/review/`. Product truth: `PRODUCT.md`. Stage and motion contract with measured timings: `design/STAGE.md`. Navigation study: `design/NAV-STUDY.md`. Visuals study: `design/VISUALS-STUDY.md`. The owner's decisions, in Portuguese, are kept verbatim in the **Decisions log** at the end; where an older entry there disagrees with the sections above it, the sections above describe what was built.

## Overview

**Creative North Star: "The Retro Desktop"**

Every screen of the site is a desk on an old computer. A menu bar across the top lists the pages, a task bar across the bottom lists the screens of the current page, and the content lives in real windows that power on one by one like CRT tubes, can be brought to the front, dragged, shaded and closed, and all go home when the screen changes. Scrolling does not slide a long page: one gesture switches to the next desk.

The interface is the signature and the content is the proof. Each window is a file (`the-problem.md`, `what-i-did/`, `approval.svg`, `numbers.csv`, `next.md`), and each visual is a window that sits on the desk of the section it proves, carrying a number or a decision that is already in the copy. Everything else stays quiet around the switch: one phosphor accent, panel material from the package, no mascot, no frog.

The world rejects what the owner rejected in v1 and v2: a gray, dry, generic scrolling page, a dashboard of decorative charts, a commit-log structure, dots and a fixed prompt as navigation.

**Key Characteristics:**
- Three layers, three roles: menu bar = pages, task bar = screens, desktop icons = shortcuts on the home only.
- Real windows with `_ □ ×` on desktop pointers; one window at a time with attached tabs on phones.
- Desks fit the viewport without scrolling a few lines: scale to a reading floor, flatten the cascade, then let only long windows scroll.
- Visuals are files on the desk, built only from figures in the copy, with one lit value.
- One CRT power-on per window per screen entry, capped stagger, hard cuts under reduced motion.

## Colors

One phosphor green on frog-ui's blue-black surfaces; everything that is not the accent is a package neutral.

### Primary
- **Phosphor Green** (#4ee98a, frog-ui `green`, set by `data-accent="green"` on the root): the only accent. Fills the primary buttons (the next-case button in `next.md` and in the tray), the hero name with its glow, the lit report value, the active tab text, the gate step of a flow, the active folder entry and the file icons in folder windows. Its dimmed step (`accent-dim`, the package's 62% mix with black) only draws borders of lit things: active tab, gate box, active tree item, phone tab underline.

### Secondary
- **Link Cyan** (#5cc8e8, the package `link`): links only. It is the site's second hue and never decorates.

### Neutral
- **Card** (#14171d): window bodies, menu bar and task bar under the package panel sheen.
- **Raised** (#1b1f27) and **Well** (#232833): one step up for hover and resting tabs and flow boxes; the well marks the current item (active tab, gate box, open folder entry, current menu, current brand).
- **Text Strong / Body / Dim** (#e8ecf1, #9aa4b2, #8791a1): headings and values, reading text, captions and meta.
- **Border / Border Strong** (#2a3039, #3a414d): table rules and file dividers; bar edges, tabs and flow boxes.
- **Danger** (#ff6b6b): errors only (terminal error lines, and the close button's hover in the flush title bar, both from the package).

### Named Rules
**The One Phosphor Rule.** Green appears where something is current, lit or decisive, never as a fill for decoration. A screen with more than one lit report value or more than one gate step is wrong. In `/notes` it still means "the current one", beside the three colors of the kinds of post.

**The Token Only Rule.** Color in the site's own CSS comes only from frog-ui custom properties; the only literal is the package's own black inside masks. No hex outside the accent definition, and no internal `.frog-*` class is styled.

**The One Hue Split Rule.** A segmented bar is one whole, so its parts are steps of the accent mixed into the well (100% down to 36%, strongest first), never rival series colors.

## Typography

**Display Font:** VT323 (pixel), for the hero name, the role line and the numbers in a report.
**Body Font:** JetBrains Mono, for everything that is read, including tabs, menus and meta.
**Label Font:** Silkscreen, for window titles only, through the package's plain title bar.

### Hierarchy
- **Display** (VT323, clamp 2.75rem to 13rem at 6.4vw, line-height 0.86, uppercase, accent with glow): the name in the hero window, nowhere else. Drops to 2.75rem on phones.
- **Headline** (VT323, clamp 1.875rem to 2.75rem at 2.6vw, line-height 1.05, text-strong, no glow): the role line under the name.
- **Section title** (package `Heading` level 2, size md): the first line inside every section window; it receives focus on a screen switch.
- **Subhead** (JetBrains Mono 500, 0.875rem, text-strong): h3 inside windows and file titles in folders.
- **Body** (JetBrains Mono, 0.875rem, line-height 1.65, text-body, max 72ch; 70ch in the hero): paragraphs and lists.
- **Small** (JetBrains Mono, 0.8125rem, line-height 1.3): flow labels, captions, file proof lines, tree items, image captions.
- **Meta** (JetBrains Mono, 0.75rem, tabular numerals where counted): tabs, clock, desktop icon labels, file meta, legends, N/M counter.
- **Numeral** (VT323, 1.5rem, tabular, right aligned): report values.
- **Label** (Silkscreen, 0.6875rem, uppercase, 0.08em tracking, text-strong): window titles.

### Named Rules
**The Window Name Rule.** A window title is a file name in Silkscreen: one to three words and at most 16 characters. Sections are `slug.md`, folders `slug/`, visuals carry their file (`flow.svg`, `numbers.csv`, `budgets.csv`, `timeline.log`). A longer slug drops stop words (EN and PT) and keeps at most three words that fit 16 characters. Task bar tabs use the section title before any colon, cut at a whole word near 24 characters, with `(1/2)` kept on split screens.

**The Reading Floor Rule.** No desk is scaled below 0.88, so 14px body text never renders under about 12px.

## Layout

**The desk.** A screen is the area between the fixed menu bar (40px) and task bar (48px), inset by the gap (16px; 10px at 860px and below; 8px on phones, where the bars grow to 44px and 52px). On the home, a 104px rail on the left holds the desktop icons and the desk starts after it. Desks are top aligned grids of columns; there is no centered box in empty space.

**Desk recipes**, chosen by the content of the section:
- **Columns by weight:** sections and their visuals are packed into up to 3 columns (2 when `next.md` takes the last column), sized by text weight; a visual sits right after the section it proves.
- **One window:** a lone section takes a wide window (max 980px unless it is a wide folder); folders with the whole desk list files in 2 columns (3 on short wide screens).
- **Parts:** a section with 3 or more titled parts becomes a folder window (460px) with a tree and a pager, and a document window (860px) that overlaps it by 40px and sits 64px lower.
- **Showcase:** project lists become image viewers in three columns (1.15fr, 1fr, 1fr; two columns below 1024px), each with the cover of the project: one of its real screenshots, the first unless the career-kb names another, cut from the top (or from the bottom, when the best part is there), and it leads to the project. In `/projects` the first cover sits under the text and the others go two per column.
- **Home hero:** 1.3fr and 1fr columns; the terminal overlaps its neighbor by 80px and rises 12px, the only overlap besides parts.

**Desk composition rules (from `buildScreens`):**
- A desk holds at most 4 windows, and a visual counts as a window. At most 3 sections share a desk; the hero shares with at most 1 and never with a section that brings visuals.
- Text budgets are set for a 1440 by 900 desk (2400 per desk, 2000 makes a section solo, 900 is a lonely section) and scale with viewport area between 0.6 and 1.3.
- A short section left alone joins a neighbor that is only text, if the joined desk stays within 4 windows.
- A long folder (6 or more entries and over 3800 weight at that scale) splits into two screens, half the entries each, lead text on the first.
- In a case, Related lives inside `next.md` and never gets a window or a screen of its own; when it would end up alone, the previous section moves down with it.

**Cascade and fit (from `fitDesk`):** each column steps down by its index times the cascade step (32px by default; when the content uses under 72% of the height, the step grows to fill it, capped at 96px). To fit, the desk first scales down to the largest value that fits, never below 0.88. If it still overflows at the floor, the cascade flattens (no step, 10px gap, 16px window padding) and the desk is fitted again. Only then do the longest windows get a capped height and scroll inside, with a fade at 86% while more remains.

**Breakpoints:** 1024px (drag and the full task bar from here up, with a fine pointer), 1180px (clock city label hides below), 860px (tablet gap, clock hides), 700px (phone).

### Named Rules
**The Flatten First Rule.** Never end a desk in a scroll of a few lines: scale, then flatten the cascade, then scroll only the windows that are really long.

**The Four Windows Rule.** Four windows per desk, visuals included. A fifth means a new screen. The one exception is the desk of an article, which is one long text with four small windows around it (see Field Notes).

## Elevation & Depth

Depth is the package's materials, not new shadows. The menu bar, task bar, windows and flow boxes use the panel material (sheen over card, panel edge). Tabs use the key material with its base, and the active tab drops 2px with no base, like a pressed key. Stacking is literal: a window comes to the front on click or focus and stays above its neighbors; dragging lifts it one more level; a maximized window covers the desk. The only glow the site adds is on the lit report value (accent glow, 10px), within the package's rule that glow marks a lit item.

## Shapes

Package radii only: 3px for tabs, tree items, flow boxes, icons and split segments; 8px for windows through `Window`. On phones the front window loses its top corners where the attached tab meets it. Long window bodies end in a soft mask fade, never a hard cut.

## Components

### Menu bar (pages)
The formal route. Fixed at the top: the **NILoo** brand (home, well background when current: `NIL` in Silkscreen with the pixel symbol for the "oo", at 2x so one pixel of it is one pixel of Silkscreen at 16 px), Work and Projects dropdowns listing every page, About, EN/PT that keeps the current screen, and the São Paulo clock in meta type. The current menu is accent text on the well. Below 700px the menus fold into one compact menu showing the current page.

### Task bar (screens)
The "where am I" layer, always in the same place. A breadcrumb path (max 30% width, last 3 parts), one tab per screen of this page (label joins the sections on that desk), the N/M counter and up and down controls in the tray; on the last screen of a case or project, the down control becomes a primary "next case" button. Tabs are keys at rest; the active tab is pressed (well, accent-dim border, accent text, 2px down). Below 1024px the tabs and path become one menu of the screens.

### Window
Character: a real window from an old desktop, not a card. The package `Window` with `titlebarProps={{ dots: false, flush: true }}`, so the title renders in Silkscreen and the `_ □ ×` controls sit flush at the right edge. Shade (`_`) hides the body; maximize (`□`) fills the desk; close (`×`) puts the window on the shelf. Shade and maximize exclude each other. Drag by the title bar only at 1024px and up with a fine pointer, clamped to the desk and scale aware. Windows whose content has its own size (photo, covers, a logo) are fixed size: `□` is disabled. The gallery is the exception: it opens over the desk. Everything resets 240ms after the screen is left.

### Shelf
Closed windows wait as small outline buttons at the bottom left of the desk, named by their file, until reopened or the screen changes. Closing moves focus to the shelf.

### Desktop icons (home only)
Shortcuts to the same destinations as the menu bar: folder, file, link, contact. Glyph in text-body and label in text-strong at rest; hover lights the glyph in the accent and puts the label on the well; keyboard focus fills the label with the accent and rings the glyph.

### Folder and parts
Folder windows list entries as files: accent file icon, title in subhead type, one proof line, meta in dim. A parts folder shows a tree of the section's parts (active item on the well with an accent-dim inset ring and accent text) and a pager (`n of N`) under the document window.

### Terminal
The home's terminal window (`Terminal: niloo:~`, prompt `niloo:~$`) accepts `help`, `whoami`, `ls`, `open`, `run`, `mcp`, `curl`, `contact`, `pt`/`en` and `clear`; it is a shortcut for explorers, never the only route.

### Gallery (`shots/`, `prints/` in Portuguese)
The photo viewer of a project page, in the first screen beside the text. From top to bottom: the print on the sunken background (16:10, at most half of the viewport, always whole, upright ones too), one or two lines that say what it shows, the meta line in dim (app version, capture date, where the data comes from, credit), a strip of small pictures (72 by 45px, the current one with the accent ring) and a pager that goes around (`2 of 6`). `□`, or a click on the print, opens it over the whole desk and Esc brings it back. `←` and `→` change the print while the focus is in the window; `↑` and `↓` still belong to the desk. The buttons never move: the longest caption sets the height. The new print is announced once (`2 of 6` and its caption). A print can have a short silent video of the same screen over it: it loops only while it is on screen, has a play/pause button in the corner of the picture, and waits for that button with reduced motion. The covers never move. The windows behind a maximized one take no focus. It keeps its print when the screen changes. On a phone the print opens the image file in a new tab, where it can be zoomed; on a phone on its side the strip hides. Without JS the small pictures grow, show their captions and link to the files. Words and dates come from the career-kb (`_data/prints.json`).

### next.md
The last window of a case or project: Related links first when present, then the next case as the primary button, then the copyable email.

### Visuals
Each visual is a window on the desk of the section it proves, tied to one decision or result in the copy; a visual tied to one part of a folder shows only while that part is open. The vocabulary, and nothing else:
- **Flow** (`*.svg`): an ordered list of panel boxes joined by the package chevron; the human or deciding step is the gate, lit with a person icon. Vertical in narrow windows, a numbered 3 column grid for 5 or more steps between 440px and 779px of window width, horizontal above.
- **File report** (`numbers.csv`): label, dotted leader, value in pixel numerals on the right, one row lit.
- **Meters** (`ProgressBar`): before and after, or value against a budget, always on the same scale; the point is lit and the others drop to neutral at 0.78 opacity.
- **Segmented bar**: one whole in up to 6 parts, one hue (see The One Hue Split Rule), the amount printed on parts of 8% or more, a legend with every amount.
- **Bars** (`BarChart` in rows): comparing magnitudes, with values and the data table.
- **Timeline** (`Timeline`): built from the bold lead-ins of the copy itself.
- **Session** (`bootstrap.log`): a recorded terminal session in the package `Terminal`, without a field. It opens the page of a project that has no screen, in the place of the gallery, and carries the version and the capture date like a print. Every line is what the tool printed; it can be an excerpt, never a rewrite, and the one lit line is the result of the checks. English in both languages.
- **Ladder** (`context.svg`): what is read first to last, each step further in; files read together share a step. A tick is ten lines, up to the ceiling of the file, all the ticks start at the same place, and the code fades out because it has none. The step read first is the lit one.
- **Explorer** (`explorer`): the folders of a real project as an editor lists them, in the order of the layers, so an import only goes down. Beside them, what someone could ask for: a request lights its files in the tree and opens one of them, with real code and the lines that would change. The suffix of a file stands out from its name, because it is the role. On a phone the requests come first and the tree opens only the way to the lit files.
- **Lanes** (`stage.svg` of tadpole-kit): who does each step, on one line of time; what happens at the same time sits side by side inside its step. One gate, like a flow.
- **Article** (`article.md`): the way to the article about the project, with its cover to the edges of the window and, in the middle of its height, the title in pixel type, the summary and the button (the cover goes on top in a narrow window). It is filled from the article itself.
- **Plan** (`upgrade.plan`): a map of blocks, one per file, like a disk tool of the time, then one row per action with its count. Only the files that a person decides on are lit, with the person icon; a deleted file is a dashed block. The map is decoration for the list below it.
- **Simulator** (`onofre.exe`): the start of the story and a button that opens the map, which takes the desk (`design/STAGE.md`). The visitor is the agent: its box is the only window of the map and the only one with the green edge. What travels over the lines is a train of bytes, amber on the way out, green when it brings something, red when it is refused; its name is written in the box of the code, never on the line. A note says that it is a made-up story. Without JS the same story is text.
- **Scene** (`devland.3d`): a picture and a permission card; after a yes it takes the desk (`design/STAGE.md`). After a no, on failure or without JS, the same story is text.

### Named Rules
**The One Layer One Role Rule.** Pages, screens and shortcuts never share a component: the menu bar is the only page navigation that is always visible, the task bar only ever lists screens of this page, and icons only appear on the home.

**The Real Print Rule.** A project is shown by the app running, never by its logo or a banner. Every print carries its capture date and version, and the caption says so when the data is a sample, the scene was staged or the image is a montage. For a project that has no screen, a recorded terminal session is the app running (Ezequiel, 2026-12-30). Lycaria no longer runs: its logo stays on its own page only, and no list shows it.

**The Install Rule.** A section with two or more blocks of commands is the action of its page: a screen of its own at the end, one command per line, each with its own copy button, and what to do next as step 2. Only the first command has the primary button, and `next.md` goes quiet beside it.

**The Proof Window Rule.** A visual exists only for a figure or decision already in the copy, cites its source sentence, and is readable as text (ordered list, values as text, bars with a table).

## Field Notes (`/notes`)

The blog: a timeline and a reading page. It is the one place of the site with color, because it is where people stay to read (the owner turned down two rounds in one green). Everything else of the desktop holds: menu bar = pages, task bar = screens, real windows named as files, the CRT power on, hard cuts under reduced motion. Code: `app/notes.css`, `components/notes/`, `hooks/useReader.ts`, `lib/pond.ts`.

- **Three kinds, three colors:** magenta an article, amber a note, cyan what shipped. The kind always has its written label and its pixel icon too (lotus, firefly, boat), so the color is never alone. Green is still only what is current: the filter, the section, the lit lily pad.
- **The timeline (`field-notes.log`):** newest first, with the day in VT323 and the place in the order of publication (`#12`, in the body font, to be read at a glance) beside every post, at every width. An article is a card with its cover; a note is whole; what shipped is one line that leads to the project. Months are divided in Silkscreen. 12 posts per screen, and the tabs are named by the months they cover. A filter makes a timeline of one kind.
- **The pond (`pond.exe`):** pixel art of a swamp at dusk on a canvas, at 4 screen pixels per pixel of art, drawn from the frog-ui tokens and mixes of them. The style belongs to the career-kb (`canais/marca/pixel-art/ESTUDO.md`). It is decoration that plays: the water answers a tap, the eyes dive and come up somewhere else, always in open water and never through a lily pad, and the fireflies follow the pointer. It runs at 140 ms a frame only while its window is in sight, and with reduced motion it is one still picture.
- **Covers:** an article always has one, a file from the career-kb: its own picture or one made there with `npm run capa`. The site never draws a cover. One made there is a lossless WebP, and that is how the site knows it is pixel art: on the reading page it takes the first whole multiple of its own grid that covers the window (`image-rendering: pixelated`, never compressed again). A photo or a screenshot goes through the image optimizer as usual.
- **The reading page:** one desk of five windows. The text (`<slug>.md`) in a column of 660 px at 15 px with 1.75 of line height (16 px on a phone), `contents.txt`, a small pond with one lily pad per section and the eyes beside the one being read, `figures/` and `next.md`. The tabs of the task bar are the sections, and move the text instead of the desk; so do the wheel over any window, the arrows, Page Up and Down, Home and End. A figure opens over the whole desk (the □ of its window) and Esc gives the desk and the focus back. A bar at the foot of the window shows how much is behind.
- **The desk fills the screen (`data-fit="fill"`):** its windows share the height by CSS and scroll inside; it is never scaled. Below 1200 px, or under 700 px of height, the pond and the sheet of figures leave first; below 1200 px the third column goes under the contents.
- **Before the first article** nothing leads to the blog: no item in the menu, no sitemap, and `noindex`.

## Motion

The measured contract lives in `design/STAGE.md`; these are the values the build uses.
- **Power on:** every window enters with the package `Reveal` CRT effect, once per screen entry. Delay is 70ms plus 55ms per window order, capped at 165ms. Entry takes 320ms on a screen switch and 560ms only on the first load of the page.
- **Power off:** 160ms ease in. A screen still powering on leaves with a cut, not an exit.
- **Hold:** a native scroll crossing (scrollbar, touch) must hold for 60ms before the screen switches; wheel gestures, keys, tabs and links switch at once. Coming back within 64ms of the power off restores the screen without a new power on.
- **Wheel:** the wheel switches screens itself, one gesture one screen, with no browser smooth scroll underneath; a 220ms pause ends a gesture; a long window scrolls inside first and only switches at its edge.
- **Quick paging:** after a cut, the next screen enters with opacity only in 120ms.
- **Reduced motion:** hard cuts, no CRT, no glitch, nothing continuous. The 60ms hold still applies.

## Phone

At 700px and below, one window at a time: the front window fills the desk and the others become a row of tabs attached above it (44px targets, the active tab joined to the window by its accent-dim underline). Window controls, the shelf, the cascade and the desktop icons are gone. Below 1024px the task bar shows one menu of the screens instead of tabs.

## Do's and Don'ts

### Do:
- **Do** set the accent with `data-accent="green"` on the root and color everything through frog-ui custom properties.
- **Do** name every window as a file of one to three words within 16 characters (`what-i-did/`, `approval.svg`).
- **Do** keep at most 4 windows per desk, visuals included, and scale no further than 0.88.
- **Do** flatten the cascade before any window scrolls.
- **Do** put Related inside `next.md` on the last screen of a case.
- **Do** light exactly one value per report and one gate per flow.
- **Do** cap the power-on stagger at 165ms and switch screens with hard cuts under reduced motion.

### Don't:
- **Don't** add a page link to the task bar or a screen to the menu bar.
- **Don't** show desktop icons outside the home.
- **Don't** let a fixed-size window (cover, logo, photo) maximize; only the gallery does.
- **Don't** use a logo, a banner or a mockup where a print of the app fits, or crop a print in the gallery.
- **Don't** draw a chart for a single number, a pie or donut, or any figure the copy does not carry.
- **Don't** color a segmented bar with rival series.
- **Don't** use the frog mark, a mascot or decorative 3D. The eyes of the symbol on the water of the pond, in `/notes`, are the brand and not a mascot: only the eyes, one pair per picture. The one 3D scene is `devland.3d`, in the frog-devland page: it demonstrates the project, loads only after a yes, and takes the colors of its labels, cards and screens from the tokens. While it runs it has the whole desk (see `design/STAGE.md`); amber marks the problems, and red the dangerous approval, as in the app.
- **Don't** use danger red for anything but errors and refusals (`onofre.exe`, and the dangerous approval of `devland.3d`), or cyan for anything but links (and what shipped, in `/notes`).
- **Don't** replay the power on when returning to the screen that is still visible.

## Decisions log

> Owner decisions recorded during the design rounds, kept verbatim in Portuguese. Later entries supersede earlier ones; the sections above describe what was built.

### Decisões do portfolio (2026-12-15)

| Tema | Decisão |
|---|---|
| Destaque | **Verde do frog-ui** (`data-accent="green"`), decisão de 2026-12-15 depois da v2; antes: Vinho `#7d2430`, que ficou para histórico abaixo |
| Destaque (histórico) | Vinho `#7d2430`: `data-accent="custom"` + `--frog-accent: #7d2430` na raiz. O pacote clareia o texto em destaque para `#ee898f` (7,92:1 no fundo, 7,36:1 no cartão); texto sobre o botão 9,69:1 |
| Limite do vinho | O vinho puro tem **1,99:1** no fundo: só em preenchimento (botão primário, LED, barra acesa, fósforo). Nunca é a única pista de estado ou foco; o anel de foco usa `accent-text` |
| Links | **Ciano**, o `--frog-link` padrão do pacote. Segundo tom do site, só em link |
| Erro | `danger` do pacote (`#ff6b6b`) fica reservado para erro; não aparece como enfeite |
| Sapo | Fora: sem `FrogMark`, sem 3D de enfeite, sem mascote. Exceção de 2026-12-24: a cena `devland.3d` do frog-devland, com o Wooglet, que é parte do app |
| Marca | `NILOO_` em pixel continua possível como marca visual; o nome da entidade no texto é "Ezequiel Nilo (niloodev)" |
| Tema | Só escuro (regra do pacote) |
| Tipos | Os do pacote: VT323 (títulos e números grandes), JetBrains Mono (tudo que se lê), Silkscreen (rótulos curtos) |
| Cor no código | Só `var(--frog-*)`. Nada de hex fora da definição do destaque. Nada de classe interna `.frog-*` |
| Movimento | `Reveal` (`crt` em painéis, `glitch` em títulos) só na entrada de tela, uma vez. O resto parado |

### Direção depois da v1 (2026-12-15, feedback do Ezequiel)
"Maduro" não é "apagado": a v1 ficou **cinza e morta**. A estética de terminal tem que estar **presente em toda tela**, não só no hero: tela de fósforo (scanlines, `GridBackground` discreto), prompt e saída de comando, cursor piscando, janelas de terminal do frog-ui, a marca acesa. Maduro continua valendo para o resto: um efeito forte por vez, nada de sapo, nada de neon gratuito.

### Direção depois da v2 (2026-12-15, feedback do Ezequiel)
- **Sensação de usar um PC antigo, uma interface**, não de ler uma página que rola. A v2 "virou um scroll genérico" e ficou seca.
- **Navegação:** a referência é o site atual. Uma tela por passo de scroll (sem precisar rolar muito), sem trilha de commits, sem pontos e sem prompt no rodapé.
- **Menos seco:** conteúdo em **janelas e cartões** do frog-ui; **imagens dos projetos**; um **terminal que aceita comando** (whoami, ls work, open onofre) para navegar.
- Destaque **verde** do frog-ui.
- Nova rodada de layouts (a estrutura "git log" saiu).

### Direção aprovada (2026-12-15)
**"Uma área de trabalho retrô com janelas"** (rodada de layouts 2, seed `f589f82c3b1a51f3`, esboço `.impeccable/mocks/decision/desktop.html`), aprovada pelo Ezequiel na v3: "esse é o caminho, só precisamos refinar bem".
- Cada tela é uma área de trabalho; o conteúdo vive em janelas (`Window`), que ligam com `Reveal crt` uma a uma.
- A barra de tarefas é a navegação (uma aba por tela, menu Iniciar com as páginas, EN/PT na bandeja).
- Ícones da área de trabalho levam às páginas; terminal que aceita comandos; visualizadores de imagem dos projetos e da foto.
- Passo do site atual: uma tela por scroll; conteúdo longo rola dentro da janela.

### Estudos
- `design/prototype/accent.html`: comparação dos 4 vermelhos com o `danger`, contraste medido (print em `design/rounds/accent/`).

### Hierarquia e janelas (v4/v5, 2026-12-15; substitui a navegação descrita na "Direção aprovada")
- **Barra de menu no topo = páginas** (caminho formal): NILOO_ (início), Work ▾ e Projects ▾ com cada página, About, EN/PT (mantém a tela ao trocar), relógio de São Paulo. O menu Iniciar saiu.
- **Barra de baixo = telas desta página**: caminho clicável, uma aba por tela (o rótulo junta as seções da tela), N/M, ↑ ↓; no fim de um case, → leva ao próximo. No celular, a aba vira um menu das telas.
- **Ícones da área de trabalho só na home**, como atalhos (pasta, arquivo, link, contato), em `text-body`, acendendo só no hover e foco.
- **Janelas de verdade** (≥ 1024 px): frente no clique, arrastar pela barra, `_ □ ×` pelo `Titlebar` em modo flush, prateleira para reabrir; tudo volta ao lugar ao trocar de tela. Títulos curtos (1 a 3 palavras).
- **Mesas**: alinhadas ao topo, em cascata por coluna (o degrau cresce quando sobra espaço; sobreposição real só em pasta + documento e no terminal da home); seções curtas dividem a mesa; seções com 3+ partes viram pasta + documento com paginador; o hero da home destaca os cases (frog-ui só em Projects).
- **Caber sem rolar**: a mesa encolhe até 0,88 (piso de leitura); a cascata se achata antes de qualquer rolagem; só janelas realmente longas rolam, com esmaecido embaixo.
- **Movimento**: CRT por janela; troca em ~320 ms (560 ms só na abertura); uma travessia só desliga a tela se segurar 60 ms; voltar logo não religa; um gesto, uma tela.
- **Visuais (v6)**: fluxos desenhados (passo humano aceso), números em `StatTile`, medidores em `ProgressBar`, barras em `BarChart` com tabela, barras segmentadas com `--frog-series-*` e legenda, `Timeline` a partir do copy. Cada visual é uma janela (`flow.svg`, `numbers.csv`) na tela da seção que prova. Ver `design/VISUALS-STUDY.md`.

### Símbolo próprio (2026-12-16, decisão do Ezequiel)
- O `>_` em moldura (o `TerminalIcon` do frog-ui no `Logo`) saiu: é o mesmo ícone de Windows Terminal, PowerShell e Termux.
- **Símbolo:** os olhos de um sapo saindo do rio, em pixel art 16 × 16. Os olhos são o "oo" de niloo; a barra embaixo é o `_` do cursor e a linha d'água do Nilo (no Egito antigo o sapo era o símbolo da cheia do Nilo). **Nome:** NILoo, `NIL` em Silkscreen com o símbolo no lugar do "oo".
- **Fonte única:** `career-kb/canais/marca/simbolo/simbolo.txt`, com o estudo e as rodadas de crítica. `npm run content` traz a grade e os SVG gerados pelo kit para `content/content.json` e escreve `app/icon.svg`.
- **Onde aparece:** barra de menu (2x), favicon (o ladrilho escuro, 16 × 16), apple-icon (10x), imagem OG (4x). Sempre em escala inteira, sem suavizar.

### Página do tadpole-kit (2026-12-30, decisões do Ezequiel)
- A página explica **o que um projeto ganha**, seguindo um projeto só: nasce (`bootstrap.log`), recebe o que é do tamanho dele (`manifest.svg` e, na segunda parte, `sizer.exe`), trabalha lendo pouco (`context.svg`) e se atualiza sem perder o que foi editado (`upgrade.plan`).
- Três figuras novas no vocabulário: **Session**, **Ladder** e **Plan**. A sessão de terminal vale como print de um projeto sem interface, com data e versão.
- **A arquitetura entra desenhada, como pastas de um editor** (pedido do Ezequiel depois da primeira versão, que a tinha deixado só no artigo), e a página aponta para o artigo com a capa. A cor da capa sai de `/notes` só nessa janela, porque é a imagem do próprio artigo.
- Depois da crítica (23/40), o texto caiu quase pela metade, o Instalar virou a última tela e o `stage.svg`, duas raias.
- O `sizer.exe` será o único app interativo da página (um app de mesa por página).

### Field Notes, o blog (2026-12-29)
Decisões do Ezequiel, tomadas em três rodadas de protótipo. Valem **só dentro de `/notes`**:
- **Cor.** As duas primeiras rodadas, em um verde só, foram recusadas: "tá muito sem cor, só verde e sem graça, parece cansativo de mexer". Entram magenta (artigo), âmbar (nota) e ciano (lançamento), e o lago ao entardecer em pixel art. Continua valendo: só token do frog-ui, e o verde só no que é o atual.
- **A ordem de publicação sempre visível**, com dia e número em cada post, em qualquer largura ("acho isso super importante").
- **O lago e os olhos do NILoo** na água: a marca, não um mascote. Sapo inteiro continua fora.
- **Cinco janelas na mesa do artigo:** exceção à regra das quatro.
- **Nome:** Field Notes / Notas de campo, em `/notes` e `/pt/notes`. Nota e lançamento não têm página própria, para não criar página rasa.
