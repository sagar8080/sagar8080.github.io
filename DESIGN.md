# Sagar Das portfolio

## Layout

- Use the shared container and gutters for the navigation, introduction, section headings and footer.
- Keep the homepage introduction to availability, the “I build” headline, two links and playback controls. The data pipeline stays visible alongside all three headline choices. On phones it sits below the links, and the controls share the availability row.
- Lead with the work. Keep the product gallery, résumé and contact links directly under their page headings. Use specific facts and short labels. Leave biography and promotional copy out of the introduction.
- The homepage and `/products/` show Kivi, Buntini and Stashed. The gallery keeps availability and layout in the URL. The separate `/projects/` page lists engineering case studies. Both read from `src/lib/products.ts`.

## Colour and type

- Use the scale, palette, breakpoints and timings in `src/app/tokens.css`. The compatibility names in `src/app/globals.css` and the Tailwind theme refer to these tokens.
- Use white surfaces, navy text and light grey borders. Cobalt marks primary actions, the active page, focus and citations. Green signals availability and running data. Amber marks quarantined records.
- Use upright Geist throughout. Use 500 for headings, controls and navigation and 400 for body copy and figures. Reserve JetBrains Mono for code. Use tabular numerals for changing counts and timestamps.
- Size both lines of the headline from the width of the text column. Keep the longest phrase on one line. Changing the phrase must leave the links and diagram in place.

## Components

- Show product previews above their names and actions in the grid. Keep links and buttons stationary when previews move. Each demo and video has a separate focus target. Moving across Kivi or Stashed previews steps or months. Left and right arrow keys on the product link do the same.
- Use ruled rows for experience, writing and contact details. Align action icons at the far edge. The email copy control announces the result without shifting the address.
- The footer includes navigation, search, motion settings and a return to the top. The command menu opens with ⌘K, Ctrl+K or /.

## Pipeline and motion

- `HeroStage` rotates the headline every three seconds while visible. The three buttons provide direct selection. Emphasise the data paths, agent citations and app links in turn. The app links hold their position during hover and keyboard focus. The pause button shares the site motion setting with the footer and command menu.
- Render `PipelineFlow` inline on first paint. Simulated events, documents and API calls pass through validation. Failed checks send records to quarantine. Accepted records fill the table in batches of eight. Keep completed rows in place until the next batch arrives.
- Put the version and total beside the table. “Ask the agent” highlights matching rows, draws citation lines and updates the caption. Selecting Events, Documents or APIs traces a specific source. Support pointer, Enter and Space. Announce answers requested by the visitor through a polite live region.
- Keep row numbers, sources, timestamps and citations visible on phones. Drop the payload and secondary labels when space is tight. Adjust SVG label sizes with `--flow-k`.
- Stop continuous movement offscreen and in hidden tabs. Respect reduced motion and the site pause setting. Headline selection and questions remain available with motion disabled. Server-render a populated table and its answer.
