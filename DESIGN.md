# Design: sagar8080.github.io

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System
- Genre: modern-minimal
- Shape of the first page: Feature Ledger. A Stage hero (the head on the left, a live pipeline on the right), then ruled ledgers for the work, the record and the writing, the camera roll, and a contact close: a short note beside a ruled list of the ways to reach him, then a compact footer.
- Theme: Vantage, steel colourway, object subject. A blue-black ground, pale steel ink, Geologica light with its sharpened corners on the heads, and one lime signal.
- Axes: dark / grotesk-sans / chromatic-lime · posture: restrained, with motion by request

## Tokens
`src/app/tokens.css` is the source of truth. `src/app/globals.css` maps the older names (`--paper`, `--ink`, `--folio-*` and friends) onto it, `tailwind.config.js` points every colour utility at it, and `src/lib/tokens.ts` reads tokens for canvas and WebGL code. The roles:
```css
:root {
  color-scheme: dark;
  --color-paper: oklch(13.5% 0.012 235);  --color-paper-2: oklch(17% 0.014 235);  --color-paper-3: oklch(21% 0.016 235);
  --color-ink: oklch(95% 0.006 230);  --color-ink-2: oklch(82% 0.012 230);  --color-muted: oklch(66% 0.016 230);
  --color-rule: oklch(27% 0.014 235);  --color-rule-2: oklch(34% 0.016 235);
  --color-accent: oklch(89% 0.19 126);  --color-accent-ink: oklch(19% 0.04 126);  --color-focus: the accent;
  --point-lo / --point-mid / --point-hi: the retired point cloud's height ramp (PointCloud.tsx only; remove with it);
  --font-display and --font-body: Geologica (next/font, variable, SHRP axis);  --font-code: JetBrains Mono, for code only;
  --radius-card: 4px;  --radius-pill: 999px;  --rule-hair: 1px;  --tick: 10px;  shadows: none;
}
```
The spacing scale, the type scale, the easings and the durations live in `tokens.css`, with two breakpoints (60rem, 40rem) that tighten the gutter and the section gaps.

## Type
- Heads: Geologica 300 with `"SHRP" 100`, tracked in to -0.035em, sentence case, one colour. Statement lines (the Kivi principle) use 200. Never bold, never italic, never a second colour on one word.
- Body: Geologica 300 with `"SHRP" 0`, 17px, line height 1.6, `--color-ink-2` for secondary text.
- Labels: the body face a step smaller, sentence case, untracked, `--color-muted`. Mono only for code.
- Figures: tabular numerals; a unit after a figure is muted (`.num .u`).

## Colour
- Lime means live or found, and nothing else: the primary button, the agent's citation lines and the records they cite, a live status pill, the current step in a run, focus rings, selection, the hover mark's left edge.
- Everything else is the steel ramp, with one exception: heads. Two cool tints (`--tint-1`, `--tint-2`) bloom as a head is revealed, settle to a faint trace (`--head-rest`), and a 3rem two-tint rule draws in between an `h2` and its text. Figures bloom the same way as they roll. Body text, panels and diagrams stay neutral. No other gradients as decoration and no glow.

## Surfaces
- Panels are `--color-paper-2` with corner ticks (`.ticks`), never a border box and never a card inside a card.
- Diagrams (the hero pipeline) are hairline wires on `--color-rule-2` over a dot grid, with `--color-paper-2` nodes; a held path is dashed, a reference (the contracts) is dotted, and only a citation and the running dot are lime.
- Ledgers are ruled rows on `--color-rule` hairlines. On link rows a single highlight (`HoverMark`) slides between them. The contact rows use the same rule: a muted label, the address as the row's head, and at the end either the copy button (email) or a small new-tab mark (LinkedIn, GitHub).
- The footer is a compact band, never a mast: the name and role beside the links, then the year, the search hint and the motion switch under one hairline.
- Photographs keep a light treatment (`saturate(0.8) contrast(1.06)`) and come up to full colour on hover. The image itself never moves.

## Controls
- Primary: a lime pill (`.btn`), 48px tall, which presses in to 0.97.
- Secondary: a hairline pill (`.btn--line`). A text link (`.btn--text-inline`) has an underline that turns lime on hover. No arrow is glued to a label.
- Copy (`CopyButton`): a hairline pill, 44px tall, held at its widest label so the row never shifts. Copy, then Copied (or Failed) for two seconds, announced through a polite live region. Icon only on phones, with the label still read.
- Toggles and tabs are segmented: one pill or marker slides to the chosen option through a shared `layoutId`.
- The command menu (⌘K, Ctrl+K or `/`) reaches every page, project and essay, plus email, GitHub, LinkedIn and the motion switch.

## Motion
Motion is here because the owner asked for motion.dev's vocabulary. It runs on framer-motion, which has the same API as `motion`.
- Heads: a split-text mask reveal, word by word. Page heads run it in CSS at first paint (`trigger="load"`); section heads run it in view.
- Groups: one fade-up per row group (`Reveal`), staggered, once.
- Heads also reveal colour: each word starts in a tint that shifts along the head and settles as it rises; the rule under an `h2` draws in with it (`data-split` run/done drives both).
- Figures: rolling digits (`Ticker`) on real numbers only.
- Shared layout: the nav pill, the command menu highlight, segmented controls and the photo-to-viewer transition.
- Springs: the hero's pointer light on the dot grid, the reading-progress bar, and the Kivi run's progress.
- State swaps: the copy button's label slides up to Copied and back (`AnimatePresence`, popLayout).
- The hero (`PipelineFlow`): a status line (lime dot only while the loop runs), then three sources, each with its own packet shape (circle, square, diamond), on one rAF loop through Validate, whose Schema, PII and Dedupe checks light in turn as a record passes and are set by a Contracts node. One record in seven fails the schema or PII check (the chip goes dashed and struck) and is held in Quarantine, which counts them. The rest pass Transform (clean, join, embed) and land as rows in a ten-row lakehouse table with #, Source, Landed, Payload and Vector columns; it commits a new version when full, with two earlier versions stacked behind. The agent asks one of four questions about the rows (from the APIs, latest documents, landed last, first events) and draws a `pathLength` line to each row its answer rests on, along its own lane; the answer then travels to the Run log, which counts it. The caption gives the question and the answer. It pauses off screen, on hidden tabs and under the site pause, and fades as the page scrolls. The still frame (reduced motion, no scripting) is version 3 with six rows, the three API rows cited. Labels and hairlines hold their screen size through `--flow-k`; on phones the sub-labels, checks and row values drop out and the shapes stay.
- The Kivi plate (`KiviPlate`, the home page's Kivi card): one example task, "Find out why a pipeline got expensive", taken through Goal, Investigate, Approve, Run and Check on a timer while the card is on screen. The rail marks the current stage in lime (with a CSS pulse) and checks the finished ones; "Saved with the task" fills with each stage's evidence and who produced it; the limits panel eases the budget in over the run (`scaleX`, never width), says the model sees schemas, not rows, and keeps writes locked until approval. Text holds its size through `--kp-k`. The still frame is the Run stage; phones get a compact drawing (task, rail, current stage).
- Every one of these has a reduced-motion path. Start states apply only under `html.js`, so content is visible with scripting off. The footer's motion switch and the command menu pause motion site-wide, through `MotionConfig` and `html[data-motion="paused"]`.

## Exports
`tokens.css` in this project, with the Tailwind v3 mapping in `tailwind.config.js`. Each colour is a `color-mix` of its token, so opacity modifiers still work.
