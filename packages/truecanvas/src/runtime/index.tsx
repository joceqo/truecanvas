import { createContext, useContext, useEffect, type ReactNode } from "react";

/** Set by the render route: which frame this document is rendering. */
export const HostContext = createContext<{ frame: string | null } | null>(null);

export interface CanvasProps {
  children?: ReactNode;
}

/** Root of a canvas file. Its children are <Frame>s. */
export function Canvas({ children }: CanvasProps) {
  return <>{children}</>;
}

export interface FrameProps {
  /** Unique name, shown above the frame on the canvas. */
  name: string;
  /** Position on the canvas, in px. */
  x?: number;
  y?: number;
  /** Frame width in px: the viewport width your components see. */
  width: number;
  /** Fixed height in px. Omit to hug the content. */
  height?: number;
  /** Force a theme for this frame. Omit to inherit the canvas theme. */
  theme?: "light" | "dark";
  /** Device preset (e.g. "iphone-16"): device chrome in the editor, mobile emulation in screenshots. */
  device?: string;
  /** Linked frame: the App Router page it shows (project-relative). Editing its layers edits that page. */
  page?: string;
  /** Exploration of this page file: "Apply to page" writes the frame back to it. */
  from?: string;
  /** Main component frame, "components/button.tsx#Button": its layers are that component's JSX. */
  component?: string;
  children?: ReactNode;
}

export interface SectionProps {
  /** Title shown above the area on the canvas. */
  title: string;
  /** Names of the frames it groups: the area is drawn around them and follows them. */
  frames: string[];
  /** CSS colour of the title and border. */
  color?: string;
}

/**
 * A titled area around a group of frames, drawn by the editor behind them (workbench fork).
 * It renders nothing in the frames themselves.
 */
/** A badge shown next to this frame's name in the editor, on the canvas and in the layers panel
 * (workbench fork): a status computed by the frame itself, e.g. how much a component is used. */
export function FrameBadge({ text, color }: { text: string; color?: string }) {
  useEffect(() => {
    const w = window as unknown as { __tcBadge?: unknown };
    const badge = { text, color: color ?? null };
    w.__tcBadge = badge;
    window.dispatchEvent(new CustomEvent("tc-badge", { detail: badge }));
    return () => {
      w.__tcBadge = null;
      window.dispatchEvent(new CustomEvent("tc-badge", { detail: null }));
    };
  }, [text, color]);
  return null;
}

export function Section(_props: SectionProps) {
  return null;
}

/**
 * An artboard. Inside the editor each frame renders in its own iframe at its
 * own width, so media queries, portals and fixed positioning behave like the
 * real app. Rendered anywhere else it is just a sized box.
 */
export function Frame({ name, width, height, children }: FrameProps) {
  const host = useContext(HostContext);
  if (host) {
    if (host.frame !== name) return null;
    return (
      <div data-tc-frame={name} style={{ width: "100%", height: height ? "100vh" : undefined, display: "flow-root", position: "relative", isolation: "isolate" }}>
        {children}
      </div>
    );
  }
  return (
    <div data-tc-frame={name} style={{ width, height, overflow: "hidden", position: "relative", display: "flow-root" }}>
      {children}
    </div>
  );
}
