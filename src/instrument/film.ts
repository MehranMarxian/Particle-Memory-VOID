/**
 * FILM (0.16), a lazy chunk: the piece as a film, from the FILM button or
 * Shift R. The film is not the canvas itself: each frame, in the same task
 * as the render, the presented canvas is drawn into the film's own 2D
 * canvas - cropped to 9:16 when asked - and a small, quiet credit is laid
 * in its corner. The live canvas never carries the credit.
 *
 * ONE CYCLE plays the memory itself - forget, then remember - stops the
 * film, and gives the visitor back their own settings, whether the cycle
 * was running or they held the memory by hand.
 */
import type { MemorySystem, MemoryStateName } from "@/memory/MemorySystem";
import type { EngineParams } from "@/types";
import { deliverMoment } from "@/app/saveMoment";
import { extensionFor, startRecording, type Recording } from "@/instrument/recorder";

/** What the film borrows from the app. */
export interface FilmHost {
  /** The canvas the visitor sees (WebGL2's, or the WebGPU view's). */
  canvas(): HTMLCanvasElement;
  audio(): MediaStream | null;
  /** The memory's name, for the file. */
  name(): string;
  coarse: boolean;
  hint(text: string, seconds?: number): void;
  /** Per frame, right after the render: the film draws here. */
  setFrameHook(fn: (() => void) | null): void;
  memory: MemorySystem;
  params: EngineParams;
  /** The state chip in the top bar. */
  panelState(name: string): void;
  /** RECONSTRUCT's gesture: every particle's memory made whole. */
  restoreMemory(): void;
  paused(): boolean;
  togglePause(): void;
}

export type FilmFrame = "screen" | "vertical";
export type FilmLength = "free" | "cycle";
export interface FilmChoice {
  frame: FilmFrame;
  length: FilmLength;
}

// --- Pure parts (tested) ----------------------------------------------------------

/** The credit, in the film only. */
export const CREDIT = ["VOID / PARTICLE MEMORY by Mehran Ahmadi", "https://mehran-ahmadi.com/Particle-Memory-VOID/"];

/** The shortest time between two film frames (a little under 60 Hz). */
const MIN_FRAME_MS = 14.5;

/** A film's longest side: a film is for sending on, not a 4K master. */
export const FILM_LONG_SIDE = 1920;

const even = (n: number) => Math.max(2, 2 * Math.round(n / 2));

/**
 * The film's size: the screen's shape, or 9:16 cut from it, never larger
 * than the source and never longer than FILM_LONG_SIDE; even on both sides,
 * which H.264 asks for.
 */
export function filmSize(srcW: number, srcH: number, frame: FilmFrame, longSide = FILM_LONG_SIDE): { w: number; h: number } {
  let w = srcW;
  let h = srcH;
  if (frame === "vertical") {
    if (w / h > 9 / 16) w = (h * 9) / 16;
    else h = (w * 16) / 9;
  }
  const k = Math.min(1, longSide / Math.max(w, h));
  return { w: even(w * k), h: even(h * k) };
}

/**
 * The part of the source a film of `aspect` (w/h) takes: as tall or as wide
 * as the source allows, centred on (cx, cy) in 0..1 and kept inside it.
 */
export function cropRect(
  srcW: number,
  srcH: number,
  aspect: number,
  cx = 0.5,
  cy = 0.5
): { x: number; y: number; w: number; h: number } {
  let w = srcW;
  let h = srcH;
  if (w / h > aspect) w = h * aspect;
  else h = w / aspect;
  const x = Math.min(srcW - w, Math.max(0, cx * srcW - w / 2));
  const y = Math.min(srcH - h, Math.max(0, cy * srcH - h / 2));
  return { x, y, w, h };
}

/**
 * Where the light is, in 0..1: the brightness-weighted centre of a small
 * RGBA image. The 9:16 crop follows it, so a face held off the middle, or
 * carried by the camera's drift, stays in the frame. Null when the frame is
 * dark (nothing to follow).
 */
export function lightCentre(data: ArrayLike<number>, w: number, h: number): { x: number; y: number } | null {
  let sum = 0;
  let sx = 0;
  let sy = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const l = data[i] + data[i + 1] + data[i + 2];
      if (l < 24) continue; // the dark is not the subject
      sum += l;
      sx += l * (x + 0.5);
      sy += l * (y + 0.5);
    }
  }
  return sum > 0 ? { x: sx / sum / w, y: sy / sum / h } : null;
}

/**
 * ONE CYCLE: a breath of what is there, then the cycle's own way of
 * forgetting (DRIFT, where particles let go, then VOID), REMEMBER, and the
 * face held whole. Each state lasts as long as the piece authored it, in
 * simulation time - its progress - so a slow machine films the same cycle,
 * not a cut-short one. Each entry: the state, and how far through it the
 * film moves on.
 */
export const CYCLE: ReadonlyArray<{ state: MemoryStateName; until: number }> = [
  { state: "DRIFT", until: 1 },
  { state: "VOID", until: 0.7 },
  { state: "REMEMBER", until: 1 },
  { state: "RECONSTRUCT", until: 0.5 },
];
/** Wall seconds of what is there before the cycle begins. */
export const CYCLE_OPENING = 2;
/** However the machine runs, a cycle film ends by then. */
export const CYCLE_MAX_SECONDS = 120;

/**
 * Where ONE CYCLE is after this frame: `step` is the index into CYCLE (-1
 * for the opening), `seconds` the film's wall time, `progress` the memory's
 * progress through its state. Returns the next step; CYCLE.length is the end.
 */
export function cycleNext(step: number, seconds: number, progress: number): number {
  if (seconds >= CYCLE_MAX_SECONDS) return CYCLE.length;
  if (step < 0) return seconds >= CYCLE_OPENING ? 0 : -1;
  if (step >= CYCLE.length) return CYCLE.length;
  return progress >= CYCLE[step].until ? step + 1 : step;
}

/** "void-portrait-2026-12-04T10-00-00-9x16-cycle.mp4" */
export function filmName(source: string, stamp: string, choice: FilmChoice, mime: string): string {
  const name = (source || "void").replace(/\.[^.]+$/, "").replace(/[^\w-]+/g, "-").slice(0, 40);
  const tags = (choice.frame === "vertical" ? "-9x16" : "") + (choice.length === "cycle" ? "-cycle" : "");
  return `void-${name}-${stamp}${tags}.${extensionFor(mime)}`;
}

// --- The visitor's choice, remembered -------------------------------------------

const CHOICE_KEY = "void.film";

export function loadChoice(): FilmChoice {
  try {
    const raw = JSON.parse(localStorage.getItem(CHOICE_KEY) ?? "{}") as Partial<FilmChoice>;
    return {
      frame: raw.frame === "vertical" ? "vertical" : "screen",
      length: raw.length === "cycle" ? "cycle" : "free",
    };
  } catch {
    return { frame: "screen", length: "free" };
  }
}

function saveChoice(c: FilmChoice): void {
  try {
    localStorage.setItem(CHOICE_KEY, JSON.stringify(c));
  } catch {
    /* private mode: the choice lasts this visit */
  }
}

// --- The film -------------------------------------------------------------------------

interface Held {
  active: boolean;
  auto: boolean;
  memory: EngineParams["memory"];
  forceScale: number;
  turbulence: number;
  paused: boolean;
}

interface Film {
  recording: Recording;
  choice: FilmChoice;
  /** Gives the visitor's memory back (ONE CYCLE); runs once. */
  release(): void;
}

let film: Film | null = null;
let starting = false;
let chip: HTMLElement | null = null;
let card: HTMLElement | null = null;

const filmButton = () => document.querySelector<HTMLElement>('#void-topbar [data-action="film"]');

function light(on: boolean): void {
  const b = filmButton();
  b?.classList.toggle("on", on);
  b?.setAttribute("aria-pressed", String(on));
}

/** FILM / Shift R: start a film with the visitor's choice, or stop the one running. */
export function toggle(host: FilmHost): void {
  if (film) stop(host);
  else start(host, loadChoice());
}

export function isFilming(): boolean {
  return film !== null;
}

function stop(host: FilmHost): void {
  const f = film;
  if (!f) return;
  film = null;
  f.release();
  f.recording.stop();
  host.setFrameHook(null);
  light(false);
}

function start(host: FilmHost, choice: FilmChoice): void {
  if (film || starting) return;
  closeCard();
  removeChip();
  const src = host.canvas();
  const size = filmSize(src.width, src.height, choice.frame);
  const out = document.createElement("canvas");
  out.width = size.w;
  out.height = size.h;
  // In the page, out of sight: some browsers capture a detached canvas badly.
  Object.assign(out.style, { position: "fixed", left: "0", top: "0", width: "1px", height: "1px", opacity: "0", pointerEvents: "none" });
  out.setAttribute("aria-hidden", "true");
  document.body.appendChild(out);
  const ctx = out.getContext("2d", { alpha: false });
  if (!ctx) {
    out.remove();
    host.hint("THIS BROWSER CANNOT FILM", 4);
    return;
  }
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, size.w, size.h);
  const credit = creditImage(size.w, size.h);
  const aspect = size.w / size.h;

  // The 9:16 crop follows the light: a 32x18 probe every few frames.
  const probe = choice.frame === "vertical" ? document.createElement("canvas") : null;
  const probeCtx = probe?.getContext("2d", { willReadFrequently: true }) ?? null;
  if (probe) {
    probe.width = 32;
    probe.height = 32;
  }
  let cx = 0.5;
  let cy = 0.5;
  let aimX = 0.5;
  let aimY = 0.5;
  let frameNo = 0;
  let aimed = false;

  // ONE CYCLE borrows the memory; this is what it gives back.
  let held: Held | null = null;
  let t = 0;
  let step = -1;
  let last = performance.now();
  if (choice.length === "cycle") {
    const m = host.memory;
    held = {
      active: m.active,
      auto: m.auto,
      memory: { ...host.params.memory },
      forceScale: host.params.life.forceScale,
      turbulence: host.params.turbulence,
      paused: host.paused(),
    };
    if (held.paused) host.togglePause();
  }
  const borrowed = () => held !== null && film !== null;
  // Until the first cue the memory is as the visitor left it; after, the film holds it.
  let cued = false;
  const setState = (s: MemoryStateName) => {
    cued = true;
    host.memory.setState(s, false, true);
    host.memory.auto = false; // the film is the clock now, not the cycle
    if (s === "RECONSTRUCT") host.restoreMemory();
    host.panelState(s);
  };
  let released = false;
  const release = () => {
    if (released) return;
    released = true;
    window.removeEventListener("beforeunload", release, true);
    document.removeEventListener("visibilitychange", onHidden, true);
    const h = held;
    held = null;
    if (!h) return;
    if (h.paused && !host.paused()) host.togglePause();
    const m = host.memory;
    // A look or a gesture took the memory mid-film: theirs now, not ours to undo.
    if (!m.active || m.auto) {
      if (h.active && !cued) m.auto = h.auto;
      return;
    }
    if (h.active) {
      m.auto = h.auto;
      host.panelState(m.state);
    } else {
      m.active = m.auto = false;
      Object.assign(host.params.memory, h.memory);
      host.params.life.forceScale = h.forceScale;
      host.params.turbulence = h.turbulence;
      host.panelState("MANUAL");
    }
  };
  // Leaving the page mid-film: the visitor's own settings are what is saved.
  const onHidden = () => {
    if (document.visibilityState === "hidden") stop(host);
  };
  window.addEventListener("beforeunload", release, true);
  document.addEventListener("visibilitychange", onHidden, true);

  let painted = -Infinity;
  const draw = () => {
    const now = performance.now();
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (borrowed()) {
      t += dt;
      // Someone else took the memory (a look, a macro, the cycle key): the film ends there.
      const m = host.memory;
      if (m.auto || m.active !== (cued || (held?.active ?? false))) {
        stop(host);
        return;
      }
      const next = cycleNext(step, t, cued ? m.progress : 0);
      if (next !== step) {
        step = next;
        if (step >= CYCLE.length) {
          stop(host);
          return;
        }
        setState(CYCLE[step].state);
      }
    }
    // One film frame per screen frame, and never two within a frame's time:
    // a burst of renders would hand the encoder frames with the same timestamp.
    if (now - painted < MIN_FRAME_MS) return;
    const k = 1 - Math.exp(-Math.min(0.1, (now - painted) / 1000) / 0.9);
    painted = now;
    const s = host.canvas();
    if (s.width < 2 || s.height < 2) return;
    if (probe && probeCtx && frameNo++ % 6 === 0) {
      probeCtx.drawImage(s, 0, 0, probe.width, probe.height);
      const c = lightCentre(probeCtx.getImageData(0, 0, probe.width, probe.height).data, probe.width, probe.height);
      if (c) {
        aimX = c.x;
        aimY = c.y;
        // The first look sets the frame; after that it follows.
        if (!aimed) [cx, cy, aimed] = [aimX, aimY, true];
      }
    }
    // A slow operator, not a tracker: about a second to settle.
    cx += (aimX - cx) * k;
    cy += (aimY - cy) * k;
    const r = cropRect(s.width, s.height, aspect, cx, cy);
    ctx.drawImage(s, r.x, r.y, r.w, r.h, 0, 0, size.w, size.h);
    ctx.drawImage(credit, 0, 0);
  };

  starting = true;
  const mark = choice.length === "cycle" ? "● ONE CYCLE" : "● FILM";
  const rec = startRecording(out, host.audio(), (blob, mime) => {
    // The recorder can end by itself (an encoder error): end the film with it.
    if (film?.recording === rec) stop(host);
    out.remove();
    const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    deliver(host, blob, filmName(host.name(), stamp, choice, mime));
  }, mark);
  starting = false;
  if (typeof rec === "string") {
    out.remove();
    release();
    host.hint(rec, 4);
    return;
  }
  film = { recording: rec, choice, release };
  if (held) host.memory.auto = false;
  host.setFrameHook(draw);
  light(true);
  host.hint(
    choice.length === "cycle"
      ? "FILMING ONE CYCLE - FORGET, THEN REMEMBER"
      : `FILMING${choice.frame === "vertical" ? " 9:16" : ""} - TAP FILM TO STOP`,
    3
  );
}

/** The credit, drawn once: small, low, and quiet, in the bottom right corner. */
function creditImage(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  if (!g) return c;
  const short = Math.min(w, h);
  const size = Math.max(9, Math.round(short * 0.017));
  const margin = Math.round(short * 0.035);
  g.font = `${size}px ui-monospace, "SF Mono", "Cascadia Mono", Menlo, monospace`;
  if ("letterSpacing" in g) (g as unknown as { letterSpacing: string }).letterSpacing = `${(size * 0.12).toFixed(1)}px`;
  g.textAlign = "right";
  g.textBaseline = "alphabetic";
  g.shadowColor = "rgba(0,0,0,0.6)";
  g.shadowBlur = size * 0.4;
  g.fillStyle = "rgba(233,228,212,0.52)";
  g.fillText(CREDIT[0], w - margin, h - margin - size * 1.45);
  g.fillStyle = "rgba(233,228,212,0.38)";
  g.fillText(CREDIT[1], w - margin, h - margin);
  return c;
}

/**
 * A computer saves the film. A phone offers it to the share sheet, which
 * wants a fresh tap - a film that stopped itself has none - so the phone
 * shows SAVE FILM and shares from that tap.
 */
function deliver(host: FilmHost, blob: Blob, filename: string): void {
  const send = () =>
    void deliverMoment(blob, filename, {
      preferShare: host.coarse,
      nav: navigator,
      download(file, name) {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(file);
        a.download = name;
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      },
    }).then((outcome) => {
      if (outcome === "saved") host.hint("FILM SAVED", 3);
    });
  if (!host.coarse) {
    send();
    return;
  }
  removeChip();
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = "↓ SAVE FILM";
  b.setAttribute("aria-label", "Save the film");
  Object.assign(b.style, {
    position: "fixed",
    top: "calc(env(safe-area-inset-top) + 58px)",
    left: "50%",
    transform: "translateX(-50%)",
    zIndex: "130",
    font: "12px/1 ui-monospace, monospace",
    letterSpacing: "0.18em",
    color: "#e9e4d4",
    background: "rgba(0,0,0,0.78)",
    border: "1px solid rgba(233,228,212,0.35)",
    padding: "12px 16px",
    borderRadius: "4px",
  });
  b.addEventListener("click", () => {
    removeChip();
    send();
  });
  document.body.appendChild(b);
  chip = b;
  const mine = b;
  window.setTimeout(() => {
    if (chip === mine) removeChip();
  }, 60_000);
}

function removeChip(): void {
  chip?.remove();
  chip = null;
}

// --- The options: hold FILM, or right-click it ------------------------------------------

function closeCard(): void {
  card?.remove();
  card = null;
  document.removeEventListener("pointerdown", outside, true);
  document.removeEventListener("keydown", onKey, true);
}

function outside(e: Event): void {
  const t = e.target as Node | null;
  if (card && t && !card.contains(t) && !filmButton()?.contains(t)) closeCard();
}

function onKey(e: KeyboardEvent): void {
  if (e.key === "Escape") closeCard();
}

/** The film's two choices - frame and length - and START, beside the FILM button. */
export function options(host: FilmHost, anchor: HTMLElement): void {
  if (card) {
    closeCard();
    return;
  }
  if (film) return;
  const choice = loadChoice();
  const el = document.createElement("div");
  el.id = "void-film-card";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-label", "Film");
  const at = anchor.getBoundingClientRect();
  const width = 236;
  Object.assign(el.style, {
    position: "fixed",
    top: `${Math.round(at.bottom + 6)}px`,
    left: `${Math.round(Math.max(8, Math.min(window.innerWidth - width - 8, at.left + at.width / 2 - width / 2)))}px`,
    width: `${width}px`,
    boxSizing: "border-box",
    zIndex: "130",
    font: "11px/1.4 ui-monospace, monospace",
    letterSpacing: "0.12em",
    color: "#d6d6dc",
    background: "rgba(8,8,10,0.94)",
    border: "1px solid rgba(214,214,220,0.18)",
    borderRadius: "4px",
    padding: "10px",
    display: "grid",
    gap: "8px",
  });

  const row = <T extends string>(label: string, values: Array<[T, string, string]>, get: () => T, set: (v: T) => void) => {
    const r = document.createElement("div");
    r.setAttribute("role", "radiogroup");
    r.setAttribute("aria-label", label);
    Object.assign(r.style, { display: "grid", gridTemplateColumns: `repeat(${values.length}, 1fr)`, gap: "4px" });
    const btns: HTMLButtonElement[] = [];
    const paint = () =>
      btns.forEach((b, i) => {
        const on = values[i][0] === get();
        b.setAttribute("aria-checked", String(on));
        b.style.color = on ? "#e9e4d4" : "#8a8a94";
        b.style.borderColor = on ? "rgba(233,228,212,0.7)" : "rgba(214,214,220,0.15)";
      });
    for (const [v, glyph, text] of values) {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("role", "radio");
      Object.assign(b.style, {
        display: "grid",
        justifyItems: "center",
        gap: "4px",
        padding: "8px 4px",
        background: "transparent",
        border: "1px solid",
        borderRadius: "3px",
        font: "inherit",
        fontSize: "9px",
        cursor: "pointer",
      });
      const g = document.createElement("span");
      g.setAttribute("aria-hidden", "true");
      g.style.fontSize = "16px";
      g.style.lineHeight = "1";
      g.textContent = glyph;
      const l = document.createElement("span");
      l.textContent = text;
      b.append(g, l);
      b.addEventListener("click", () => {
        set(v);
        saveChoice(choice);
        paint();
      });
      btns.push(b);
      r.appendChild(b);
    }
    paint();
    return r;
  };

  el.append(
    row<FilmFrame>("Frame", [["screen", "▭", "AS SEEN"], ["vertical", "▯", "9:16"]], () => choice.frame, (v) => (choice.frame = v)),
    row<FilmLength>("Length", [["free", "●", "UNTIL TAP"], ["cycle", "↻", "ONE CYCLE"]], () => choice.length, (v) => (choice.length = v))
  );
  const go = document.createElement("button");
  go.type = "button";
  go.textContent = "● FILM";
  Object.assign(go.style, {
    padding: "10px",
    background: "rgba(233,228,212,0.08)",
    color: "#e9e4d4",
    border: "1px solid rgba(233,228,212,0.45)",
    borderRadius: "3px",
    font: "inherit",
    letterSpacing: "0.2em",
    cursor: "pointer",
  });
  go.addEventListener("click", () => {
    closeCard();
    start(host, choice);
  });
  el.appendChild(go);
  document.body.appendChild(el);
  card = el;
  document.addEventListener("pointerdown", outside, true);
  document.addEventListener("keydown", onKey, true);
}
