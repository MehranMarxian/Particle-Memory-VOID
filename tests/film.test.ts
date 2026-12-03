import { describe, expect, it } from "vitest";
import { CREDIT, CYCLE, CYCLE_MAX_SECONDS, CYCLE_OPENING, cropRect, cycleNext, filmName, filmSize, lightCentre } from "@/instrument/film";
import { MemorySystem } from "@/memory/MemorySystem";

describe("FILM (0.16)", () => {
  it("films the screen's shape, or 9:16 cut from it, at most 1920 long and even on both sides", () => {
    expect(filmSize(2500, 1406, "screen")).toEqual({ w: 1920, h: 1080 });
    expect(filmSize(1280, 721, "screen")).toEqual({ w: 1280, h: 722 });
    // A wide screen gives up its sides; a tall phone its top and bottom.
    expect(filmSize(2500, 1406, "vertical")).toEqual({ w: 790, h: 1406 });
    expect(filmSize(1170, 2532, "vertical")).toEqual({ w: 1080, h: 1920 });
    for (const [w, h] of [[1601, 899], [333, 999], [3840, 2160]]) {
      for (const f of ["screen", "vertical"] as const) {
        const s = filmSize(w, h, f);
        expect(s.w % 2).toBe(0);
        expect(s.h % 2).toBe(0);
        expect(Math.max(s.w, s.h)).toBeLessThanOrEqual(1920);
      }
    }
  });

  it("crops the film's shape around a centre, and never outside the picture", () => {
    expect(cropRect(1600, 900, 9 / 16)).toEqual({ x: 546.875, y: 0, w: 506.25, h: 900 });
    // Following a face held right of the middle.
    expect(cropRect(1600, 900, 9 / 16, 0.6).x).toBeCloseTo(960 - 253.125);
    // At the edge it stops at the edge.
    expect(cropRect(1600, 900, 9 / 16, 1).x).toBeCloseTo(1600 - 506.25);
    expect(cropRect(1600, 900, 9 / 16, 0).x).toBe(0);
    // A tall source loses top and bottom instead.
    const tall = cropRect(900, 2000, 9 / 16);
    expect(tall.w).toBe(900);
    expect(tall.h).toBeCloseTo(1600);
    expect(tall.y).toBeCloseTo(200);
    // The same shape as the source: the whole picture.
    expect(cropRect(1600, 900, 16 / 9)).toEqual({ x: 0, y: 0, w: 1600, h: 900 });
  });

  it("finds where the light is, and nothing in the dark", () => {
    const w = 8;
    const h = 4;
    const img = new Uint8ClampedArray(w * h * 4);
    expect(lightCentre(img, w, h)).toBeNull();
    // One bright column at x = 6.
    for (let y = 0; y < h; y++) img.set([200, 200, 200, 255], (y * w + 6) * 4);
    const c = lightCentre(img, w, h);
    expect(c?.x).toBeCloseTo(6.5 / 8);
    expect(c?.y).toBeCloseTo(0.5);
  });

  it("one cycle: a breath, forget (DRIFT, VOID), remember, held whole, then the film ends", () => {
    expect(CYCLE.map((c) => c.state)).toEqual(["DRIFT", "VOID", "REMEMBER", "RECONSTRUCT"]);
    expect(cycleNext(-1, CYCLE_OPENING - 0.1, 0)).toBe(-1);
    expect(cycleNext(-1, CYCLE_OPENING, 0)).toBe(0);
    expect(cycleNext(1, 10, 0.69)).toBe(1);
    expect(cycleNext(1, 10, 0.7)).toBe(2);
    expect(cycleNext(3, 40, 0.5)).toBe(CYCLE.length);
    // Stuck (paused elsewhere, a stalled tab): it still ends.
    expect(cycleNext(2, CYCLE_MAX_SECONDS, 0)).toBe(CYCLE.length);
  });

  it("drives a real memory through the cycle in simulation time, with the cycle's own clock stopped", () => {
    const m = new MemorySystem({ seed: 7 });
    m.active = m.auto = false; // a visitor in manual mode
    const dt = 1 / 60;
    let step = -1;
    let t = 0;
    const seen: string[] = [];
    while (step < CYCLE.length && t < CYCLE_MAX_SECONDS) {
      m.update(dt);
      t += dt;
      const next = cycleNext(step, t, step >= 0 ? m.progress : 0);
      if (next !== step) {
        step = next;
        if (step < CYCLE.length) {
          m.setState(CYCLE[step].state);
          m.auto = false;
          seen.push(m.state);
        }
      }
      // The memory never moves on by itself while the film holds it.
      if (step >= 0 && step < CYCLE.length) expect(m.state).toBe(CYCLE[step].state);
    }
    expect(seen).toEqual(["DRIFT", "VOID", "REMEMBER", "RECONSTRUCT"]);
    // The authored durations: about half a minute to a minute, never the cap.
    expect(t).toBeGreaterThan(25);
    expect(t).toBeLessThan(70);
  });

  it("a state the memory already sits in starts over, so the cycle never skips it", () => {
    const m = new MemorySystem({ seed: 3, startState: "DRIFT", auto: false });
    for (let i = 0; i < 60 * 30; i++) m.update(1 / 60);
    m.auto = false;
    m.setState("DRIFT");
    expect(m.progress).toBe(1); // as before: a no-op
    m.setState("DRIFT", false, true);
    expect(m.state).toBe("DRIFT");
    expect(m.progress).toBe(0);
  });

  it("names the film after the memory, its frame and its length", () => {
    const stamp = "2026-12-04T10-00-00";
    expect(filmName("void-portrait.webp", stamp, { frame: "screen", length: "free" }, "video/mp4;codecs=avc1,mp4a.40.2")).toBe(
      "void-void-portrait-2026-12-04T10-00-00.mp4"
    );
    expect(filmName("", stamp, { frame: "vertical", length: "cycle" }, "video/webm")).toBe("void-void-2026-12-04T10-00-00-9x16-cycle.webm");
  });

  it("credits the piece and its address", () => {
    expect(CREDIT[0]).toBe("VOID / PARTICLE MEMORY by Mehran Ahmadi");
    expect(CREDIT[1]).toBe("https://mehran-ahmadi.com/Particle-Memory-VOID/");
  });
});
