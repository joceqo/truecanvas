# Fork `joceqo/truecanvas` (branch `tsa`)

Truecanvas 0.7.2 with the patches used on the Tous Ambassadeurs app (Vite + React,
large dependency graph). Published as GitHub release tarballs (`0.7.2-tsa.N`), installed with:

```json
"truecanvas": "https://github.com/joceqo/truecanvas/releases/download/v0.7.2-tsa.2/truecanvas-0.7.2-tsa.2.tgz"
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

## Release

```sh
cd packages/truecanvas
npx tsup && npx vite build --config editor/vite.config.ts
npm pack            # truecanvas-<version>.tgz
gh release create v<version> truecanvas-<version>.tgz --repo joceqo/truecanvas --target tsa
```
