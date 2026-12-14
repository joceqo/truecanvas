/* Workbench fork: collapsing the layers tree in bulk, as Figma's "Collapse layers" (⌥L). */
import { useStore } from "./store";
import type { CanvasNode } from "./api";

/** Section rows are open by default: `expanded` holds the *closed* ones under this key. */
export const sectionKey = (title: string) => `section:${title}`;

/**
 * First call: every layer folds back to its frame, sections stay open on their frames.
 * Second call (nothing left to fold): sections close too. Returns what it did.
 */
export function collapseLayers(): "layers" | "sections" | "none" {
  const s = useStore.getState();
  const sections = (s.doc?.sections ?? []).map((x) => sectionKey(x.title));
  const layersOpen = [...s.expanded].some((k) => !k.startsWith("section:"));
  if (layersOpen) {
    useStore.setState({ expanded: new Set([...s.expanded].filter((k) => k.startsWith("section:"))) });
    return "layers";
  }
  if (sections.some((k) => !s.expanded.has(k))) {
    useStore.setState({ expanded: new Set(sections) });
    return "sections";
  }
  return "none";
}

/** ⌥-click on a twisty: the whole branch opens or closes. */
export function toggleBranch(node: CanvasNode, open: boolean) {
  const ex = new Set(useStore.getState().expanded);
  const walk = (n: CanvasNode) => {
    if (open) ex.add(n.id);
    else ex.delete(n.id);
    n.children.forEach(walk);
  };
  walk(node);
  useStore.setState({ expanded: ex });
}
