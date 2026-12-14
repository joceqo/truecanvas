/* Two canvas-wide tools added in the workbench fork:
 * - React Grab, global: one switch in the editor drives react-grab in every frame (each frame runs
 *   it without its own toolbar and listens for "tc:grab"). The canvas switches to Interact while it
 *   is on, so the pointer reaches the pages; Escape, or a copy inside a frame, turns it off everywhere.
 * - Full screen: one frame alone, filling the screen (browser full screen), Escape to leave. */
import { useEffect, useMemo, useRef } from "react";
import { X } from "lucide-react";
import { useStore, type Tool } from "../lib/store";
import { setEditorGrab, onEditorGrabOff } from "../devGrab";

let toolBeforeGrab: Tool = "select";

export function setGrab(on: boolean) {
  const s = useStore.getState();
  if (s.grab === on) return;
  if (on) {
    toolBeforeGrab = s.tool === "interact" ? "select" : s.tool;
    useStore.setState({ grab: true, tool: "interact", hover: null });
  } else {
    useStore.setState({ grab: false, tool: s.tool === "interact" ? toolBeforeGrab : s.tool });
  }
  // dev editor: the editor's own UI too (no-op in the built editor)
  setEditorGrab(on);
}
onEditorGrabOff(() => setGrab(false));

export const toggleGrab = () => setGrab(!useStore.getState().grab);

/** The frame of the current selection, or the only frame on the page. */
export function targetFrameName(): string | null {
  const s = useStore.getState();
  const sel = s.selection[0] ? s.index.get(s.selection[0]) : null;
  if (sel) return sel.frame.frameName;
  const frames = s.doc?.frames ?? [];
  return frames.length === 1 ? frames[0].frameName : null;
}

export function openFullscreen(name: string | null = targetFrameName()) {
  const s = useStore.getState();
  if (!name) return s.toast("Select a frame to show it full screen");
  useStore.setState({ fullscreen: name });
}

export const closeFullscreen = () => useStore.setState({ fullscreen: null });

/** The full-screen layer: the frame's page in its own iframe, at the size of the screen. */
export function FullscreenFrame() {
  const name = useStore((s) => s.fullscreen);
  const appUrl = useStore((s) => s.appUrl);
  const canvas = useStore((s) => s.canvas);
  const grab = useStore((s) => s.grab);
  const box = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLIFrameElement | null>(null);
  const src = useMemo(
    () => (name ? `${appUrl}/truecanvas/${encodeURIComponent(canvas ?? "")}?frame=${encodeURIComponent(name)}&theme=light&editor=${encodeURIComponent(location.origin)}` : ""),
    [appUrl, canvas, name],
  );

  useEffect(() => {
    if (!name) return;
    const el = box.current;
    el?.requestFullscreen?.().catch(() => {});
    // leaving browser full screen (Escape, the OS) closes the layer
    const onChange = () => {
      if (!document.fullscreenElement) closeFullscreen();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeFullscreen();
    };
    document.addEventListener("fullscreenchange", onChange);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      window.removeEventListener("keydown", onKey);
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    };
  }, [name]);

  // React Grab works here too
  useEffect(() => {
    const win = frameRef.current?.contentWindow;
    if (win && name) win.postMessage({ type: "tc:grab", on: grab }, new URL(appUrl).origin);
  }, [grab, name, appUrl]);

  if (!name) return null;
  return (
    <div ref={box} className="tc-fullscreen" role="dialog" aria-modal="true" aria-label={`${name}, full screen`}>
      <iframe
        ref={frameRef}
        title={`${name} (full screen)`}
        src={src}
        onLoad={(e) => e.currentTarget.contentWindow?.postMessage({ type: "tc:grab", on: useStore.getState().grab }, new URL(appUrl).origin)}
      />
      <div className="tc-fullscreen-bar">
        <span>{name}</span>
        <button className="icon-btn" onClick={closeFullscreen} aria-label="Leave full screen" title="Leave full screen (Esc)">
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
