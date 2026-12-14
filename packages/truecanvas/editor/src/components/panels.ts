import { useSyncExternalStore } from "react";

/**
 * Side panels shown or hidden, like Figma: each panel on its own (buttons in
 * their headers), or both at once with ⌘\ or ⌘. Remembered per browser.
 * State lives on <html> as data-tc-hide-left / data-tc-hide-right, so CSS does the layout.
 */
export type Side = "left" | "right";
const KEY = "tc:hidePanels";
const listeners = new Set<() => void>();
let state = { left: false, right: false };

function apply() {
  document.documentElement.toggleAttribute("data-tc-hide-left", state.left);
  document.documentElement.toggleAttribute("data-tc-hide-right", state.right);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
  for (const l of listeners) l();
  // the canvas measures its viewport on resize
  window.dispatchEvent(new Event("resize"));
}

export function setPanelHidden(side: Side, hidden: boolean) {
  state = { ...state, [side]: hidden };
  apply();
}

export const togglePanel = (side: Side) => setPanelHidden(side, !state[side]);

/** ⌘\ and ⌘.: hide both, or show both when one is already hidden. */
export function toggleUi() {
  const hide = !(state.left || state.right);
  state = { left: hide, right: hide };
  apply();
}

export function usePanels() {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => state,
  );
}

try {
  const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
  if (saved && typeof saved.left === "boolean" && typeof saved.right === "boolean") {
    state = { left: saved.left, right: saved.right };
    apply();
  }
} catch {}
