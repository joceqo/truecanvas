/* Workbench fork: <Section>s, the titled areas drawn around named frames (like Figma sections).
 * A section has no box of its own in the file: it is the bounding box of its frames plus a margin. */
import type { CanvasFrame, CanvasSection } from "./api";

export const SECTION_PAD = 56;

export type Box = { x0: number; y0: number; x1: number; y1: number };
type Pos = (f: CanvasFrame) => { x: number; y: number; width: number; height: number };

/** The section's box around its frames (padded), or null when none of them is on the page. */
export function sectionBox(sec: CanvasSection, frames: CanvasFrame[], pos: Pos, exclude?: Set<string>): Box | null {
  let b: Box | null = null;
  for (const f of frames) {
    if (!sec.frames.includes(f.frameName) || exclude?.has(f.frameName)) continue;
    const p = pos(f);
    b = b
      ? { x0: Math.min(b.x0, p.x), y0: Math.min(b.y0, p.y), x1: Math.max(b.x1, p.x + p.width), y1: Math.max(b.y1, p.y + p.height) }
      : { x0: p.x, y0: p.y, x1: p.x + p.width, y1: p.y + p.height };
  }
  return b && { x0: b.x0 - SECTION_PAD, y0: b.y0 - SECTION_PAD, x1: b.x1 + SECTION_PAD, y1: b.y1 + SECTION_PAD };
}

/** Index of the section a frame belongs to, or -1. */
export const sectionOf = (sections: CanvasSection[] | undefined, frameName: string) => (sections ?? []).findIndex((s) => s.frames.includes(frameName));

/**
 * After frames were dropped: those whose centre now lies inside another section join it, as in Figma.
 * Leaving a section happens from the layers panel or the menu: a section's box follows its frames,
 * so dragging one past the edge would only grow the box, not take the frame out.
 */
export function reparentTargets(sections: CanvasSection[], frames: CanvasFrame[], moved: CanvasFrame[], pos: Pos): Map<number, string[]> {
  const movedNames = new Set(moved.map((f) => f.frameName));
  const boxes = sections.map((sec) => sectionBox(sec, frames, pos, movedNames));
  const out = new Map<number, string[]>();
  for (const f of moved) {
    const p = pos(f);
    const cx = p.x + p.width / 2;
    const cy = p.y + Math.min(p.height, 400) / 2; // tall frames: their top part decides
    const target = boxes.findIndex((b) => b && cx >= b.x0 && cx <= b.x1 && cy >= b.y0 && cy <= b.y1);
    if (target < 0 || sections[target].frames.includes(f.frameName)) continue;
    out.set(target, [...(out.get(target) ?? []), f.frameName]);
  }
  return out;
}
