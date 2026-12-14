/* Dev only (npm run dev:editor, :4801): react-grab on the editor's own UI — sidebars, panels,
 * toolbar — to point at Truecanvas code. Driven by the same switch as the frames (⇧G, the
 * crosshair button): one React Grab for the whole window. No toolbar of its own. */
import type { ReactGrabAPI } from "react-grab";

let editorGrab: ReactGrabAPI | null = null;
let fromSwitch = false;
let onOff: (() => void) | null = null;

/** Called by the global switch. */
export function setEditorGrab(on: boolean) {
  if (!editorGrab) return;
  fromSwitch = true;
  if (on && !editorGrab.isActive()) editorGrab.activate();
  if (!on && editorGrab.isActive()) editorGrab.deactivate();
  fromSwitch = false;
}

/** Escape or a copy inside the editor turns the switch off. */
export function onEditorGrabOff(cb: () => void) {
  onOff = cb;
}

if (import.meta.env.DEV) {
  (window as unknown as { __REACT_GRAB_DISABLED__?: boolean }).__REACT_GRAB_DISABLED__ = true;
  void import("react-grab").then(({ init }) => {
    const api = init({ maxContextLines: 80 });
    // api.registerPlugin: the imported registerPlugin waits for a global API that init() never sets
    api.registerPlugin({
      name: "truecanvas-editor-grab",
      theme: { toolbar: { enabled: false } },
      hooks: {
        onDeactivate: () => {
          if (!fromSwitch) onOff?.();
        },
        transformCopyContent: (content) => `${content}\n\n--- Truecanvas editor (fork: tc-src/truecanvas/packages/truecanvas/editor/src) ---`,
      },
    });
    editorGrab = api;
  });
}
