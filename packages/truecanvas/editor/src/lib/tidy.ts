/* Workbench fork: arrange frames so none overlaps ("Tidy up").
 * Frames that hug their content grow when it grows (an expanded section, a longer list) while
 * their x/y stay fixed in the file, so they end up covering the frame below. This pushes frames
 * down, column by column, keeping their order; "compact" also pulls them up to close the gaps. */
import { useStore } from "./store";
import { frameHeight } from "./actions";
import { computeTidy } from "./tidyCore";

/** Tidy the selected frames (two or more), else (or with `all`) the whole page. Returns how many moved. */
export async function tidyFrames({ compact = false, quiet = false, all = false } = {}): Promise<number> {
  const s = useStore.getState();
  const doc = s.doc;
  if (!doc || !s.canvas) return 0;
  const selected = new Set(s.selection.map((id) => s.index.get(id)?.frame.frameName).filter(Boolean));
  const scope = !all && selected.size >= 2 ? doc.frames.filter((f) => selected.has(f.frameName)) : doc.frames;
  const moves = computeTidy(scope, (f) => frameHeight(f as never), doc.sections ?? [], compact);
  if (!moves.length) {
    if (!quiet) s.toast("Nothing overlaps", "info");
    return 0;
  }
  await s.run({ op: "move_frames", canvas: s.canvas, moves }, { select: false });
  return moves.length;
}

/* Auto-arrange: when a frame's measured height changes, push down what it now covers. */
const autoKey = (canvas: string) => `tc:autoTidy:${canvas}`;
export const autoTidyOn = (canvas: string | null) => !!canvas && localStorage.getItem(autoKey(canvas)) !== "0";
export function setAutoTidy(canvas: string, on: boolean) {
  localStorage.setItem(autoKey(canvas), on ? "1" : "0");
  useStore.setState({ autoTidyRev: (useStore.getState().autoTidyRev ?? 0) + 1 });
  if (on) void tidyFrames({ quiet: true });
}

let timer: ReturnType<typeof setTimeout> | undefined;
let lastHeights = "";
useStore.subscribe((s) => {
  const heights = JSON.stringify(s.frameHeights);
  if (heights === lastHeights) return;
  lastHeights = heights;
  if (!autoTidyOn(s.canvas) || s.busy) return;
  clearTimeout(timer);
  timer = setTimeout(() => {
    // whole page, whatever the selection: an expanded frame can cover any frame below it
    const st = useStore.getState();
    if (!st.doc || !st.canvas || !autoTidyOn(st.canvas)) return;
    const moves = computeTidy(st.doc.frames, (f) => frameHeight(f as never), st.doc.sections ?? [], false);
    if (moves.length) void st.run({ op: "move_frames", canvas: st.canvas, moves }, { select: false });
  }, 900);
});
