/* Pure layout for "Tidy up" (workbench fork): no store, no DOM, testable. */
export const GAP = 80;
/** between two sections: room for both section paddings and the title */
export const SECTION_GAP = 56 * 2 + 64;

export type TidyFrame = { frameName: string; x: number; y: number; width: number };
export type Move = { frame: string; x: number; y: number };

/** Push frames down so none overlaps the frames above it (same horizontal span), in order; compact also closes gaps. */
export function computeTidy(frames: TidyFrame[], heightOf: (f: TidyFrame) => number, sections: { frames: string[] }[] = [], compact = false): Move[] {
  const sectionOf = new Map<string, number>();
  sections.forEach((s, i) => s.frames.forEach((name) => sectionOf.set(name, i)));
  const sorted = [...frames].sort((a, b) => a.y - b.y || a.x - b.x);
  const placed: { f: TidyFrame; y: number; bottom: number }[] = [];
  const moves: Move[] = [];
  for (const f of sorted) {
    let y = f.y;
    const above = placed.filter((p) => p.f.x < f.x + f.width && f.x < p.f.x + p.f.width);
    if (above.length) {
      const min = Math.max(...above.map((p) => p.bottom + (sectionOf.get(p.f.frameName) !== sectionOf.get(f.frameName) ? SECTION_GAP : GAP)));
      y = compact ? min : Math.max(y, min);
    }
    placed.push({ f, y, bottom: y + heightOf(f) });
    if (Math.round(y) !== f.y) moves.push({ frame: f.frameName, x: f.x, y: Math.round(y) });
  }
  return moves;
}
