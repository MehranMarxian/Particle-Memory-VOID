import type { ModTarget } from "@/instrument/modulation";
import { FORM_IDS } from "@/sources/formIds";
import type { EngineParams } from "@/types";
import type { AudioSource } from "@/audio/audioReactive";
import {
  COLOR_MODES,
  GRADIENT_AXES,
  PARTICLE_SHAPES,
  type ColorMode,
  type GradientAxis,
  type ParticleShape,
  type VisualSettings,
} from "@/rendering/VisualSettings";
import { GRADIENT_PALETTE_NAMES, paletteStops } from "@/rendering/palette";
import type { MemorySystem } from "@/memory/MemorySystem";
import type { InteractionMatrix } from "@/particles/InteractionMatrix";
import { PRESET_DEFINITIONS, type PresetDefinition } from "@/presets/presets";
import {
  MACRO_LABELS,
  MACRO_ORDER,
  MACRO_TIPS,
  readMacro,
  type MacroName,
  type MacroValues,
} from "@/presets/macros";
import { icon, type IconName } from "./icons";
import { SIZE_MODES, type SizeMode } from "@/rendering/sizeClass";
import {
  CLIP_IDENTITIES,
  CLIP_LOOPS,
  CLIP_VIEWS,
  ECHO_BY,
  type ClipIdentity,
  type ClipLoop,
  type ClipSettings,
  type ClipView,
  type EchoBy,
} from "@/sources/clipSettings";
import { createCredit } from "./footer";
import "./panel.css";

/**
 * The studio (v0.11.0). The instrument is laid out like a painter's
 * application, so it can be read by position before it is read by word:
 *
 *   TOP BAR      the great gestures, each an icon with its name under it:
 *                SOURCE, GENESIS, RECONSTRUCT, RELEASE, PAUSE, CAPTURE -
 *                then the room (screensaver, exhibit, fullscreen), the
 *                window toggles, the guide and HIDE.
 *   TOOL RAIL    left edge. One icon per thing you can touch with your eyes
 *                (size, glow, colour, shape, trails, focus, hand, dots,
 *                species, sound). A tool opens a small flyout beside it.
 *   PROPERTIES   right edge (#panel). Every parameter, in sections that fold
 *                independently: MOTION, MEMORY, LIFE, FIELD, SCENT & HEAT,
 *                ECOLOGY, VISUAL, SOUND, EVOLVE, LAB.
 *   LOOKS DOCK   bottom. The looks as faces (Moon Dust first), and
 *                RANDOM / UNDO / RESET.
 *   PHONE        the panels become sheets behind a bottom bar, one at a time.
 *
 * Each panel can be closed, reopened from the top bar, and the layout is
 * remembered per browser. Built from declarative specs so a parameter is
 * still one line; nothing about behaviour lives here.
 */

export interface PanelCallbacks {
  onDensityChange(count: number): void;
  onAddSource(): void;
  onPreset(name: string): void;
  /** A macro slider moved. The app applies it and exits the authored cycle for engine macros. */
  onMacro(name: MacroName): void;
  onRandomize(): void;
  onUndo(): void;
  onReset(): void;
  /** `word`: what the status line calls it, where it goes by another name. */
  onReconstruct(word?: string): void;
  onRelease(word?: string): void;
  /** GENESIS: the ring of fire that re-forms the memory. */
  onGenesis(): void;
  onFullscreen(): void;
  onScreensaver(): void;
  onTogglePause(): void;
  onCapture(): void;
  /** FILM (0.16): start or stop a film; and its choices, beside `anchor`. */
  onFilm?(): void;
  onFilmOptions?(anchor: HTMLElement): void;
  onBackendToggle(): void;
  onSpeciesChange(n: number): void;
  onUserInteraction(): void;
  onToggleCycle(): void;
  onToggleGuide(): void;
  onEcologyToggle(): void;
  onSoundToggle(): void;
  onEvolveToggle(): void;
  onSoundSourceChange(): void;
  onSoundscapeToggle(): void;
  /** PRESENCE: the camera switch (the app owns the camera). */
  onPresenceToggle(): void;
  /** WIND: the camera switch for the room's movement (the app owns the camera). */
  onWindToggle(): void;
  /** EXHIBITION: the authored programme, inside the screensaver. */
  onExhibition(): void;
  /** FORM or KIN changed: the app redraws the memory or re-deals the species. */
  onFormChange?(): void;
  /** CUTOUT: forget the picture's background, or bring it back. */
  onCutoutToggle?(): void;
  /** PROGRAMME (0.13): add the memory now, remove a step, play or stop. */
  onProgrammeAdd?(): void;
  onProgrammeRemove?(index: number): void;
  onProgrammePlay?(): void;
  /** FORMS (0.13): remember a form; and which form the memory is now, if any. */
  onForm?(id: string): void;
  currentForm?(): string;
  /** STUDIO LINK (0.13): VOID's state out as OSC through the relay; and whether it is on. */
  onStudioToggle?(): void;
  isStudioLinked?(): boolean;
  /** DISCOVER (0.13): start or stop the background search for new looks. */
  onDiscover?(): void;
  /** A Found card was chosen, or forgotten. */
  onFoundLook?(id: string): void;
  onForgetFound?(id: string): void;
  /** SAVE / OPEN (0.12): the look as a file, with what it listens to. */
  onSaveLook?(): void;
  onOpenLook?(): void;
  /** A slider's listen dot was pressed (0.12): open its mapping beside `row`. */
  onListen?(target: string, row: HTMLElement): void;
  /** Whether a slider is listening to something right now. */
  isListening?(target: string): boolean;
}

export interface PanelApi {
  readonly element: HTMLElement;
  setSourceInfo(name: string, kind: string, detail: string, count: number): void;
  setCount(count: number): void;
  setActivePreset(name: string | null): void;
  /** Reflect the simulation-pause state on the PAUSE/PLAY action. */
  setPaused(paused: boolean): void;
  setState(name: string): void;
  setStats(text: string): void;
  setHint(text: string, seconds: number, sticky: boolean): void;
  setEvolve(text: string): void;
  clearHint(): void;
  toggleVisible(): void;
  refresh(): void;
  /** Every slider the modulation matrix can play, by id ("<object>.<key>"). */
  readonly targets: ReadonlyMap<string, ModTarget>;
  /** Repaint these sliders only (the matrix moved them). */
  syncTargets(ids: Iterable<string>): void;
  /** The Found row (0.13): what Discovery kept, newest last. */
  setFound(items: readonly { id: string; name: string; thumb: string; tip: string }[]): void;
  /** DISCOVER's state, and a line on what it has done. */
  setDiscovering(on: boolean, status: string): void;
  /** The programme's steps, whether it plays, and which step is on (-1: none). */
  setProgramme(steps: readonly string[], playing: boolean, index: number): void;
}

export type StudioPanel = "tools" | "props" | "looks";
type Layout = Record<StudioPanel, boolean>;
export const LAYOUT_KEY = "void.layout.v1";

function loadLayout(fallback: Layout): Layout {
  try {
    const raw = window.localStorage.getItem(LAYOUT_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<Layout>;
    return {
      tools: typeof parsed.tools === "boolean" ? parsed.tools : fallback.tools,
      props: typeof parsed.props === "boolean" ? parsed.props : fallback.props,
      looks: typeof parsed.looks === "boolean" ? parsed.looks : fallback.looks,
    };
  } catch {
    return fallback;
  }
}

function saveLayout(layout: Layout): void {
  try {
    window.localStorage.setItem(LAYOUT_KEY, JSON.stringify(layout));
  } catch {
    /* private mode: the layout is simply not remembered */
  }
}

/** A CSS gradient that previews an authored palette. */
export function paletteCss(name: string): string {
  const stops = paletteStops(name)
    .map((s) => `rgb(${s.rgb.map((v) => Math.round(v * 255)).join(",")}) ${Math.round(s.t * 100)}%`)
    .join(", ");
  return `linear-gradient(90deg, ${stops})`;
}

/** The face of a look with no thumbnail: its own palette as light. */
function presetSwatchCss(def: PresetDefinition): string {
  const mode = def.visual?.colorMode;
  if (mode === "gradient") {
    const stops = paletteStops(def.visual?.gradientPalette ?? "DUSK");
    const mid = stops[Math.floor(stops.length / 2)].rgb.map((v) => Math.round(v * 255)).join(",");
    const end = stops[stops.length - 1].rgb.map((v) => Math.round(v * 255)).join(",");
    return `radial-gradient(circle at 50% 55%, rgb(${end}) 0%, rgb(${mid}) 22%, rgba(0,0,0,0) 62%), #000`;
  }
  if (mode === "species" || mode === "random") {
    return "radial-gradient(circle at 35% 45%, #c4506e 0 10%, transparent 30%), radial-gradient(circle at 65% 40%, #4a9fd1 0 10%, transparent 30%), radial-gradient(circle at 50% 68%, #e3c24f 0 10%, transparent 30%), #000";
  }
  return "radial-gradient(circle at 50% 55%, #e8e8ee 0%, #6d6f78 20%, rgba(0,0,0,0) 60%), #000";
}

const SHAPE_PATHS: Record<ParticleShape, string> = {
  circle: "M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0",
  box: "M5 5h14v14H5z",
  triangle: "M12 4l8.5 15h-17z",
  ring: "M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0",
  star: "M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6-4.5-4.2 6.1-.7z",
};

function shapeGlyph(shape: ParticleShape): SVGSVGElement {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "18");
  svg.setAttribute("height", "18");
  svg.setAttribute("aria-hidden", "true");
  const p = document.createElementNS(ns, "path");
  p.setAttribute("d", SHAPE_PATHS[shape]);
  p.setAttribute("fill", "currentColor");
  p.setAttribute("fill-rule", "evenodd");
  svg.appendChild(p);
  return svg;
}

const COLOR_SWATCH: Record<ColorMode, string> = {
  monochrome: "linear-gradient(135deg, #2a2a30, #f2f2f6)",
  source: "linear-gradient(135deg, #7a5a3a 0 33%, #3f6f8f 33% 66%, #c9b28a 66%)",
  species: "linear-gradient(90deg, #c4506e 0 25%, #4a9fd1 25% 50%, #e3c24f 50% 75%, #5fbf87 75%)",
  random: "conic-gradient(#e0506a, #e3c24f, #5fbf87, #4a9fd1, #9a5fd1, #e0506a)",
  gradient: "linear-gradient(90deg, #232b4c, #9a456b, #f2ad61)",
};

export function createPanel(opts: {
  params: EngineParams;
  visual: VisualSettings;
  memory: MemorySystem;
  matrix: InteractionMatrix;
  speciesCount: number;
  currentCount: number;
  /** The live macro positions (the MOTION section reads and writes them). */
  macros: MacroValues;
  sound: { enabled: boolean; sensitivity: number; source: AudioSource };
  soundscape: { enabled: boolean; volume: number };
  evolve: { enabled: boolean; trialSeconds: number; mutation: number; phenotype: boolean; ecology: boolean };
  pointer: { strength: number; mode: number; ghost: boolean };
  callbacks: PanelCallbacks;
  /** Live backend label for the LAB's SIM button. */
  backend: () => "webgpu" | "gpu" | "cpu";
  ecology: {
    enabled: boolean;
    captureRadius: number;
    killChance: number;
    starveSeconds: number;
    ageRisk: number;
    reproductionSatiation: number;
    audioReactive: boolean;
  };
  ecologyEvents: { births: number; deaths: number };
  /** The visitor's camera switch (PRESENCE); the app turns it on and off. */
  presence: { enabled: boolean };
  /** The room's movement (WIND); strength is 0..2. */
  wind: { enabled: boolean; strength: number };
  /** The programme's settings (0.13): seconds each memory is given. */
  programme?: { seconds: number };
  /** CUTOUT's live state: a picture that can be cut, is cut, or is being cut. */
  cutout?: () => { available: boolean; active: boolean; busy: boolean };
  /** Called when a change needs the particle buffers re-baked (colour/shape). */
  onLookChange?: () => void;
  /** The 4D clip (4D memory): its settings, whether one plays, and where in it the present is. */
  clip?: {
    settings: ClipSettings;
    active(): boolean;
    label(): string;
    /** 0..1 through the clip. */
    fraction(): number;
    scrubTo(fraction: number): void;
    onChange(): void;
  };
}): PanelApi {
  const { params, visual, memory, callbacks, sound, evolve, pointer, soundscape, ecology, ecologyEvents, onLookChange, backend, macros, presence, wind } = opts;
  let speciesCount = opts.speciesCount;
  let currentCount = opts.currentCount;

  const syncFns: Array<() => void> = [];
  const syncAll = () => {
    for (const fn of syncFns) fn();
  };

  // The modulation matrix's targets (0.12): every slider over a known live
  // object, named "<object>.<key>" so a mapping survives a save and a file.
  const objectNames = new Map<object, string>();
  const nameObject = (obj: object, name: string) => {
    if (!objectNames.has(obj)) objectNames.set(obj, name);
  };
  nameObject(params, "params");
  for (const [k, v] of Object.entries(params)) if (v && typeof v === "object" && !Array.isArray(v)) nameObject(v, `params.${k}`);
  for (const [k, v] of Object.entries({ visual, sound, soundscape, evolve, pointer, ecology, wind })) nameObject(v, k);
  if (opts.programme) nameObject(opts.programme, "programme");
  const targets = new Map<string, ModTarget>();
  const targetSync = new Map<string, Array<() => void>>();
  let evolveReadout: HTMLElement | null = null;

  const studio = document.createElement("div");
  studio.id = "void-studio";

  // --- The status toast: hints, tips, errors. Touch has no hover, so rows
  // show their meaning here on a press-and-hold.
  const status = document.createElement("div");
  status.id = "panel-status";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  let statusTimer = 0;
  function showStatus(text: string, seconds: number, cls: "tip" | "error" | "" = ""): void {
    status.textContent = text;
    status.classList.remove("tip", "error");
    if (cls) status.classList.add(cls);
    status.classList.toggle("shown", text !== "");
    window.clearTimeout(statusTimer);
    if (seconds > 0) {
      statusTimer = window.setTimeout(() => {
        status.textContent = "";
        status.classList.remove("shown", "tip");
      }, seconds * 1000);
    }
  }

  function attachTip(row: HTMLElement, tip: string): void {
    let hold = 0;
    const label = row.querySelector("label");
    if (!label) return;
    label.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse") return; // hover already has the title
      hold = window.setTimeout(() => showStatus(tip, 2.6, "tip"), 350);
    });
    const cancel = () => window.clearTimeout(hold);
    label.addEventListener("pointerup", cancel);
    label.addEventListener("pointercancel", cancel);
    label.addEventListener("pointerleave", cancel);
  }

  /** An icon button with its name beneath (or beside, in a row). */
  function iconBtn(
    parent: HTMLElement,
    action: string,
    iconName: IconName,
    label: string,
    fn: () => void,
    title?: string
  ): HTMLButtonElement {
    const b = document.createElement("button");
    b.className = "ibtn";
    b.dataset.action = action;
    b.setAttribute("aria-label", title ?? label);
    b.title = title ?? label;
    const lbl = document.createElement("span");
    lbl.className = "lbl";
    lbl.textContent = label;
    b.append(icon(iconName), lbl);
    b.addEventListener("click", fn);
    parent.appendChild(b);
    return b;
  }

  function addSlider(
    body: HTMLElement,
    label: string,
    spec: { min: number; max: number; step: number },
    get: () => number,
    set: (v: number) => void,
    format: (v: number) => string,
    live: boolean,
    tip?: string
  ): void {
    const row = document.createElement("div");
    row.className = "row";
    if (tip) row.title = tip;
    const labelEl = document.createElement("label");
    labelEl.textContent = label;
    const input = document.createElement("input");
    input.type = "range";
    input.min = String(spec.min);
    input.max = String(spec.max);
    input.step = String(spec.step);
    input.value = String(get());
    input.setAttribute("aria-label", label);
    const val = document.createElement("span");
    val.className = "val";
    val.textContent = format(get());
    const paintFill = () => {
      const t = (Number(input.value) - spec.min) / Math.max(1e-9, spec.max - spec.min);
      input.style.setProperty("--fill", `${Math.max(0, Math.min(1, t)) * 100}%`);
    };
    paintFill();
    input.addEventListener("input", () => {
      const v = Number(input.value);
      set(v);
      val.textContent = format(v);
      paintFill();
      if (live) {
        callbacks.onUserInteraction();
        syncAll();
      }
    });
    if (!live) {
      input.addEventListener("change", () => callbacks.onUserInteraction());
    }
    row.append(labelEl, input, val);
    body.appendChild(row);
    if (tip) attachTip(row, tip);
    syncFns.push(() => {
      const v = get();
      input.value = String(v);
      val.textContent = format(v);
      paintFill();
    });
  }

  const num = (v: number) => v.toFixed(2);

  function addObjSlider(
    body: HTMLElement,
    label: string,
    obj: object,
    key: string,
    min: number,
    max: number,
    step: number,
    format: (v: number) => string,
    tip?: string
  ): void {
    const o = obj as unknown as Record<string, unknown>;
    addSlider(
      body,
      label,
      { min, max, step },
      () => Number(o[key] ?? 0),
      (v) => {
        o[key] = v;
      },
      format,
      true,
      tip
    );
    const name = objectNames.get(obj);
    const row = body.lastElementChild as HTMLElement | null;
    if (!name || !row) return;
    const id = `${name}.${key}`;
    if (!targets.has(id)) {
      targets.set(id, {
        id,
        label,
        min,
        max,
        get: () => Number(o[key] ?? 0),
        set: (v) => {
          o[key] = v;
        },
      });
    }
    // The row's own repaint, so the matrix can move just this slider.
    const paint = syncFns[syncFns.length - 1];
    const list = targetSync.get(id) ?? [];
    list.push(paint);
    targetSync.set(id, list);
    // The listen dot: map this slider to a sound band, MIDI or OSC.
    if (!callbacks.onListen) return;
    row.classList.add("listen");
    const dot = document.createElement("button");
    dot.className = "listen-dot";
    dot.type = "button";
    dot.setAttribute("aria-label", `${label}: listen`);
    dot.title = "Listen: let sound, MIDI or OSC play this slider";
    dot.addEventListener("click", (e) => {
      e.stopPropagation();
      callbacks.onListen?.(id, row);
    });
    row.appendChild(dot);
    const paintDot = () => {
      const on = callbacks.isListening?.(id) ?? false;
      dot.classList.toggle("on", on);
      dot.setAttribute("aria-pressed", String(on));
    };
    paintDot();
    syncFns.push(paintDot);
  }

  function addToggle(
    body: HTMLElement,
    label: string,
    get: () => boolean,
    set: (v: boolean) => void,
    onLabel: string,
    offLabel: string,
    tip?: string
  ): void {
    const row = document.createElement("div");
    row.className = "row";
    if (tip) row.title = tip;
    const lbl = document.createElement("label");
    lbl.textContent = label;
    const btn = document.createElement("button");
    btn.className = "switch";
    btn.setAttribute("role", "switch");
    const knob = document.createElement("span");
    knob.className = "knob";
    const text = document.createElement("span");
    text.className = "switch-text";
    btn.append(knob, text);
    const paint = () => {
      const on = get();
      text.textContent = on ? onLabel : offLabel;
      btn.classList.toggle("on", on);
      btn.setAttribute("aria-checked", String(on));
      btn.setAttribute("aria-label", `${label}: ${on ? onLabel : offLabel}`);
    };
    btn.addEventListener("click", () => {
      set(!get());
      paint();
      callbacks.onUserInteraction();
      syncAll();
    });
    paint();
    row.append(lbl, btn);
    body.appendChild(row);
    if (tip) attachTip(row, tip);
    syncFns.push(paint);
  }

  /**
   * A one-of-N row: a label plus a grid of buttons, one selected at a time.
   * `face` draws each option (a swatch, a glyph) so the choice is visible
   * before it is read. `visible` hides the row when it does not apply yet.
   */
  function addChoiceRow(
    body: HTMLElement,
    label: string,
    options: readonly string[],
    current: () => string,
    choose: (value: string) => void,
    tip?: string,
    visible?: () => boolean,
    face?: (option: string, button: HTMLButtonElement) => void
  ): void {
    const row = document.createElement("div");
    row.className = "row choice";
    if (tip) row.title = tip;
    const lbl = document.createElement("label");
    lbl.textContent = label;
    const grid = document.createElement("div");
    grid.className = face ? "choice-grid faces" : "choice-grid";
    const buttons = new Map<string, HTMLButtonElement>();
    for (const option of options) {
      const b = document.createElement("button");
      b.className = "chip";
      b.title = option.toLowerCase();
      b.setAttribute("aria-label", `${label}: ${option.toLowerCase()}`);
      if (face) face(option, b);
      else b.textContent = option.toUpperCase();
      b.addEventListener("click", () => {
        if (current() === option) return;
        choose(option);
        callbacks.onUserInteraction();
        syncAll();
      });
      buttons.set(option, b);
      grid.appendChild(b);
    }
    function paint(): void {
      const active = current();
      for (const [option, b] of buttons) {
        b.classList.toggle("on", option === active);
        b.setAttribute("aria-pressed", String(option === active));
      }
      if (visible) row.style.display = visible() ? "" : "none";
    }
    paint();
    syncFns.push(paint);
    row.append(lbl, grid);
    body.appendChild(row);
    if (tip) attachTip(row, tip);
  }

  function addNote(body: HTMLElement, text: string): HTMLElement {
    const note = document.createElement("div");
    note.className = "meta";
    note.textContent = text;
    body.appendChild(note);
    return note;
  }

  // Shared control groups: the tool flyouts and the properties sections draw
  // the same controls, so both stay in step through syncAll.
  const lookChanged = () => onLookChange?.();

  function colorControls(body: HTMLElement): void {
    addChoiceRow(
      body,
      "Color",
      COLOR_MODES,
      () => visual.colorMode,
      (v) => {
        visual.colorMode = v as ColorMode;
        lookChanged();
      },
      "Monochrome, the source's own colors, one hue per species, a seeded hue per particle, or an authored ramp.",
      undefined,
      (option, b) => {
        const sw = document.createElement("span");
        sw.className = "swatch";
        sw.style.background = COLOR_SWATCH[option as ColorMode];
        const t = document.createElement("span");
        t.className = "chip-text";
        t.textContent = option === "monochrome" ? "MONO" : option.toUpperCase();
        b.append(sw, t);
      }
    );
    addChoiceRow(
      body,
      "Ramp",
      GRADIENT_PALETTE_NAMES,
      () => visual.gradientPalette,
      (v) => {
        visual.gradientPalette = v;
        lookChanged();
      },
      "Authored gradient palettes.",
      () => visual.colorMode === "gradient",
      (option, b) => {
        const sw = document.createElement("span");
        sw.className = "swatch wide";
        sw.style.background = paletteCss(option);
        const t = document.createElement("span");
        t.className = "chip-text";
        t.textContent = option;
        b.append(sw, t);
      }
    );
    addChoiceRow(
      body,
      "Axis",
      GRADIENT_AXES,
      () => visual.gradientAxis,
      (v) => {
        visual.gradientAxis = v as GradientAxis;
        lookChanged();
      },
      "What the ramp is mapped across: a particle's own life, its distance from the camera or the centre, the scent and heat it moves through - or its history: how near it once came home, the fastest it ever moved, how long it has stayed in company.",
      () => visual.colorMode === "gradient"
    );
  }

  function shapeControls(body: HTMLElement): void {
    addChoiceRow(
      body,
      "Shape",
      PARTICLE_SHAPES,
      () => (visual.shapeBySpecies ? "" : visual.shape),
      (v) => {
        visual.shape = v as ParticleShape;
        visual.shapeBySpecies = false;
        lookChanged();
      },
      "Sprite shape, drawn analytically - no textures, no extra geometry.",
      undefined,
      (option, b) => b.appendChild(shapeGlyph(option as ParticleShape))
    );
    addToggle(
      body,
      "By species",
      () => visual.shapeBySpecies,
      (v) => {
        visual.shapeBySpecies = v;
        lookChanged();
      },
      "ON",
      "OFF",
      "Give each species its own shape, so the ecosystem reads at a glance."
    );
  }

  function trailControls(body: HTMLElement): void {
    addToggle(body, "Trails", () => visual.trails, (v) => (visual.trails = v), "ON", "OFF", "Afterimage of where the organism has been.");
    addObjSlider(body, "Length", visual, "trailDecay", 0.2, 0.95, 0.01, num, "How long the afterimage lingers.");
  }

  function densityControls(body: HTMLElement): void {
    addSlider(
      body,
      "Particles",
      // The menu ends where the GPU budget ends; the CPU backend clamps
      // further (see simPolicy) and says so when it does.
      { min: 1000, max: 50000, step: 1000 },
      () => currentCount,
      (v) => {
        currentCount = v;
        callbacks.onDensityChange(v);
      },
      (v) => `${(v / 1000).toFixed(0)}k`,
      false,
      "How many particles remember the source."
    );
  }

  function speciesControls(body: HTMLElement): void {
    const row = document.createElement("div");
    row.className = "row";
    row.title = "How many species share the memory.";
    const label = document.createElement("label");
    label.textContent = "Species";
    const input = document.createElement("input");
    input.type = "range";
    input.min = "2";
    input.max = "8";
    input.step = "1";
    input.value = String(speciesCount);
    input.setAttribute("aria-label", "Species");
    const val = document.createElement("span");
    val.className = "val";
    val.textContent = String(speciesCount);
    const paintFill = () => input.style.setProperty("--fill", `${((Number(input.value) - 2) / 6) * 100}%`);
    paintFill();
    input.addEventListener("input", () => {
      val.textContent = input.value;
      paintFill();
    });
    input.addEventListener("change", () => {
      speciesCount = Number(input.value);
      callbacks.onSpeciesChange(speciesCount);
      syncAll();
    });
    row.append(label, input, val);
    body.appendChild(row);
    attachTip(row, "How many species share the memory.");
    syncFns.push(() => {
      input.value = String(speciesCount);
      val.textContent = String(speciesCount);
      paintFill();
    });
  }

  function kinControls(body: HTMLElement): void {
    addChoiceRow(
      body,
      "Kin",
      ["mixed", "colour"],
      () => params.life.species,
      (v) => {
        params.life.species = v as typeof params.life.species;
        callbacks.onFormChange?.();
      },
      "MIXED spreads every species over the whole memory. COLOUR makes each species one of the memory's own colours."
    );
  }

  function formControls(body: HTMLElement): void {
    addChoiceRow(
      body,
      "Form",
      ["tone", "line"],
      () => params.memory.form,
      (v) => {
        params.memory.form = v as typeof params.memory.form;
        callbacks.onFormChange?.();
      },
      "How a photograph is remembered: TONE by its light, LINE by its contours, like a drawing of itself."
    );
  }

  function kernelControls(body: HTMLElement): void {
    addChoiceRow(
      body,
      "Kernel",
      ["pulse", "inverse", "linear"],
      () => params.life.kernel,
      (v) => {
        params.life.kernel = v as typeof params.life.kernel;
      },
      "The shape of the force between particles."
    );
  }

  function handControls(body: HTMLElement): void {
    addObjSlider(body, "Strength", pointer, "strength", 0, 3, 0.05, num, "How strongly the swarm leans toward your pointer.");
    addToggle(body, "Mode", () => pointer.mode > 0, (v) => (pointer.mode = v ? 1 : -1), "PULL", "PUSH", "Attract to the pointer, or push away from it.");
    addObjSlider(body, "Ripples", params.pointer, "ripple", 0, 2, 0.05, num, "Your movement rings the swarm like water.");
  }

  function soundControls(body: HTMLElement): void {
    addToggle(
      body,
      "Listen",
      () => sound.enabled,
      (v) => {
        sound.enabled = v;
        callbacks.onSoundToggle();
      },
      "ON",
      "OFF",
      "Music drives how the swarm looks; the audio is analysed here and never sent."
    );
    addObjSlider(body, "Sensitivity", sound, "sensitivity", 0.2, 3, 0.05, num, "How strongly sound moves the swarm.");
    addChoiceRow(
      body,
      "Input",
      ["mic", "tab"],
      () => sound.source,
      (v) => {
        sound.source = v as AudioSource;
        callbacks.onSoundSourceChange();
      },
      "Where the sound comes from: your microphone, or the audio of a tab you share."
    );
    addToggle(
      body,
      "Soundscape",
      () => soundscape.enabled,
      (v) => {
        soundscape.enabled = v;
        callbacks.onSoundscapeToggle();
      },
      "ON",
      "OFF",
      "A hum that rises with stress, and a whisper while the memory re-forms."
    );
    addObjSlider(body, "Volume", soundscape, "volume", 0, 1, 0.01, num, "How loud the soundscape is.");
  }

  // --- TOP BAR -----------------------------------------------------------------
  const topbar = document.createElement("header");
  topbar.id = "void-topbar";
  studio.appendChild(topbar);

  const brand = document.createElement("div");
  brand.className = "brand";
  brand.innerHTML = `<img src="${import.meta.env.BASE_URL}icons/void-64.png" alt="" /><span class="word">VOID</span>`;
  const stateChip = document.createElement("span");
  stateChip.id = "panel-state";
  stateChip.textContent = "RECONSTRUCT";
  brand.appendChild(stateChip);
  topbar.appendChild(brand);

  // The source chip: what VOID remembers, and the door to change it.
  const sourceChip = document.createElement("button");
  sourceChip.id = "panel-source-chip";
  sourceChip.addEventListener("click", () => callbacks.onAddSource());
  topbar.appendChild(sourceChip);

  const actions = document.createElement("div");
  actions.className = "actions";
  topbar.appendChild(actions);
  iconBtn(actions, "source", "source", "SOURCE", () => callbacks.onAddSource(), "Open a photo, model or point cloud (O)");
  // GENESIS is a look now (0.13): it lives in the looks dock, and N still runs it.
  // On a phone these two become REMEMBER and LET GO, on the main screen; the
  // bar keeps the few gestures a thumb reaches for most.
  iconBtn(actions, "reconstruct", "reconstruct", "RECONSTRUCT", () => callbacks.onReconstruct(), "Pull the swarm back into the memory (1)").classList.add("secondary");
  iconBtn(actions, "release", "release", "RELEASE", () => callbacks.onRelease(), "Let the memory go (4)").classList.add("secondary");
  // Simulation pause, distinct from the screensaver and the memory cycle:
  // steps stop, the camera and trails keep breathing.
  const pauseBtn = iconBtn(actions, "pause", "pause", "PAUSE", () => callbacks.onTogglePause(), "Hold the moment (.)");
  iconBtn(actions, "capture", "capture", "CAPTURE", () => callbacks.onCapture(), "Save this moment as an image (M)");
  // FILM: a tap starts and stops; a hold (or right-click) opens 9:16 and ONE CYCLE.
  // `filmHeld` swallows only the click that ends the same hold, never a later
  // one (a keyboard press on FILM has no pointer before it).
  let filmHeld = false;
  let filmTimer = 0;
  const filmBtn = iconBtn(actions, "film", "film", "FILM", () => {
    if (filmHeld) filmHeld = false;
    else callbacks.onFilm?.();
  }, "Film the piece (Shift R). Hold, or right-click, for 9:16 and one full cycle");
  const filmOptions = () => callbacks.onFilmOptions?.(filmBtn);
  filmBtn.addEventListener("pointerdown", (e) => {
    filmHeld = false;
    if (e.button !== 0) return;
    filmTimer = window.setTimeout(() => {
      filmHeld = true;
      filmOptions();
    }, 500);
  });
  const filmLift = () => {
    window.clearTimeout(filmTimer);
    if (filmHeld) {
      window.setTimeout(() => {
        filmHeld = false;
      }, 300);
    }
  };
  for (const ev of ["pointerup", "pointerleave", "pointercancel"]) filmBtn.addEventListener(ev, filmLift);
  filmBtn.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    window.clearTimeout(filmTimer);
    // A hold already opened the choices; a right-click opens them here.
    if (!filmHeld) filmOptions();
  });

  const room = document.createElement("div");
  room.className = "actions room";
  topbar.appendChild(room);
  iconBtn(room, "screensaver", "screensaver", "SCREENSAVER", () => callbacks.onScreensaver(), "Hands off; any input returns (S)");
  iconBtn(room, "exhibit", "exhibit", "EXHIBIT", () => callbacks.onExhibition(), "The piece plays itself for a room: every look, with its statement (X)");
  iconBtn(room, "fullscreen", "fullscreen", "FULLSCREEN", () => callbacks.onFullscreen(), "Fill the screen (F)");

  const windows = document.createElement("div");
  windows.className = "actions windows";
  topbar.appendChild(windows);

  // --- TOOL RAIL + FLYOUT ------------------------------------------------------
  const tools = document.createElement("nav");
  tools.id = "void-tools";
  tools.setAttribute("aria-label", "Tools");
  studio.appendChild(tools);
  const flyout = document.createElement("div");
  flyout.id = "void-flyout";
  flyout.hidden = true;
  studio.appendChild(flyout);

  interface ToolDef {
    id: string;
    icon: IconName;
    label: string;
    tip: string;
    build(body: HTMLElement): void;
    active?: () => boolean;
  }
  const TOOLS: ToolDef[] = [
    {
      id: "size",
      icon: "size",
      label: "SIZE",
      tip: "How big each particle is",
      build: (b) => {
        addObjSlider(b, "Size", visual, "particleSize", 0.4, 4, 0.05, num, "How big each particle is.");
        addObjSlider(b, "Opacity", visual, "opacity", 0.05, 1, 0.01, num, "How solid each particle is.");
      },
    },
    {
      id: "glow",
      icon: "glow",
      label: "GLOW",
      tip: "How much light each particle gives",
      build: (b) => addObjSlider(b, "Glow", visual, "glow", 0, 2, 0.05, num, "How much light each particle gives."),
    },
    { id: "color", icon: "color", label: "COLOR", tip: "Paint the swarm", build: colorControls },
    { id: "shape", icon: "shape", label: "SHAPE", tip: "Circles, boxes, triangles, rings, stars", build: shapeControls },
    { id: "trails", icon: "trails", label: "TRAILS", tip: "Afterimages of movement", build: trailControls, active: () => visual.trails },
    {
      id: "focus",
      icon: "focus",
      label: "FOCUS",
      tip: "Depth of field and fog",
      build: (b) => {
        addObjSlider(b, "Depth", visual, "dof", 0, 1, 0.01, num, "Depth-of-field focus falloff.");
        addObjSlider(b, "Fog", visual, "fogDensity", 0, 0.12, 0.002, (v) => v.toFixed(3), "How the far swarm fades into the dark.");
      },
      active: () => visual.dof > 0,
    },
    { id: "hand", icon: "hand", label: "HAND", tip: "What your pointer does to the swarm", build: handControls, active: () => pointer.strength > 0 || params.pointer.ripple > 0 },
    { id: "density", icon: "density", label: "DOTS", tip: "How many particles", build: densityControls },
    {
      id: "species",
      icon: "species",
      label: "KINDS",
      tip: "How many species, and how they touch",
      build: (b) => {
        speciesControls(b);
        kinControls(b);
        kernelControls(b);
      },
    },
    { id: "sound", icon: "sound", label: "SOUND", tip: "Listen, and let the swarm sing", build: soundControls, active: () => sound.enabled || soundscape.enabled },
    {
      id: "presence",
      icon: "presence",
      label: "YOU",
      tip: "Stand in front of the camera: the swarm remembers you, and feels you move",
      build: (b) => {
        addToggle(
          b,
          "Presence",
          () => presence.enabled,
          () => callbacks.onPresenceToggle(),
          "ON",
          "OFF",
          "The camera sees who stands here, and the swarm takes their shape. Walk away and it lets you go."
        );
        addNote(b, "STAND STILL FOR A MOMENT WHEN IT STARTS - IT LEARNS THE EMPTY ROOM FIRST.\nTHE CAMERA IS READ AT 96 X 72, IN GREY, AND NOTHING IS KEPT OR SENT.");
        addToggle(
          b,
          "Wind",
          () => wind.enabled,
          () => callbacks.onWindToggle(),
          "ON",
          "OFF",
          "The camera feels how the room moves. Wave and the swarm scatters; stand still and it re-forms."
        );
        addObjSlider(b, "Wind strength", wind, "strength", 0, 2, 0.05, num, "How hard your movement pushes the swarm.");
        addNote(b, "WIND COMPARES EACH FRAME WITH THE ONE BEFORE, A TWELFTH OF A SECOND APART.\nONLY THE DIRECTION AND AMOUNT OF MOVEMENT SURVIVE. NOTHING IS KEPT OR SENT.");
      },
      active: () => presence.enabled || wind.enabled,
    },
  ];

  const toolButtons = new Map<string, HTMLButtonElement>();
  const toolBodies = new Map<string, HTMLElement>();
  let openTool: string | null = null;

  const flyoutHead = document.createElement("div");
  flyoutHead.className = "flyout-head";
  const flyoutTitle = document.createElement("span");
  const flyoutClose = document.createElement("button");
  flyoutClose.className = "close";
  flyoutClose.setAttribute("aria-label", "Close");
  flyoutClose.appendChild(icon("close", 14));
  flyoutClose.addEventListener("click", () => setTool(null));
  flyoutHead.append(flyoutTitle, flyoutClose);
  flyout.appendChild(flyoutHead);

  for (const tool of TOOLS) {
    const b = iconBtn(tools, `tool-${tool.id}`, tool.icon, tool.label, () => setTool(openTool === tool.id ? null : tool.id), tool.tip);
    b.classList.add("tool");
    toolButtons.set(tool.id, b);
    const body = document.createElement("div");
    body.className = "flyout-body";
    body.hidden = true;
    tool.build(body);
    flyout.appendChild(body);
    toolBodies.set(tool.id, body);
    if (tool.active) {
      const active = tool.active;
      syncFns.push(() => b.classList.toggle("lit", active()));
    }
  }

  function setTool(id: string | null): void {
    openTool = id;
    flyout.hidden = id === null;
    for (const [tid, body] of toolBodies) body.hidden = tid !== id;
    for (const [tid, b] of toolButtons) {
      b.classList.toggle("on", tid === id);
      b.setAttribute("aria-expanded", String(tid === id));
    }
    if (id) {
      const def = TOOLS.find((t) => t.id === id)!;
      flyoutTitle.textContent = def.label;
      const b = toolButtons.get(id)!;
      const rect = b.getBoundingClientRect();
      flyout.style.top = `${Math.max(60, Math.min(rect.top, window.innerHeight - 320))}px`;
    }
  }
  window.addEventListener("pointerdown", (e) => {
    if (openTool === null) return;
    const t = e.target as Node | null;
    if (t && (flyout.contains(t) || tools.contains(t))) return;
    setTool(null);
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && openTool !== null) setTool(null);
  });

  // --- PROPERTIES (#panel) -----------------------------------------------------
  const panel = document.createElement("aside");
  panel.id = "panel";
  panel.setAttribute("aria-label", "Properties");
  studio.appendChild(panel);

  const head = document.createElement("div");
  head.className = "panel-head";
  const headTitle = document.createElement("span");
  headTitle.textContent = "PROPERTIES";
  const headClose = document.createElement("button");
  headClose.className = "close";
  headClose.setAttribute("aria-label", "Close properties");
  headClose.appendChild(icon("close", 14));
  headClose.addEventListener("click", () => closePanel("props"));
  head.append(headTitle, headClose);
  panel.appendChild(head);

  const sectionsEl = document.createElement("div");
  sectionsEl.className = "panel-sections";
  panel.appendChild(sectionsEl);

  function section(title: string, iconName: IconName, open = false): HTMLElement {
    const sec = document.createElement("section");
    sec.dataset.section = title;
    if (!open) sec.classList.add("closed");
    const h = document.createElement("h3");
    const btn = document.createElement("button");
    btn.className = "section-toggle";
    btn.setAttribute("aria-expanded", String(open));
    const t = document.createElement("span");
    t.className = "section-title";
    t.textContent = title;
    const chev = icon("chevron", 14);
    chev.classList.add("chev");
    btn.append(icon(iconName, 16), t, chev);
    btn.addEventListener("click", () => {
      const closed = sec.classList.toggle("closed");
      btn.setAttribute("aria-expanded", String(!closed));
    });
    h.appendChild(btn);
    const body = document.createElement("div");
    body.className = "section-body";
    sec.append(h, body);
    sectionsEl.appendChild(sec);
    return body;
  }

  // The macro layer: five expressive axes over the engine's real
  // parameters. Moving an engine macro exits the authored cycle (the app
  // does that - the panel only reports); ATMOSPHERE shapes the visual alone.
  const motionBody = section("MOTION", "motion", true);
  for (const name of MACRO_ORDER) {
    const macroName: MacroName = name;
    addSlider(
      motionBody,
      MACRO_LABELS[macroName],
      { min: 0, max: 1, step: 0.01 },
      // The live params, not a stored position: a look, the cycle or a
      // section slider may have moved them (readMacro).
      () => readMacro(macroName, params, visual),
      (v) => {
        macros[macroName] = v;
        callbacks.onMacro(macroName);
      },
      (v) => v.toFixed(2),
      true,
      MACRO_TIPS[macroName]
    );
  }

  const memBody = section("MEMORY", "memory");
  addToggle(
    memBody,
    "Cycle",
    () => memory.active && memory.auto,
    (v) => {
      memory.active = v;
      memory.auto = v;
      callbacks.onToggleCycle();
    },
    "AUTHORED",
    "MANUAL",
    "AUTHORED runs the memory cycle; MANUAL hands the parameters to you."
  );
  addObjSlider(memBody, "Memory", params.memory, "strength", 0, 20, 0.1, (v) => v.toFixed(1), "How strongly particles try to return to their source.");
  addObjSlider(memBody, "Decay", params.memory, "decay", 0, 3, 0.01, num, "How quickly individual particles forget.");
  addObjSlider(memBody, "Reconstruction", params.memory, "reconstructionEase", 0.5, 4, 0.05, num, "How the pull eases with distance.");
  addObjSlider(memBody, "Morph", params.memory, "morph", 0, 1, 0.05, num, "When the memory changes, how long and how wild the swarm's journey into the new one is. 0: it is reborn there instead.");
  if (callbacks.onForm) {
    addChoiceRow(
      memBody,
      "Forms",
      FORM_IDS,
      () => callbacks.currentForm?.() ?? "",
      (id) => callbacks.onForm?.(id),
      "Remember a form instead of a picture: the swarm travels into it."
    );
  }
  formControls(memBody);
  addChoiceRow(
    memBody,
    "Background",
    ["kept", "cut out"],
    () => (opts.cutout?.().active ? "cut out" : "kept"),
    () => callbacks.onCutoutToggle?.(),
    "CUTOUT: forget everything behind the subject of a photograph, so the swarm remembers only the subject.",
    () => opts.cutout?.().available === true
  );
  densityControls(memBody);

  // A body that moves (4D memory): how the clip plays, and how its past is held.
  if (opts.clip) {
    const clip = opts.clip;
    const cs = clip.settings;
    const clipBody = section("CLIP", "play");
    const status = addNote(clipBody, "");
    syncFns.push(() => {
      status.textContent = clip.active() ? clip.label() : "NO MOVING MEMORY: DROP A 4D CLIP (.clip.ply), OR TRY WALKER";
    });
    const changed = () => clip.onChange();
    const setting = (
      label: string,
      key: "speed" | "echoDepth" | "present" | "dust" | "fade" | "shear" | "slab",
      min: number,
      max: number,
      step: number,
      format: (v: number) => string,
      tip: string
    ) =>
      addSlider(clipBody, label, { min, max, step }, () => cs[key], (v) => {
        cs[key] = v;
        changed();
      }, format, true, tip);
    addToggle(clipBody, "Clip", () => cs.playing, (v) => {
      cs.playing = v;
      changed();
    }, "PLAYING", "HELD", "Let the moving memory move, or hold it at one moment (Q).");
    addSlider(
      clipBody,
      "Moment",
      { min: 0, max: 1, step: 0.001 },
      () => clip.fraction(),
      (v) => clip.scrubTo(v),
      (v) => v.toFixed(2),
      true,
      "Where in the clip the present is. Moving it holds the clip there (← →)."
    );
    setting("Speed", "speed", 0.1, 3, 0.05, (v) => `×${v.toFixed(2)}`, "How fast the clip plays (↑ ↓). REMEMBER runs it backwards on its own.");
    addChoiceRow(clipBody, "View", CLIP_VIEWS, () => cs.view, (v) => {
      cs.view = v as ClipView;
      changed();
    }, "NOW: the present. ECHO: each particle a moment late, the past coming apart. SCULPT: the whole clip at once, sheared through time. SLIT: a photo-finish (U).");
    addChoiceRow(clipBody, "Loop", CLIP_LOOPS, () => cs.loop, (v) => {
      cs.loop = v as ClipLoop;
      changed();
    }, "LOOP, PING-PONG, or HOLD the last moment (J).");
    addChoiceRow(clipBody, "Identity", CLIP_IDENTITIES, () => cs.identity, (v) => {
      cs.identity = v as ClipIdentity;
      changed();
    }, "TRACKED: each particle keeps its point of the body. RENEWED: the body drawn anew every instant (I).");
    addChoiceRow(clipBody, "Echo by", ECHO_BY, () => cs.echoBy, (v) => {
      cs.echoBy = v as EchoBy;
      changed();
    }, "ECHO: what makes a particle late. GRADIENT: the trailing side of the body. RANDOM, SPECIES, or HEAT (where the swarm works hardest).", () => cs.view === "echo");
    setting("Echo depth", "echoDepth", 0.05, 6, 0.05, (v) => `${v.toFixed(2)}s`, "ECHO: the oldest moment a particle chases, in seconds behind now.");
    setting("Present", "present", 0, 1, 0.01, num, "ECHO: how much of the swarm holds the present. Low spreads it evenly through its past.");
    setting("Dust", "dust", 0, 2, 0.01, num, "ECHO: how far the past comes apart into dust.");
    setting("Fade", "fade", 0, 1, 0.01, num, "ECHO: how much colour and light the past loses.");
    setting("Shear", "shear", 0, 4, 0.05, num, "SCULPT: how far each moment is set apart from the next, along the way the body goes.");
    setting("Slab", "slab", 0.25, 6, 0.05, num, "SLIT: how thick the slab of space each moment keeps.");
  }

  const lifeBody = section("LIFE", "life");
  addObjSlider(lifeBody, "Attraction", params.life, "attraction", 0, 2, 0.01, num, "How strongly compatible particles gather.");
  addObjSlider(lifeBody, "Flocking", params.life, "alignment", 0, 2, 0.01, num, "Each particle turns toward its neighbours' heading, as starlings do.");
  addObjSlider(lifeBody, "Repulsion", params.life, "repulsion", 0, 2, 0.01, num, "How strongly particles push apart.");
  addObjSlider(lifeBody, "Radius", params.life, "interactionRadius", 0.2, 2, 0.01, num, "How far particles sense each other.");
  addObjSlider(lifeBody, "Force", params.life, "forceScale", 0, 14, 0.1, (v) => v.toFixed(1), "Overall strength of the life forces.");
  addObjSlider(lifeBody, "Chaos", params.life, "chaos", 0, 1, 0.01, num, "Controlled instability in the organism.");
  addObjSlider(lifeBody, "Friction", params.life, "friction", 0.5, 0.98, 0.005, (v) => v.toFixed(3), "How quickly movement settles.");
  addObjSlider(lifeBody, "Core", params.life, "coreRadius", 0.1, 0.5, 0.01, num, "The personal space around each particle.");
  addToggle(lifeBody, "Life", () => params.lifecycle.enabled, (v) => (params.lifecycle.enabled = v), "ON", "OFF", "Particles are born from the memory, grow, age and dissipate.");
  addObjSlider(lifeBody, "Lifespan", params.lifecycle, "lifespan", 8, 180, 1, (v) => `${v.toFixed(0)}s`, "How long one particle lives before it returns to the source.");
  addObjSlider(lifeBody, "Spread", params.lifecycle, "spread", 0, 1, 0.05, num, "How far births are staggered, so the swarm never dies at once.");
  speciesControls(lifeBody);
  kinControls(lifeBody);
  kernelControls(lifeBody);

  const fieldBody = section("FIELD", "field");
  addObjSlider(fieldBody, "Turbulence", params, "turbulence", 0, 1, 0.01, num, "Curl noise stirring the field.");
  addObjSlider(fieldBody, "Wander", params, "wander", 0, 0.3, 0.005, num, "Smooth organic drift.");
  addObjSlider(fieldBody, "Drift", params, "drift", -1, 1, 0.01, num, "A constant current through the space.");
  addObjSlider(fieldBody, "Gravity", params, "gravity", -2, 2, 0.01, num, "A steady downward pull.");
  handControls(fieldBody);

  const scentBody = section("SCENT & HEAT", "heat");
  addToggle(scentBody, "Scent", () => params.scent.enabled, (v) => (params.scent.enabled = v), "ON", "OFF", "Leaves a fading trace of where the organism has been.");
  addObjSlider(scentBody, "Scent steer", params.scent, "steer", 0, 5, 0.05, num, "How strongly particles follow the scent.");
  addObjSlider(scentBody, "Scent deposit", params.scent, "deposit", 0, 2, 0.01, num, "How much scent each particle leaves.");
  addObjSlider(scentBody, "Scent fade", params.scent, "decay", 0.02, 0.95, 0.01, num, "How long past traces survive.");
  addToggle(scentBody, "Heat", () => params.heat.enabled, (v) => (params.heat.enabled = v), "ON", "OFF", "A second memory: warmth left where the swarm moves.");
  addObjSlider(scentBody, "Heat deposit", params.heat, "deposit", 0, 2, 0.02, num, "How much warmth each particle leaves behind.");
  addObjSlider(scentBody, "Heat decay", params.heat, "decay", 0.02, 0.95, 0.01, num, "How quickly the warmth cools away.");
  addObjSlider(scentBody, "Heat steer", params.heat, "steer", -2, 2, 0.05, num, "Negative flees the warmth, positive seeks it.");

  // The medium (0.12): child-simple on purpose - on/off, how much it swirls,
  // and the scars. The fine controls stay in the look data.
  const mediumBody = section("MEDIUM", "medium");
  addToggle(
    mediumBody,
    "Fluid",
    () => params.medium.enabled,
    (v) => (params.medium.enabled = v),
    "ON",
    "OFF",
    "The swarm moves through a medium it drags along; its wakes drift on after it has gone."
  );
  addObjSlider(mediumBody, "Swirl", params.medium, "stir", 0, 6, 0.1, num, "How strongly the medium stirs as the memory goes. Still while it remembers, carrying the swarm in eddies as it forgets. Drag through it: it follows your hand.");
  addObjSlider(mediumBody, "Light", visual, "mediumLight", 0, 3, 0.05, num, "The medium's own light: wakes and scars glowing in the space, even where no particle is.");
  addToggle(
    mediumBody,
    "Scars",
    () => params.scar.enabled,
    (v) => (params.scar.enabled = v),
    "ON",
    "OFF",
    "Patterns grow where memory was held and outlive it; the swarm finds them as it forgets, and they fade as it remembers."
  );

  const ecoBody = section("ECOLOGY", "ecology");
  addToggle(
    ecoBody,
    "Ecology",
    () => ecology.enabled,
    (v) => {
      ecology.enabled = v;
      callbacks.onEcologyToggle();
    },
    "ON",
    "OFF",
    "Predation, birth and death. Species that hunt eat, starve, and reproduce."
  );
  addObjSlider(ecoBody, "Reach", ecology, "captureRadius", 0.2, 3, 0.05, num, "How close a hunt has to get before it can succeed.");
  addObjSlider(ecoBody, "Kill", ecology, "killChance", 0, 3, 0.05, num, "How likely a hunt in range is to succeed.");
  addObjSlider(ecoBody, "Starve", ecology, "starveSeconds", 2, 60, 1, (v) => `${v.toFixed(0)}s`, "How long a hunter can go without a meal.");
  addObjSlider(ecoBody, "Age risk", ecology, "ageRisk", 0, 0.4, 0.005, (v) => v.toFixed(3), "Per-second mortality for spent particles.");
  addObjSlider(ecoBody, "Reproduce", ecology, "reproductionSatiation", 0.3, 3, 0.05, num, "How well fed a particle must be to leave offspring.");
  addToggle(
    ecoBody,
    "Sound",
    () => ecology.audioReactive,
    (v) => {
      ecology.audioReactive = v;
    },
    "ON",
    "OFF",
    "Let the room drive the ecology: loud is hungry, low end breeds, a transient startles."
  );
  {
    const readout = addNote(ecoBody, "");
    addNote(ecoBody, "CPU BACKEND ONLY - SWITCH IN THE LAB");
    syncFns.push(() => {
      readout.textContent = `+ ${ecologyEvents.births} BORN   - ${ecologyEvents.deaths} DIED`;
    });
  }

  const visBody = section("VISUAL", "visual");
  addObjSlider(visBody, "Size", visual, "particleSize", 0.4, 4, 0.05, num);
  addChoiceRow(
    visBody,
    "Particles",
    SIZE_MODES,
    () => visual.sizeMode,
    (m) => {
      visual.sizeMode = m as SizeMode;
      onLookChange?.();
    },
    "SOFT: sizes breathe with each particle's life and speed. DEFINITE: three fixed sizes - a grain of dust, a crisp disc, a mote large enough to carry its shape."
  );
  addObjSlider(visBody, "Glow", visual, "glow", 0, 2, 0.05, num);
  addObjSlider(visBody, "Opacity", visual, "opacity", 0.05, 1, 0.01, num);
  addObjSlider(visBody, "Depth", visual, "dof", 0, 1, 0.01, num, "Depth-of-field focus falloff.");
  addObjSlider(visBody, "Fog", visual, "fogDensity", 0, 0.12, 0.002, (v) => v.toFixed(3));
  addObjSlider(visBody, "Bloom", visual, "bloom", 0, 2, 0.05, num, "Light that spills from the brightest places.");
  addObjSlider(visBody, "Stretch", visual, "stretch", 0, 1, 0.05, num, "Fast particles drawn long along their motion, as light streaks.");
  addObjSlider(visBody, "Ribbons", visual, "ribbons", 0, 1, 0.05, num, "Each particle's last moments drawn as a thin fading path (GPU backends).");
  addToggle(
    visBody,
    "Tone",
    () => visual.toneMap === "agx",
    (v) => (visual.toneMap = v ? "agx" : "aces"),
    "AGX",
    "ACES",
    "How light becomes the image: ACES is the piece's own; AgX keeps colour in dense light."
  );
  trailControls(visBody);
  colorControls(visBody);
  shapeControls(visBody);

  const soundBody = section("SOUND", "sound");
  soundControls(soundBody);
  addNote(soundBody, "AUDIO STAYS IN THIS TAB - ANALYSED AND SYNTHESISED LOCALLY");

  // The programme (0.13): memories played in turn, morphing one into the next.
  let paintProgramme: (steps: readonly string[], playing: boolean, index: number) => void = () => {};
  if (callbacks.onProgrammePlay && opts.programme) {
    const progBody = section("PROGRAMME", "exhibit");
    const stepsEl = document.createElement("div");
    stepsEl.className = "choice-grid programme-steps";
    const actions = document.createElement("div");
    actions.className = "choice-grid";
    const addBtn = document.createElement("button");
    addBtn.className = "chip";
    addBtn.textContent = "+ THIS MEMORY";
    addBtn.title = "Add the memory you have now (a form, or what you brought) to the programme";
    addBtn.addEventListener("click", () => callbacks.onProgrammeAdd?.());
    const playBtn = document.createElement("button");
    playBtn.className = "chip";
    playBtn.textContent = "PLAY";
    playBtn.addEventListener("click", () => callbacks.onProgrammePlay?.());
    actions.append(addBtn, playBtn);
    const note = document.createElement("div");
    note.className = "programme-note";
    progBody.append(stepsEl, actions, note);
    addObjSlider(progBody, "Step", opts.programme, "seconds", 8, 180, 1, (v) => `${v.toFixed(0)}s`, "How long each memory is held before the next is found.");
    paintProgramme = (steps, playing, index) => {
      stepsEl.replaceChildren();
      steps.forEach((label, i) => {
        const chip = document.createElement("button");
        chip.className = "chip";
        chip.classList.toggle("on", playing && i === index);
        chip.textContent = `${i + 1} ${label} ×`;
        chip.title = "Remove from the programme";
        chip.setAttribute("aria-label", `Step ${i + 1}, ${label}: remove`);
        chip.addEventListener("click", () => callbacks.onProgrammeRemove?.(i));
        stepsEl.appendChild(chip);
      });
      note.textContent = steps.length ? "" : "Add memories, then PLAY: each is found, held, and let go into the next.";
      playBtn.textContent = playing ? "STOP" : "PLAY";
      playBtn.classList.toggle("on", playing);
      playBtn.setAttribute("aria-pressed", String(playing));
    };
    paintProgramme([], false, -1);
  }

  const evolveBody = section("EVOLVE", "evolve");
  addToggle(
    evolveBody,
    "Evolve",
    () => evolve.enabled,
    (v) => {
      evolve.enabled = v;
      callbacks.onEvolveToggle();
    },
    "ON",
    "OFF",
    "VOID searches its own species matrices and keeps what remembers better."
  );
  addObjSlider(evolveBody, "Trial", evolve, "trialSeconds", 2, 20, 0.5, (v) => `${v.toFixed(1)}s`, "How long each candidate gets to prove itself.");
  addObjSlider(evolveBody, "Mutation", evolve, "mutation", 0.02, 1, 0.01, num, "How far each child drifts from its parents.");
  addToggle(
    evolveBody,
    "Look",
    () => evolve.phenotype,
    (v) => {
      evolve.phenotype = v;
    },
    "ON",
    "OFF",
    "Let the search evolve each species' hue and shape alongside its behaviour. Appearance cannot be scored, so it rides the winner."
  );
  addToggle(
    evolveBody,
    "Ecology",
    () => evolve.ecology,
    (v) => {
      evolve.ecology = v;
    },
    "ON",
    "OFF",
    "Let the search evolve the ecology too: how far a hunt reaches, how deadly it is, who starves. Scored through the population."
  );
  evolveReadout = addNote(evolveBody, "IDLE");

  // THE LAB: how the piece runs rather than what it is.
  const labBody = section("LAB", "lab");
  {
    const simBtn = document.createElement("button");
    simBtn.className = "act sim";
    simBtn.title = "Switch the simulation backend. The GPU path is the showpiece; the CPU path is where the ecology lives.";
    simBtn.addEventListener("click", () => callbacks.onBackendToggle());
    labBody.appendChild(simBtn);
    const paintSim = () => {
      simBtn.textContent = `SIM: ${backend().toUpperCase()}`;
    };
    paintSim();
    syncFns.push(paintSim);
  }
  addToggle(labBody, "Ghost", () => pointer.ghost, (v) => (pointer.ghost = v), "ON", "OFF", "Replay the hand VOID recorded while the screensaver runs.");
  if (callbacks.onStudioToggle) {
    addToggle(
      labBody,
      "Studio link",
      () => callbacks.isStudioLinked?.() ?? false,
      () => callbacks.onStudioToggle?.(),
      "ON",
      "OFF",
      "Send VOID's state out as OSC (/void/state, /void/blend, the sound...) through the Studio Link relay: node studio-link/relay.mjs"
    );
  }
  addObjSlider(labBody, "Sync", params, "phaseCoupling", 0, 4, 0.05, num, "Couples particle rhythms into a shared heartbeat.");
  addObjSlider(labBody, "Scent affinity", params.environment, "scent", -2, 2, 0.05, num, "How much its own trail makes the swarm stickier (negative: looser).");
  addObjSlider(labBody, "Heat affinity", params.environment, "heat", -2, 2, 0.05, num, "How much its own warmth makes the swarm stickier (negative: looser).");
  {
    const reset = document.createElement("button");
    reset.className = "act";
    reset.textContent = "RESET LAYOUT";
    reset.title = "Bring back every panel where it started.";
    reset.addEventListener("click", () => {
      for (const k of Object.keys(layout) as StudioPanel[]) setPanelOpen(k, true);
    });
    labBody.appendChild(reset);
  }
  const stats = document.createElement("div");
  stats.id = "panel-stats";
  stats.textContent = "-";
  labBody.appendChild(stats);

  // The credit lives in the page footer (ui/footer.ts); the phone keeps its
  // own copy under the bottom bar, below.

  // --- LOOKS DOCK --------------------------------------------------------------
  const looks = document.createElement("div");
  looks.id = "void-looks";
  looks.setAttribute("aria-label", "Looks");
  studio.appendChild(looks);
  const looksHead = document.createElement("div");
  looksHead.className = "looks-head";
  const looksTitle = document.createElement("span");
  looksTitle.className = "looks-title";
  looksTitle.textContent = "LOOKS";
  const looksClose = document.createElement("button");
  looksClose.className = "close";
  looksClose.setAttribute("aria-label", "Close looks");
  looksClose.appendChild(icon("close", 14));
  looksClose.addEventListener("click", () => closePanel("looks"));
  looksHead.append(looksTitle, looksClose);
  looks.appendChild(looksHead);

  const looksRow = document.createElement("div");
  looksRow.className = "looks-row";
  looks.appendChild(looksRow);
  const presetGrid = document.createElement("div");
  presetGrid.className = "preset-grid";
  looksRow.appendChild(presetGrid);

  // Each look as a face: a static thumbnail (captured once from a fixed seed,
  // shipped in public/presets/), or - for a look without one - its own
  // palette as light. Static on purpose: a dozen live simulations to fill a
  // browser would work against every performance budget the piece keeps.
  const presetBtns = new Map<string, HTMLButtonElement>();
  for (const def of PRESET_DEFINITIONS) {
    const card = document.createElement("button");
    card.className = "preset-card";
    card.dataset.preset = def.name;
    if (def.witness) card.classList.add("witness");
    card.title = def.description;
    const face = document.createElement("span");
    face.className = "preset-face";
    face.style.background = presetSwatchCss(def);
    const img = document.createElement("img");
    img.loading = "lazy";
    img.alt = "";
    img.src = `${import.meta.env.BASE_URL}presets/${def.name}.png`;
    img.addEventListener("error", () => img.remove());
    face.appendChild(img);
    if (def.witness) face.appendChild(icon("witness", 16));
    const label = document.createElement("span");
    label.className = "preset-name";
    label.textContent = def.label.toUpperCase();
    card.append(face, label);
    card.setAttribute("aria-label", `${def.label}: ${def.description}`);
    card.addEventListener("click", () => callbacks.onPreset(def.name));
    presetGrid.appendChild(card);
    presetBtns.set(def.name, card);
  }

  // The Found row (0.13): Discovery's finds, after the authored looks.
  const foundLabel = document.createElement("span");
  foundLabel.className = "found-label";
  foundLabel.textContent = "FOUND";
  foundLabel.hidden = true;
  presetGrid.appendChild(foundLabel);
  const foundCards: HTMLElement[] = [];
  function renderFound(items: readonly { id: string; name: string; thumb: string; tip: string }[]): void {
    for (const c of foundCards) c.remove();
    foundCards.length = 0;
    foundLabel.hidden = items.length === 0;
    for (const item of items) {
      const card = document.createElement("button");
      card.className = "preset-card found";
      card.dataset.found = item.id;
      card.title = item.tip;
      card.setAttribute("aria-label", `${item.name}: ${item.tip}`);
      const face = document.createElement("span");
      face.className = "preset-face";
      const img = document.createElement("img");
      img.alt = "";
      img.src = item.thumb;
      face.appendChild(img);
      const forget = document.createElement("span");
      forget.className = "forget";
      forget.setAttribute("role", "button");
      forget.setAttribute("aria-label", `Forget ${item.name}`);
      forget.title = "Forget this find";
      forget.textContent = "×";
      forget.addEventListener("click", (e) => {
        e.stopPropagation();
        callbacks.onForgetFound?.(item.id);
      });
      face.appendChild(forget);
      const label = document.createElement("span");
      label.className = "preset-name";
      label.textContent = item.name.toUpperCase();
      card.append(face, label);
      card.addEventListener("click", () => callbacks.onFoundLook?.(item.id));
      presetGrid.appendChild(card);
      foundCards.push(card);
    }
  }

  const looksActions = document.createElement("div");
  looksActions.className = "looks-actions";
  looksRow.appendChild(looksActions);
  iconBtn(looksActions, "randomize", "random", "RANDOM", () => callbacks.onRandomize(), "A brand-new organism (undo is always there)");
  iconBtn(looksActions, "undo", "undo", "UNDO", () => callbacks.onUndo(), "Go back one step");
  iconBtn(looksActions, "reset", "reset", "RESET", () => callbacks.onReset(), "Back to the beginning");
  if (callbacks.onSaveLook) iconBtn(looksActions, "save-look", "saveLook", "SAVE", () => callbacks.onSaveLook?.(), "Save this look as a file, with what it listens to");
  if (callbacks.onOpenLook) iconBtn(looksActions, "open-look", "openLook", "OPEN", () => callbacks.onOpenLook?.(), "Open a look file");
  const discoverBtn = callbacks.onDiscover
    ? iconBtn(looksActions, "discover", "discover", "DISCOVER", () => callbacks.onDiscover?.(), "Let VOID search for new looks in the background, on your memory")
    : null;

  studio.appendChild(status);

  // --- Window management -------------------------------------------------------
  const touchPrimary =
    typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
  // A touch-primary device starts with the piece first: the tools and the
  // properties wait behind their top-bar toggles; the looks stay in reach.
  const layout: Layout = loadLayout({ tools: !touchPrimary, props: !touchPrimary, looks: true });
  const panelEls: Record<StudioPanel, HTMLElement> = { tools, props: panel, looks };
  const windowBtns = new Map<StudioPanel, HTMLButtonElement>();
  windowBtns.set("tools", iconBtn(windows, "window-tools", "panelLeft", "TOOLS", () => setPanelOpen("tools", !layout.tools), "Show or hide the tools"));
  windowBtns.set("props", iconBtn(windows, "window-props", "panelRight", "PANEL", () => setPanelOpen("props", !layout.props), "Show or hide the properties"));
  windowBtns.set("looks", iconBtn(windows, "window-looks", "panelBottom", "LOOKS", () => setPanelOpen("looks", !layout.looks), "Show or hide the looks"));
  iconBtn(windows, "help", "help", "HELP", () => callbacks.onToggleGuide(), "Controls guide (?)");
  const hideBtn = iconBtn(windows, "hide", "hideUi", "HIDE", () => setStudioVisible(false), "Hide everything - just the piece (P)");
  hideBtn.classList.add("panel-toggle");

  function setPanelOpen(which: StudioPanel, open: boolean): void {
    layout[which] = open;
    panelEls[which].hidden = !open;
    windowBtns.get(which)?.classList.toggle("on", open);
    windowBtns.get(which)?.setAttribute("aria-pressed", String(open));
    studio.classList.toggle(`no-${which}`, !open);
    if (which === "tools" && !open) setTool(null);
    saveLayout(layout);
  }
  for (const k of Object.keys(layout) as StudioPanel[]) setPanelOpen(k, layout[k]);

  // --- The phone: one bottom bar, one sheet at a time -------------------------
  // On a narrow screen the panels become sheets that rise from a bottom bar
  // (LOOKS / TOOLS / PANEL / MORE), one at a time, and the canvas stays
  // clear until a thumb asks for something. Desktop layout is untouched.
  const narrow = () => typeof window.matchMedia === "function" && window.matchMedia("(max-width: 760px)").matches;
  type Sheet = "looks" | "tools" | "props" | "more";
  let sheet: Sheet | null = null;

  const more = document.createElement("div");
  more.id = "void-more";
  more.setAttribute("aria-label", "More actions");
  studio.appendChild(more);
  const moreGrid = document.createElement("div");
  moreGrid.className = "more-grid";
  more.appendChild(moreGrid);
  iconBtn(moreGrid, "m-screensaver", "screensaver", "SCREENSAVER", () => callbacks.onScreensaver());
  iconBtn(moreGrid, "m-exhibit", "exhibit", "EXHIBIT", () => callbacks.onExhibition());
  iconBtn(moreGrid, "m-fullscreen", "fullscreen", "FULLSCREEN", () => callbacks.onFullscreen());
  iconBtn(moreGrid, "m-help", "help", "HELP", () => callbacks.onToggleGuide());

  // The piece's two gestures in plain words, always in reach above the bar.
  const gestures = document.createElement("div");
  gestures.id = "void-gestures";
  gestures.setAttribute("role", "group");
  gestures.setAttribute("aria-label", "Memory");
  studio.appendChild(gestures);
  const rememberBtn = iconBtn(gestures, "remember", "reconstruct", "REMEMBER", () => callbacks.onReconstruct("REMEMBER"));
  const letGoBtn = iconBtn(gestures, "let-go", "release", "LET GO", () => callbacks.onRelease("LET GO"));
  function lightGestures(state: string): void {
    const remembering = state === "RECONSTRUCT" || state === "REMEMBER";
    const lettingGo = state === "VOID";
    rememberBtn.classList.toggle("on", remembering);
    rememberBtn.setAttribute("aria-pressed", String(remembering));
    letGoBtn.classList.toggle("on", lettingGo);
    letGoBtn.setAttribute("aria-pressed", String(lettingGo));
  }
  lightGestures("");

  const nav = document.createElement("nav");
  nav.id = "void-mobile-nav";
  nav.setAttribute("aria-label", "Studio");
  studio.appendChild(nav);
  const sheetBtns = new Map<Sheet, HTMLButtonElement>();
  for (const [id, ic, label] of [
    ["looks", "looks", "LOOKS"],
    ["tools", "shape", "TOOLS"],
    ["props", "motion", "PANEL"],
    ["more", "more", "MORE"],
  ] as const) {
    sheetBtns.set(id, iconBtn(nav, `sheet-${id}`, ic, label, () => setSheet(sheet === id ? null : id)));
  }
  // The credit the desktop keeps in the properties footer, under the bar.
  nav.appendChild(createCredit("credit nav-credit"));

  function setSheet(next: Sheet | null): void {
    sheet = next;
    for (const [id, b] of sheetBtns) {
      studio.classList.toggle(`sheet-${id}`, id === next);
      b.classList.toggle("on", id === next);
      b.setAttribute("aria-expanded", String(id === next));
    }
    if (next !== "tools") setTool(null);
  }

  /** A panel's ×: closes the sheet on a phone, the panel on a desktop. */
  function closePanel(which: StudioPanel): void {
    if (narrow()) setSheet(null);
    else setPanelOpen(which, false);
  }

  // A touch on the piece itself puts the sheet away.
  window.addEventListener("pointerdown", (e) => {
    if (sheet === null) return;
    const t = e.target as Node | null;
    if (t && studio.contains(t)) return;
    setSheet(null);
  });

  const showPanelBtn = document.createElement("button");
  showPanelBtn.id = "panel-toggle-btn";
  showPanelBtn.setAttribute("aria-label", "Show the studio");
  showPanelBtn.append(icon("layout", 16), document.createTextNode("STUDIO"));
  showPanelBtn.style.display = "none";
  showPanelBtn.addEventListener("click", () => setStudioVisible(true));
  document.body.appendChild(showPanelBtn);

  let studioVisible = true;
  function setStudioVisible(visible: boolean): void {
    studioVisible = visible;
    studio.classList.toggle("stowed", !visible);
    showPanelBtn.style.display = visible ? "none" : "flex";
    if (!visible) {
      setTool(null);
      setSheet(null);
    }
  }

  syncAll();

  return {
    element: studio,
    targets,
    syncTargets(ids) {
      for (const id of ids) for (const fn of targetSync.get(id) ?? []) fn();
    },
    setFound: renderFound,
    setProgramme: (steps, playing, index) => paintProgramme(steps, playing, index),
    setDiscovering(on, status) {
      if (!discoverBtn) return;
      discoverBtn.classList.toggle("on", on);
      discoverBtn.setAttribute("aria-pressed", String(on));
      discoverBtn.title = status;
    },
    setSourceInfo(name, kind, detail, count) {
      // The chip is the door: what VOID remembers, and the tap that changes it.
      sourceChip.textContent = `${name} · ${count.toLocaleString()}`;
      sourceChip.title = `${kind.toUpperCase()} · ${detail} · tap to change`;
    },
    setCount(count) {
      currentCount = count;
      syncAll();
    },
    setActivePreset(name) {
      for (const [pname, btn] of presetBtns) {
        btn.classList.toggle("on", pname === name);
        btn.setAttribute("aria-pressed", String(pname === name));
      }
    },
    setPaused(paused) {
      const lbl = pauseBtn.querySelector(".lbl");
      if (lbl) lbl.textContent = paused ? "PLAY" : "PAUSE";
      pauseBtn.querySelector("svg")?.replaceWith(icon(paused ? "play" : "pause"));
      pauseBtn.classList.toggle("on", paused);
    },
    setState(name) {
      stateChip.textContent = name;
      lightGestures(name);
    },
    setStats(text) {
      stats.textContent = text;
    },
    setHint(text, seconds, sticky) {
      showStatus(text, sticky ? 0 : seconds, sticky ? "error" : "");
    },
    clearHint() {
      showStatus("", 0);
    },
    setEvolve(text) {
      if (evolveReadout) evolveReadout.textContent = text;
    },
    toggleVisible() {
      setStudioVisible(!studioVisible);
    },
    refresh() {
      syncAll();
    },
  };
}
