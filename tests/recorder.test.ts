import { describe, expect, it } from "vitest";
import { elapsedLabel, extensionFor, pickMime } from "@/instrument/recorder";
import { handleKey, SHORTCUT_ROWS, type ShortcutContext } from "@/ui/shortcuts";

describe("recording (0.12 slice 5)", () => {
  it("prefers MP4 (H.264 and AAC), falls back to WebM, or none", () => {
    expect(pickMime(() => true)).toBe("video/mp4;codecs=avc1.640028,mp4a.40.2");
    expect(pickMime((t) => t === "video/mp4")).toBe("video/mp4");
    // Firefox: no MP4 recording.
    expect(pickMime((t) => t.startsWith("video/webm"))).toBe("video/webm;codecs=vp9,opus");
    expect(pickMime((t) => t === "video/webm")).toBe("video/webm");
    // Opus or VP9 inside MP4 is never asked for: a phone plays them badly.
    expect(pickMime((t) => t === "video/mp4;codecs=avc1,opus" || t === "video/mp4;codecs=vp9,opus")).toBeNull();
    expect(pickMime(() => false)).toBeNull();
  });

  it("saves a film under the extension of what it recorded", () => {
    expect(extensionFor("video/mp4;codecs=avc1,mp4a.40.2")).toBe("mp4");
    expect(extensionFor("video/webm;codecs=vp9,opus")).toBe("webm");
  });

  it("shows the elapsed time as m:ss", () => {
    expect(elapsedLabel(0)).toBe("0:00");
    expect(elapsedLabel(61_500)).toBe("1:01");
    expect(elapsedLabel(-5)).toBe("0:00");
  });

  it("Shift R records; R alone still randomizes the organism", () => {
    const calls: string[] = [];
    const ctx = {
      randomizeMatrix: () => calls.push("random"),
      toggleRecording: () => calls.push("record"),
      captureMoment: () => calls.push("capture"),
      captureHiRes: () => calls.push("capture-4k"),
    } as unknown as ShortcutContext;
    expect(handleKey("R", ctx, { shiftKey: true })).toBe(true);
    expect(handleKey("r", ctx)).toBe(true);
    expect(calls).toEqual(["record", "random"]);
    const row = SHORTCUT_ROWS.find((r) => r.label === "Record");
    expect(row?.shiftKeys).toEqual(["R"]);
    // Every documented shifted key dispatches with Shift held.
    for (const r of SHORTCUT_ROWS) for (const k of r.shiftKeys ?? []) expect(handleKey(k, ctx, { shiftKey: true })).toBe(true);
    // Shift M is the 4K still; M alone the ordinary one.
    calls.length = 0;
    handleKey("M", ctx, { shiftKey: true });
    handleKey("m", ctx);
    expect(calls).toEqual(["capture-4k", "capture"]);
  });
});
