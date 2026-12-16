/* Workbench fork: section commands shared by the canvas, the layers panel and the menus. */
import { useStore } from "../lib/store";
import { sectionOf } from "../lib/sections";
import { frameHeight } from "../lib/actions";
import { GAP } from "../lib/tidyCore";

const run = (cmd: Parameters<ReturnType<typeof useStore.getState>["run"]>[0]) => useStore.getState().run(cmd, { select: false });

/** Frames of the selection (frame rows or layers inside them), in page order. */
export function selectedFrameNames(): string[] {
  const s = useStore.getState();
  const names = new Set(s.selection.map((id) => s.index.get(id)?.frame.frameName).filter((n): n is string => !!n));
  return (s.doc?.frames ?? []).filter((f) => names.has(f.frameName)).map((f) => f.frameName);
}

export async function renameSection(index: number, title: string) {
  const s = useStore.getState();
  const sec = s.doc?.sections?.[index];
  const t = title.trim();
  if (!sec || !t || t === sec.title || !s.canvas) return;
  await run({ op: "update_section", canvas: s.canvas, section: index, title: t });
}

/** ⌥⌘G: a new section around the selected frames (they leave their previous one). */
export async function groupInSection() {
  const s = useStore.getState();
  const frames = selectedFrameNames();
  if (!s.canvas) return;
  if (!frames.length) return s.toast("Select frames to group in a section", "info");
  const taken = new Set((s.doc?.sections ?? []).map((x) => x.title));
  let title = "Section";
  for (let n = 2; taken.has(title); n++) title = `Section ${n}`;
  await run({ op: "create_section", canvas: s.canvas, title, frames });
  // rename right away, as in Figma
  const index = useStore.getState().doc?.sections?.findIndex((x) => x.title === title) ?? -1;
  if (index >= 0) useStore.setState({ renamingSection: { index, where: "canvas" } });
}

export async function deleteSection(index: number) {
  const s = useStore.getState();
  if (s.canvas) await run({ op: "delete_section", canvas: s.canvas, section: index });
}

/**
 * Moves frames into a section (or out of every section) and places them there, as Figma does:
 * in a row under the section's frames, or right of everything when they leave. `place: false`
 * keeps their position (a frame dropped on the canvas is already where the user wants it).
 */
export async function moveToSection(frames: string[], section: number | null, { place = true } = {}) {
  const s = useStore.getState();
  const doc = s.doc;
  if (!s.canvas || !doc || !frames.length) return;
  if (section !== null && frames.every((f) => sectionOf(doc.sections, f) === section)) return;
  if (section === null && frames.every((f) => sectionOf(doc.sections, f) < 0)) return;
  const moving = doc.frames.filter((f) => frames.includes(f.frameName));
  const moves: { frame: string; x: number; y: number }[] = [];
  if (place) {
    const rest = doc.frames.filter((f) => !frames.includes(f.frameName));
    const members = section === null ? [] : rest.filter((f) => doc.sections![section].frames.includes(f.frameName));
    let x: number, y: number;
    if (members.length) {
      x = Math.min(...members.map((f) => f.x));
      y = Math.max(...members.map((f) => f.y + frameHeight(f))) + GAP;
    } else {
      x = rest.length ? Math.max(...rest.map((f) => f.x + f.width)) + GAP * 3 : 0;
      y = Math.min(...moving.map((f) => f.y));
    }
    for (const f of moving) {
      moves.push({ frame: f.frameName, x, y });
      x += f.width + GAP;
    }
    if (members.length) {
      // make room: whatever sat below the section goes down by the height of the new row
      const room = Math.max(...moving.map((f) => frameHeight(f))) + GAP;
      const bottom = y - GAP;
      for (const f of rest) if (f.y >= bottom) moves.push({ frame: f.frameName, x: f.x, y: f.y + room });
    }
  }
  await run({ op: "set_frame_section", canvas: s.canvas, frames, section, moves });
}

/** Selects a section's frames (and shows them on the canvas). */
export function selectSection(index: number, opts: { reveal?: boolean; additive?: boolean } = {}) {
  const s = useStore.getState();
  const sec = s.doc?.sections?.[index];
  if (!sec || !s.doc) return;
  const ids = s.doc.frames.filter((f) => sec.frames.includes(f.frameName)).map((f) => f.id);
  s.select(opts.additive ? [...new Set([...s.selection, ...ids])] : ids, { reveal: opts.reveal ?? false });
}

/** The editor URL that opens this canvas zoomed on a section (`?canvas=…&section=…`). */
export function sectionLink(title: string): string {
  const s = useStore.getState();
  const url = new URL(location.origin + location.pathname);
  if (s.canvas) url.searchParams.set("canvas", s.canvas);
  url.searchParams.set("section", title);
  return url.toString();
}

async function copyToClipboard(text: string, done: string) {
  const s = useStore.getState();
  try {
    await navigator.clipboard.writeText(text);
    s.toast(`${done}: ${text}`);
  } catch (e) {
    s.toast((e as Error).message);
  }
}

/** Copies the link that reopens this canvas on the section. */
export function copySectionLink(index: number) {
  const sec = useStore.getState().doc?.sections?.[index];
  if (sec) void copyToClipboard(sectionLink(sec.title), "Link copied");
}

/** Copies the section's title, its identifier in `<Section title>` and in links. */
export function copySectionTitle(index: number) {
  const sec = useStore.getState().doc?.sections?.[index];
  if (sec) void copyToClipboard(sec.title, "Name copied");
}

/** Index of the section with this title on the current canvas, or -1. */
export function findSection(title: string): number {
  return (useStore.getState().doc?.sections ?? []).findIndex((sec) => sec.title === title);
}
