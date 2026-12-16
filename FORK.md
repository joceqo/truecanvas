# Fork `joceqo/truecanvas` (branch `tsa`)

Truecanvas 0.7.2 with the patches used on the Tous Ambassadeurs app (Vite + React,
large dependency graph). Published as GitHub release tarballs (`0.7.2-tsa.N`), installed with:

```json
"truecanvas": "https://github.com/joceqo/truecanvas/releases/download/v0.7.2-tsa.4/truecanvas-0.7.2-tsa.4.tgz"
```

## What changes compared to 0.7.2

- **Canvases one folder down** — `src/canvas/shared/x.canvas.tsx` is listed like `src/canvas/x.canvas.tsx`
  (still named by its file name; comments stay next to the file). Lets a project commit `shared/` and
  git-ignore personal iterations at the root. New canvases are created at the root.
- **Vite: click selection works** — the runtime also looks for the React root in `#tc-root`
  (Vite mount point), not only `document` / `body` / `#__next`.
- **Progressive frame loading** — at most 3 frames load at once, closest to the viewport centre first.
- **Swap an icon** — an icon passed as a prop (`icon={<Plus />}`) or placed as a layer can be replaced
  from the Lucide picker.
- **Collapsible side panels** — each panel has a hide button, ⌘\ or ⌘. hides both, floating buttons reopen them.
- **Context menu** — Copy ID, Copy file:line, Reload frame, Full screen.
- **Full screen** — one frame alone, browser full screen (⇧F, toolbar button, right-click). Esc leaves.
- **One React Grab for the whole window** — the crosshair button / ⇧G drives react-grab in every frame
  (frames listen for `tc:grab`, reply `tc:grab:off`); the canvas switches to Interact while it is on.
  With `npm run dev:editor` (:4801) it also targets the editor's own UI, to point at Truecanvas code.
- **Page tree** — canvases in sub-folders (3 levels) shown as folders, coloured by git state
  (tracked, modified, untracked, ignored).
- **Sections, as in Figma** — `<Section title frames={[…]} />` (also under an alias) draws a titled area
  around frames. ⌥⌘G groups the selection; drag the title to move the section, double-click to rename;
  sections nest their frames in the Layers panel (drag a frame row onto a section to move it there, it is
  placed under the section's frames and what sat below moves down); dropping a frame inside another
  section on the canvas joins it. Commands `create_section`, `update_section`, `delete_section`,
  `set_frame_section` (also MCP tools); renaming a frame updates its section.
- **Section links** — right-click a section (its title on the canvas, or its row in Layers) → *Copy link*
  copies `?canvas=…&section=<title>`, which reopens the canvas zoomed on that section (the parameter is
  then dropped from the address); *Copy name* copies the title, the section's identifier.
- **Frame badges** — `<FrameBadge text color />` inside a frame shows a pill next to its name, on the canvas
  and in the Layers panel (a dot when the label is narrow); remembered per canvas for frames not loaded yet.
- **Collapse layers** — ⌥L or the button by the search field (twice: sections too); ⌥-click an arrow for a
  whole branch; selecting a frame no longer expands it.
- **Multi-frame drag** — dragging a selected frame moves the whole selection (one undo step, `move_frames`).
- **Arrange** — ⇧T removes overlaps (or compacts), optional auto-arrange when a frame's height changes.

## Release

```sh
cd packages/truecanvas
npx tsup && npx vite build --config editor/vite.config.ts
npm pack            # truecanvas-<version>.tgz
gh release create v<version> truecanvas-<version>.tgz --repo joceqo/truecanvas --target tsa
```
