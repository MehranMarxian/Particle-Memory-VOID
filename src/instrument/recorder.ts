/**
 * Recording (0.12 slice 5; the FILM button since 0.16), a lazy chunk: a
 * canvas - the film's own, composited from the piece - plus the soundscape,
 * to a file made in the browser (MediaRecorder). While it runs, a REC mark
 * with the elapsed time sits at the top of the screen; it is never in the
 * recording, which takes the canvas alone.
 */
export interface Recording {
  stop(): void;
}

/**
 * MP4 (H.264 and AAC) first: it is what an iPhone records, and what a
 * phone's photo library takes. WebM where MP4 is not offered (Firefox).
 * Opus or VP9 inside MP4 pass isTypeSupported in Chromium but are poor
 * guests on a phone, so they are not asked for.
 */
const MIME_CHOICES = [
  "video/mp4;codecs=avc1.640028,mp4a.40.2",
  "video/mp4;codecs=avc1,mp4a.40.2",
  "video/mp4",
  "video/webm;codecs=vp9,opus",
  "video/webm;codecs=vp8,opus",
  "video/webm",
];

/** The first type this browser can record, MP4 before WebM, or null. */
export function pickMime(isSupported: (t: string) => boolean = (t) => MediaRecorder.isTypeSupported(t)): string | null {
  return MIME_CHOICES.find((t) => isSupported(t)) ?? null;
}

/** The file extension a recorded type is saved under. */
export function extensionFor(mime: string): "mp4" | "webm" {
  return mime.startsWith("video/mp4") ? "mp4" : "webm";
}

/** "m:ss" for the REC mark. */
export function elapsedLabel(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/**
 * Start recording `canvas` (and `audio`, when given). `onDone` gets the
 * file when it stops. Returns a message instead when recording cannot
 * start here.
 */
export function startRecording(
  canvas: HTMLCanvasElement,
  audio: MediaStream | null,
  onDone: (blob: Blob, mime: string) => void,
  mark = "● REC"
): Recording | string {
  if (typeof MediaRecorder === "undefined" || typeof canvas.captureStream !== "function") return "THIS BROWSER CANNOT RECORD";
  const mime = pickMime();
  if (!mime) return "THIS BROWSER CANNOT RECORD VIDEO";
  const stream = canvas.captureStream(60);
  for (const track of audio?.getAudioTracks() ?? []) stream.addTrack(track);
  let recorder: MediaRecorder;
  try {
    recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 12_000_000 });
  } catch {
    return "THIS BROWSER CANNOT RECORD";
  }
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  // The REC mark: outside the canvas, so never in the film.
  const markEl = document.createElement("div");
  markEl.setAttribute("role", "status");
  markEl.setAttribute("aria-live", "off");
  Object.assign(markEl.style, {
    position: "fixed",
    top: "10px",
    left: "50%",
    transform: "translateX(-50%)",
    zIndex: "40",
    font: "11px/1 ui-monospace, monospace",
    letterSpacing: "0.18em",
    color: "#e9e4d4",
    background: "rgba(0,0,0,0.55)",
    padding: "6px 10px",
    borderRadius: "4px",
    pointerEvents: "none",
  });
  const start = performance.now();
  const paint = () => (markEl.textContent = `${mark} ${elapsedLabel(performance.now() - start)}`);
  paint();
  document.body.appendChild(markEl);
  const timer = window.setInterval(paint, 500);

  recorder.onstop = () => {
    window.clearInterval(timer);
    markEl.remove();
    for (const t of stream.getVideoTracks()) t.stop();
    onDone(new Blob(chunks, { type: mime.split(";")[0] }), mime);
  };
  recorder.start(1000);
  return {
    stop() {
      if (recorder.state !== "inactive") recorder.stop();
    },
  };
}
