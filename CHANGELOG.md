# Changelog

Same shape as the piece itself: memory first, then life.

## [Unreleased]

### Added
- **FILM**, beside CAPTURE on a computer and in the phone's top bar: tap to
  start, tap to stop. `Shift R` does the same. Hold FILM, or right-click it, to
  choose the frame and the length; the choice is remembered.
- **9:16.** A vertical film, cut from the screen's own picture rather than
  rendered at another size: the camera keeps one vertical field of view, so a
  9:16 render frames exactly what the cut does, and nothing about the live view
  or its particle sizes changes. The cut follows the light, so a face held off
  the middle, or carried by the camera's drift, stays in the frame.
- **ONE CYCLE.** A film that plays the memory itself: a breath of what is there,
  DRIFT and VOID, REMEMBER, the face held whole. Each state lasts as long as the
  piece authored it, in simulation time. Then the film stops and gives back
  the visitor's settings, whether the memory cycle was running or the memory
  was held by hand. A look chosen mid-film ends the film and keeps the look.
- **A credit in the film only.** _VOID / PARTICLE MEMORY by Mehran Ahmadi_ and
  the piece's address, small and quiet in the bottom-right corner. The film is
  composited on its own canvas in the same task as the render, so the live
  canvas never carries it. Works on WebGL2 and on `?backend=webgpu`.
- **Phones save through the share sheet.** When a film ends, SAVE FILM opens
  it; a film that stopped itself has no tap of its own to share from.

### Changed
- **Films are MP4 (H.264, with AAC sound) where the browser records it**, which
  an iPhone's photo library takes; WebM remains for Firefox. A film is at most
  1920 pixels on its long side.

## [0.15.3] - 2026-11-06

### Added
- **Flocking** (LIFE > Flocking), in all three engines. Each particle flies its
  neighbours' heading at a cruising speed: the alignment rule of Reynolds' boids,
  self-propelled as in the Vicsek model. Without the cruising speed, matching
  velocities only brings a crowd to rest together. Off by default, so no other look
  changes. A test measures the flock's order parameter: random headings stay below
  0.2, and flocking turns them into one flock above 0.8 in four seconds.
- **Murmuration is a flock.** It flies with flocking on, held over the memory, with
  no species attraction and no scent steering: either one packed the birds into
  tight balls.

### Fixed
- **A particle at the lens fades out.** One that came within a few units of the
  camera was drawn as a disc that filled the middle of the frame: the bright balls
  in Aurora, Fireworks and Wake. Both renderers fade it out now.

## [0.15.2] - 2026-11-06

Particles first: every look holds its shape at any density, and reads as what it
was made to be.

### Fixed
- **Density-true life, in all three engines.** A particle felt the sum of every
  neighbour in reach, so at 50,000 particles a look tuned at 12,000 felt about four
  times its forces, and the swarm collapsed into tight beads in rows. Above 12,000
  each neighbour's force now shrinks in proportion, and the pull a particle feels
  stays what its look was tuned to (measured: 4.1 times without, within 20% with).
  Below 12,000 nothing changes. The WebGPU engine's own compensation above 50,000
  is folded into the same rule.
- **Choosing a look starts its memory whole.** A look with forgetting in it (Void,
  Chaos, Scan, Predator, Murmuration, Kin) left each particle's memory faded, and
  every look chosen after it inherited a swarm that had already forgotten, until
  RECONSTRUCT. A look still forgets; it now forgets from the beginning.
- **Sixteen looks no longer bead.** Since the species matrix began to act on WebGL2
  in 0.12, the looks tuned before it pulled their swarms into chains of beads. Their
  attraction is now 15% of what it was, as Moon Dust's was set to zero then for the
  same reason: Portrait, Organic, Scan, Architecture, Void, Chaos, Predator,
  Fireworks, Hearth, Traces, Exhale, Witness, Murmuration, Aurora, Sketch and Wake.
  Galaxy and Kin keep theirs: gathering into stars, and sorting by kind, is what they
  are about.

### Removed
- **The liquid skin and the Mercury look** (0.15.0). A surface is not a swarm, and
  it did not look right. The Skin slider is gone; a saved look that had one is
  unaffected.

### Added
- **A picture can carry its own depth.** A depth map (white near, black far) beside
  a picture decides how far each part of it stands out, instead of its brightness.
  Without one, a dark shadow beside a nose became a trench and a bright cheek stood
  out as far as the nose, which shows from the side. With one, the nose, lips and
  chin stand out.
- **The portrait has one:** `void-portrait.depth.png`, a starter map sculpted from
  simple forms placed by hand on the photograph (`scripts/depth/portrait-depth.py`),
  not estimated by any model. Paint over it, keeping its size and white-near, and
  the piece uses the painting. Only the bundled portrait looks for a depth map so
  far; any other picture keeps its depth from brightness.

## [0.15.0] - 2026-11-03

The memory materializes.

### Added
- **The liquid skin** (VISUAL > Skin, a lazy chunk). While the memory holds, the
  swarm condenses into one lit surface; as it goes, the surface melts back into
  the particles that were holding it. Screen-space fluid rendering after van der
  Laan et al. (2009): spheres splatted to half-size depth, smoothed with a filter
  that respects depth edges, and lit from the normals that depth implies. It
  draws on the WebGL2 and CPU engines. WebGPU keeps its particles for now.
- **Mercury**, a look built on it. Bring any memory: a look that sets the skin
  does not change what is remembered.

### Changed
- The quality governor sheds the skin last, after all the resolution: it is the
  look itself, and a lower resolution already makes it cheaper.

## [0.14.1] - 2026-11-03

### Fixed
- **LET GO lets go of the face.** In 0.14.0 the Portrait look barely loosened,
  and a pattern of cracks stayed in the face after either gesture, because the
  memory cycle gave life its full strength back. Portrait now does what moving
  bodies already did: while the memory holds, life goes nearly quiet, and it
  returns as the memory goes. Held, the face is clean; let go, it dissolves into
  beads of light inside its old outline; remembered, every particle comes home.

### Changed
- **The README opens on the piece:** one line, the live link, a clip of a face
  forming and returning, current images of the studio and the phone, a first
  minute, and browser support, privacy and license at a glance. The September
  screenshots are gone. `docs/media/` holds the clip and images.
- The research notes now say what shipped, what is planned and what is deferred.

## [0.14.0] - 2026-11-03

First Minute: a phone visitor meets a face, can let it go and bring it back,
and can keep the moment.

### Added
- **A portrait.** `void-portrait.webp`, a photograph by Mehran Ahmadi, joins the
  samples. A first visit on a touch device opens on it in the Portrait look,
  from the front, at 12,000 particles, and it keeps facing the visitor until a
  look or a finger moves it on. A visitor with a source of their own, or a
  saved state, never sees this.
- **REMEMBER and LET GO** sit above the phone's bottom bar, in words, and light
  with the memory's state. They were RECONSTRUCT and RELEASE, under MORE.
- **CAPTURE on a touch device offers the share sheet**, which is how a phone
  saves or sends a picture. Where a browser refuses, the file downloads.
- **The phone landing page shows a still and one door**, OPEN THE PIECE, instead
  of an embedded piece that took every swipe from the page.

### Changed
- **The Portrait look holds a face.** Since the species matrix began to act on
  WebGL2, its life forces pulled the swarm into a lattice. The memory is
  stronger now and life only murmurs. The look has a new face in the dock.
- A first visit by touch gets one line, HOLD A FINGER ON THE PIECE, instead of
  the guide. HELP is under MORE.

### Fixed
- Reloading with Witness as the saved look could stop the piece from starting
  when MORPH was above zero.

## [0.13.3] - 2026-11-03

### Fixed
- **A finger held still is now a hold.** The hold was only noticed when the
  browser sent a move, so a truly still finger never touched the swarm. It is
  read from the clock each frame now. A drag that returns to its start stays a
  drag, the finger left after a pinch orbits instead of holding, and a finger
  settling on the glass no longer nudges the camera. A long press no longer
  asks the browser for its menu.

### Changed
- **Witness says where its number comes from.** The four-second pulse stays:
  it is the headline figure 238 humanitarian organizations published in
  September 2022. The statement, the README and the look's description now
  name that source and date, the statement gives their own range of one death
  every 4.25 to 12 seconds, and the live count reads ESTIMATED. "Nothing in it
  is faster than the truth" is gone: four seconds is faster than that range.
  On a phone the count now sits above the bottom bar, clear of the source card.
- **Quiet text is readable.** Faint labels in the studio, the source card, the
  guide and the landing page rise to at least 4.5:1 against the dark.
- **The landing page's first steps work by touch.** They name what is on the
  screen; the keyboard shortcuts stay, for those with a keyboard.

### Added
- Faces for the five looks that had none: Witness, Murmuration, Aurora, Sketch
  and Kin.

## [0.13.2] - 2026-10-30

### Added: definite sizes
- **Particles** (VISUAL): SOFT, the piece's own, or DEFINITE. In DEFINITE each
  particle has one size for its whole life, set by its index: **dust** (one
  device pixel, hard, no halo, 85%), **grain** (a crisp disc, 12%) and
  **motes** (large enough to carry a shape and a halo, 3%). Breathing moves a
  particle's light instead of its size, defocus dims instead of growing, and
  edges are about a pixel of antialiasing, so a triangle has corners. Shapes
  appear on motes only: smaller, they could not be read.
- Sizes come from one module (`rendering/sizeClass.ts`), generated into GLSL
  and WGSL with an integer hash, so WebGL2 and WebGPU give every particle the
  same class. SOFT is unchanged, and remains the default.
- **Grain**, a look built on it: a memory drawn in single pixels of light. A
  look may now carry a density: Grain raises the swarm to 50,000 when chosen,
  and never lowers it.

## [0.13.1] - 2026-10-29

### Changed
- **The WALKER is a realistic human**: a Mixamo character walking (Adobe
  Mixamo, chosen and downloaded by Mehran), baked with the new baker: 41
  frames of 8,000 points at 15 fps, 2.7 s, 7.2 MB, turned to walk across the
  view so its past trails out behind it. The Walker look has a new face.
  The synthetic walker stays in `scripts/bake` (`--synthetic walker`).

### Added: bake a body (tools/bake-skinned.html)
- A dev page that turns a rigged, animated character (a Mixamo FBX with
  skin, or a GLB) into a 4D clip: points chosen once on the skin by area,
  carried through the animation by the model's own skinning, coloured from
  its textures, saved as a `.clip.ply`. For a realistic WALKER from Mixamo;
  the steps are in `docs/4d-memory.md`.
- A body with no walk of its own (a Mixamo character in its T-pose) takes
  one from a second file, a Mixamo animation "Without Skin", matched by bone
  name. A model with no animation now says so instead of baking 30 still
  frames, and textures that decode late (an FBX's embedded ones) are waited
  for, so the body keeps its skin.
- Dev server only: `POST /__void/sample?name=<name>.clip.ply` writes a baked
  clip into `public/samples` (how the WALKER was made).

## [0.13.0] - 2026-10-29 - "A body that moves"

The memory moves: a video, a 4D clip, a programme of memories becoming one
another. And the piece finds new looks of its own.

### Fixed
- **Turbulence no longer ratchets up through the cycle.** The memory states
  lifted turbulence with `max(turbulence, chaos)` on the live value and never
  let it down, so one pass through VOID left every look at 0.25 turbulence,
  noisy and wobbly, until it was chosen again. The state's chaos now lifts
  the look's own turbulence and lets it back down.
- **Moon Dust is calm again** (attraction and repulsion 0, Mehran's call):
  since the species matrix acts on every engine (0.12), 1.1 / 0.9 held the
  swarm 0.44 from its memory and kept it seething; at 0 / 0 it sits at 0.12
  and moves a third less.
- **Genesis gives the look back.** The fire borrowed the authored cycle and
  kept it: after it settled, a look chosen by hand ran at the cycle's memory
  and life instead of its own. It now returns to exactly the look.
- Checked in the running app: every look applies exactly its own values
  (memory, life, field, visual), and all 21 hold 60 fps with no NaN.

### Changed
- **Genesis is a look**, in the looks dock with its own face, not a button on
  the top bar. `N` still lights it over any look.
- **Walker is a look**: it brings the walker clip with it, in its own colour,
  life quiet.

### Added: the 0.13 pieces already live
- **Discovery** (DISCOVER): VOID searches for new looks in the background;
  the Found row keeps four.
- **Studio Link**: OSC both ways between VOID and the studio, through a
  zero-dependency relay.
- **Splat memories**: Gaussian-splat scenes (.ply and .splat) as memories.
- **Metamorphosis**: a new memory is a journey, not a rebirth (MEMORY >
  Morph); a library of **forms** to remember and morph between; the
  **PROGRAMME**, memories played in turn, one forgetting itself into the next.
- **Shift M** saves the moment in 4K.
- **Moving memories**: a video as the memory.
- The eager JS budget is 230 kB.

### Added: a body that moves (4D memory, stage 2)
- **CLIP**, a new kind of memory: a 4D clip (a PLY with `t`, and `id` when
  the body is tracked) is told apart by its header and plays. The card says
  `CLIP · 45 FRAMES · 3.0 s · 12,000 PARTICLES` with the clip's middle
  moment as its face; it survives a reload like any source (up to 64 MB,
  and a larger clip says it will not be kept). **WALKER** on the empty card
  now plays the walker clip. The clip code is a lazy chunk (6.5 kB gzip).
- **The present, and its past** (ECHO, the default view): most of the swarm
  holds the present crisp while the trailing side of the body comes apart
  into dust that keeps less colour and light the older it is, after the
  reference Mehran gave on 28 Oct 2026. Echo by GRADIENT (the trailing
  side), RANDOM, SPECIES or HEAT; Echo depth, Present, Dust, Fade.
- **Views** (`U`): NOW, ECHO, SCULPT (the whole clip at once, sheared through
  time) and SLIT (a photo-finish), the time sculptures of stage 1 done live.
- **The clip clock**: `Q` play / hold, `J` LOOP / PING-PONG / HOLD, `←` `→`
  scrub a frame, `↑` `↓` speed, and a CLIP section in the panel with a
  Moment slider. Frames are interpolated, so motion is smooth at any speed.
  The clock runs on the simulation's own time: a machine that falls behind
  slows the body with the swarm.
- **Identity** (`I`): TRACKED keeps each particle on its point of the body
  (by id, dealt by seed, so `[` `]` keep every particle where it was);
  RENEWED draws the body anew every instant. Past the body's own points, a
  particle sits between a point and one of its neighbours on the body, so
  a dense swarm fills the surface instead of beading on the points.
- **A body that travels walks on**: framed by the body, not the path, held
  at the middle of the view, and looped on a treadmill so the last frame
  glides into the first a step further on. Without it the echo tore across
  the path at every loop.
- **One target array for every engine**: targets are written on the CPU
  every frame and uploaded by each engine. Measured in the running app:
  CPU, WebGL2 and WebGPU receive identical targets (difference 0). Both GPU
  engines pack through one helper, and WebGPU no longer allocates on every
  upload.

### Added: the memory states in time
- Each state carries optional time fields (`lag`, `lagGrowth`, `scatter`,
  `clockRate`), eased by the same smoothstep as the rest. RECONSTRUCT
  follows the present; ALIVE a tenth of a second late; DRIFT lets the
  moment it holds slip further behind (retention, up to 6 s); VOID forgets
  which moment each particle belongs to; REMEMBER rewinds the clock while
  the swarm finds its way back. Manual control eases time back to the
  present. A state without the fields leaves time alone.
- While a clip is the memory, life yields further in RECONSTRUCT and
  REMEMBER, in proportion to the density (a thin limb beads into droplets
  under the swarm's cohesion: measured on the walker, the usual force broke
  it at every density).

### Changed
- **Evolution** on a moving memory scores a trial by its mean distance over
  its second half, not by where the body happened to be at its end.
- **The screensaver** lists `.ply` files in `Documents\VOID\Sources`, so a
  clip placed there plays in it.

### Added: the 4D clip and the time sculpture (4D memory, stage 1)
- **`scripts/bake/bake_time_sculpture.py`**: a moving body baked into
  VOID. It writes a **4D clip** (`<name>.clip.ply`: one binary PLY whose
  points also carry `t`, the second they belong to, and `id`, which body
  point they are) and a **time sculpture** from it (`<name>.sculpture.ply`),
  a still point cloud the piece already remembers.
  - Five sculptures (`--mode`): SCULPT (every moment at once, sheared
    through time), ECHO (every Nth frame, the past sparser and darker),
    STROBE (a comb of frames), SLIT (a slab of space per frame, stacked
    into a photo-finish), FIREBRAND (one point's path as a line of light,
    over an exposure of 0 to N seconds). `--color time` lights the past
    dim and the present bright.
  - Three ways in: `--synthetic walker|dancer|firebrand` (procedural
    bodies with true ids, no ML), `--frames "<dir>/*.ply"` (per-frame
    clouds such as a Record3D export, followed by nearest-neighbour
    chaining), and an optional `--video` path for a CUDA PC (rembg or SAM
    mask, Depth Anything V2 Small depth, `requirements-ml.txt`). The
    video path is tested with a mocked 3-frame input; no model is
    downloaded by the tests.
  - Core is Python 3.11 and numpy. 90 frames of 12,000 points is 23.7 MB;
    the script prints every file's size and warns past 25 MB (the piece
    keeps sources across reloads up to 64 MB).
- A small walker sculpture (`public/samples/void-walker.sculpture.ply`, its
  echoes) and a small walker clip (`void-walker.clip.ply`, 45 frames of
  3,000 points, 3 MB) ship as samples.
- A 4D clip already loads as an ordinary point cloud: every moment at
  once, the body smeared along its path. The PLY reader always ignored
  properties it does not know; it now reads a million-point clip in about
  a third of a second instead of half (each value no longer looks up its
  property by name).

## [0.12.0] - 2026-10-09 - "The Cathedral"

Scale, a medium to live in, light, and an instrument to play it with
(`docs/PLAN-0.12.0.md`, slices 1-5). Everything new is off until a look or
the visitor turns it on: the looks that shipped before render as they did.
The eager bundle is 216.9 kB gzip of its 220 kB budget; every new part
loads on demand.

### Added: the WebGPU engine
- A third backend in raw WebGPU/WGSL (`?backend=webgpu`, opt-in): the
  WebGL2 force model line for line, a GPU spatial hash for the neighbours,
  and its own renderer. The piece boots on WebGL2 and hands the live swarm
  over; a lost device falls back once, with a hint. 500k particles cost
  under half a millisecond of simulation on the reference GPU.
- Parity across all three engines: the WebGL2 species matrix now acts, and
  the CPU engine deals every species.

### Added: the medium (MEDIUM)
- The swarm lives in a fluid: a 64³ incompressible medium (stable fluids,
  vorticity confinement) that it drags and is carried by. Still while the
  piece remembers, stirred in eddies as it forgets; drag through it and
  it follows your hand.
- **Scars**: Gray-Scott reaction-diffusion seeded where memory is held.
  They outlive the swarm, steer it, and withdraw as it remembers.
- On WebGPU and WebGL2. New look: **Wake** - *"What leaves still moves the
  world it left. Forgetting is not an empty place."*

### Added: the light
- **Bloom**, and **AgX** beside ACES (VISUAL > Tone).
- **The medium's light** (MEDIUM > Light): the scars' surfaces glowing at
  their rims, translucent membranes in the space where no particle is.
- **Stretch**: fast particles drawn as streaks along their motion.
- **Ribbons**: each particle's last moments as a thin fading path (GPU
  backends).
- **HISTORY colour**: three gradient axes for what each particle has lived
  through - APPROACH (how near it came home), SPEED (the fastest it moved),
  DWELL (how long it stayed in a crowd).
- The quality governor sheds the medium's light, then bloom, before any
  resolution. Captures include the whole chain.

### Added: the instrument
- **The modulation matrix**: a listen dot beside every slider maps it to a
  sound band (LEVEL, BASS, MID, TREBLE, each shaped by gain, curve, attack
  and decay), a MIDI control (learned by moving it) or an OSC address
  (through a WebSocket bridge), over a range of the slider's own.
- **Look files**: SAVE and OPEN a look, with what it listens to, as JSON.
  Opened files are validated, capped at 1 MB, and held to every slider's
  range.
- **Shift R** records the piece and its soundscape to WebM, with a REC mark
  outside the frame. (R still randomizes the organism.)

## [0.11.2] - 2026-10-01

What the piece learned from OpenCV. It uses the ideas, not the library:
VOID's own small versions of classic image operations, written for its
sizes, with no OpenCV code and no binary (`docs/PLAN-NEXT.md`, item 1). The
eager bundle grows by about 3 kB gzip; the cut-out code loads on demand.

### Added: Wind (`W`)
- **Wind**: the camera feels how the room moves. Two consecutive 96×72 grey
  frames are compared in 8×8 blocks (block matching, brightness-invariant),
  the coherent motion becomes a push on the swarm, and the amount of motion
  becomes agitation: waving stirs the swarm and loosens its pull on the
  memory, standing still lets it re-form within a couple of seconds. The
  push is mirrored, like the silhouette, so a hand moving right pushes the
  reflection left.
  - It is a true acceleration on both engines (one `uWind` uniform; the CPU
    and GPU read agitation through the same helpers in `src/input/wind.ts`).
  - Presence and Wind share one camera, opened when either is on and
    closed when both are off; toggling quickly can never leave it running.
  - Safe by construction: every value is clamped and NaN-proof, a stalled
    camera or hidden tab releases the swarm, reduced motion softens it, and
    undo and looks never set or restore the wind.
  - Privacy: the only thing kept is the previous 96×72 grey frame, for a
    twelfth of a second. Nothing is recorded, stored or sent.
  - *"It can only remember you when you stand still."*

### Added: CUTOUT
- **CUTOUT** (the YOUR MEMORY card, and MEMORY > Background): forget
  everything behind the subject of a photograph. A GrabCut-style
  segmentation: colour models for subject and background, refined by an
  exact minimum graph cut (Dinic), at a reduced size and upsampled. It takes
  about half a second, yields to the page between rounds, and answers "no
  clear subject" rather than guessing when a picture is flat, noise, a
  subject the colour of its ground, or a subject that fills the frame.
  RESTORE BACKGROUND brings the original back.
  - A subject cropped by the frame is handled: the margin is a soft lean
    toward background, not a hard rule (a hard rule welded the part of a
    portrait that leaves the picture to the background, and dragged the
    rest of it along).
  - Not remembered across a reload: the stored source is the original.

### Added: the footer
- A page footer at the bottom: **© 2026 Mehran Ahmadi · v0.11.2**. The name
  links to the artist. It stays when every panel is closed and leaves for the
  screensaver, the exhibition and demo cards. On a phone the same line sits
  under the bottom bar. It replaces the credit that lived in the properties
  panel.

### Added: form and kin
- **LINE form** (MEMORY > Form): a photograph remembered as a drawing.
  Canny contours, thinned and given a soft pen width by a distance
  transform. Switching form retargets the living swarm in place. An image
  with no contours falls back to its tone.
- **Kin** (LIFE > Kin, and the KINDS tool): species from colour. The
  source's colours are clustered with k-means into as many kinds as there
  are species, ordered dark to light, and each particle belongs to the
  colour it came from. Carried across rebuilds, density changes and
  backend switches.
- **Sketch**, a look built on LINE: *"What we keep of a face is not its
  light. It is the lines."*
- **Kin**, a look built on species from colour, after Schelling's
  segregation model (1971). Each kind likes its own a little and is merely
  cool to the others, and the picture still sorts itself apart: *"No one
  told them to part. Each only wanted to be a little nearer its own."*
- `src/sources/vision.ts`: Canny, an exact Euclidean distance transform,
  a 3x3 binary median, connected components and k-means++. Pure functions
  with tests.

### Changed
- **Presence** sees more steadily. Every pixel learns its own noise, so a
  flickering lamp doesn't count as a visitor. A change in the whole room's
  light is measured as one gain (a median ratio) and taken out. The mask
  is cleaned: a median filter removes speckle, and only the main bodies are
  kept. The silhouette's particles lean toward the body's outline. It's
  still 96×72 grey, and the frame is still dropped.
- `SourceHandle.resample` takes the form; the engines' `setSpeciesCount`
  takes an optional assignment.

## [0.11.1] - 2026-09-24

The piece in a room.

### Added
- **Exhibition** (`X`, EXHIBIT, `?exhibit=1`): an authored, looping programme
  of looks inside the screensaver, each with its statement as a caption.
  GENESIS opens the second half, and Witness is given the most time.
- **Presence** (`V`, the YOU tool): the swarm takes the silhouette of whoever
  stands at the camera and releases it when they leave. It uses a 96×72
  grey background model, runs on the device, and keeps nothing
  (`src/input/presence.ts`).
- **Statements**: one line per look, in a single editable file
  (`src/presets/statements.ts`).
- **The Witness crowd**: a synthetic crowd of people that Witness brings
  when no memory of the visitor's own is loaded (`src/sources/crowd.ts`).
- `docs/PLAN-0.12.0.md`: the plan for bringing 3D Life Sim's mechanics
  (WebGPU scale, the field-sensing rule, the light, modulation and MIDI,
  discovery) into VOID.

### Changed
- Witness is tuned to hold its people crisply: stronger memory, calmer life
  forces, finer particles in the source's own colours.
- The panel, the exhibition and the boot now share one look path
  (`applyLookByName`).
- Exhibition doesn't wait for fullscreen, which can hang inside an embed.
  During a programme the screensaver no longer turns the auto memory cycle
  back on.

## [0.11.0] - 2026-09-24

The studio, a witness and a genesis. This release gives the instrument a
layout you can read by where things are, and gives the piece something to
say.

### Added: the studio

- A new layout replaces the three-tier panel. The **top bar** holds the main
  gestures. The **tool rail** on the left opens flyouts beside it. The
  **properties** panel on the right has independently folding sections, with
  the LAB folded in as the last one. The **looks dock** runs along the bottom.
  Every action is an icon with its name underneath (a new hand-drawn set in
  `src/ui/icons.ts`).
- Colour modes show up as swatches, ramps as gradient previews and shapes as
  their own glyphs. Sliders fill as they move, and toggles are switches.
- Any panel can be closed and reopened from the top bar, and the layout is
  remembered (`void.layout.v1`). RESET LAYOUT is in the LAB.
- Hints appear as a centred toast instead of a line hidden in the panel
  footer.
- A look without a thumbnail shows its own palette as light instead of a
  bare word.

### Added: looks, and what they say

- **Witness**: every particle is a person, and one goes dark every four
  seconds, the estimated rate of deaths from hunger and its causes. The
  clock runs on wall time, so pausing the piece doesn't pause it. Each loss
  sends one ripple through the crowd, and a quiet counter says how many
  people have died since you began watching. The logic is in
  `src/app/witness.ts`.
- **Murmuration**: two courting flocks folding over the memory.
- **Aurora**: scent-driven curtains of light.
- New palettes: GRAIN, AURORA, TIDE.

### Added: GENESIS (`N`)

- A tribute to William Reeves' Genesis Effect (1982), the first particle
  system. The swarm lets go, a ring of fire starts at the heart of the
  subject, eight wavefronts sweep outward, and the memory re-forms behind
  them. Then the look it interrupted comes back. The timing lives in
  `src/app/genesis.ts`, separate from the rendering.

## [0.10.0] - 2026-09-21

The release where the engine's namesake starts working everywhere, the
looks get faces, and the piece gets its signature. Six slices from the
v0.10.0 plan (phases 1 and 2), then Moon Dust and the first steps of the
roadmap.

### Added — Moon Dust, the signature look

- A thirteenth preset and a button to match: MOON DUST sits at the top of
  THE PIECE as a full-width moon-crescent action with a visible label and
  an accessible name — one press, never a nested menu. A silver
  constellation that ripples under your hand, leaves luminous trails, and
  always comes home.
- Gravitational ripples: the pointer's movement now rings the swarm. Each
  meaningful travel of the hand drops an expanding wavefront that tugs
  particles toward it and fades — on both engines, from one pure module
  (`RippleField`) whose math the GPU shader mirrors exactly. Ripples are
  armed by a look (`pointer.ripple`, zeroed on every other preset so
  nothing leaks) while the pointer's position and timing stay live input,
  as the schema always said they were.
- A thumbnail of the look ships with the twelve others in the browser.

### Fixed — the memory the review caught (part 1a)

- The GPU engine never forgot: uMemoryDecay, uRegain and uRestore were
  declared, set every step, and read by nothing, so the memory channel sat
  frozen while the CPU engine forgot particle by particle. The velocity
  shader now evolves the w channel with the CPU's own semantics
  (stochastic decay, regain, restore), and DRIFT, REMEMBER and RECONSTRUCT
  finally behave identically wherever the piece runs.
- GPU rebirth never came home: the birth placement wrote a local variable
  that never reached the position texture. The position shader now places
  reborn particles at their source, as the CPU engine always did.
- Trail persistence was a frame count, not a duration: identical settings
  smeared differently at 30, 60 and 120 fps. Retention is now
  r60^(60·Δt), the deposit is compensated in the same time domain, and a
  fast orbit clears the afterimage instead of smearing the whole image
  across itself.
- Sources failed uselessly: a URL like portrait.png?v=2 broke format
  detection, a .gltf with a sibling .bin died in loader jargon, and
  oversized inputs froze the tab. Names are parsed honestly, meshes map
  to actionable messages, a 256 MB bound says so, and a newer drop
  supersedes an older load instead of racing it.
- Errors lived in the tab title. A failure now surfaces in the piece: one
  recovery overlay with the message, COPY DIAGNOSTICS (error, stack, UA,
  URL, backend, density, frame p95), CONTINUE and RELOAD. ?debug=1 keeps
  the old title mode for field use. The console.error monkey patch is
  gone — a shader warning is not a page-worthy event.

### Added — the looks get faces, and the macros underneath

- The PRESETS section is a browser: every look as a static thumbnail
  (captured once from a fixed seed, lazy-loaded, never a live
  simulation), its name and its one-line description, with a visible
  selected state.
- A MOTION section with five macros — MEMORY, ENERGY, COHESION,
  DISSOLUTION, ATMOSPHERE — each a tested, disjoint mapping onto the
  engine's real parameters. The section sliders remain the honest surface
  underneath. Engine macros take the wheel from the authored cycle;
  ATMOSPHERE composes with it.
- THE PIECE grows a direct SOURCE action.

### Added — the piece holds, saves, and adapts

- PAUSE (button and `.`): steps stop — engines, ecology, the memory cycle,
  the evolver — while the camera and trails keep breathing. CAPTURE
  (button and `M`): the current frame re-presented through the HDR chain
  and saved as a PNG.
- An adaptive quality governor: sustained frame-time pressure steps the
  render scale down a ladder with hysteresis and a cooldown; headroom
  walks it back up. Resolution is presentation — the swarm's density and
  structure are never its to touch. The device pixel ratio is capped at 2.
- prefers-reduced-motion is answered: a slower idle orbit, no auto-opened
  guide, one quiet note that the piece noticed.

### Changed — the small print made honest

- The panel gained a focus treatment where `outline: none` had no
  replacement, a 10 px desktop type floor, and 10 px slider thumbs.
- The LAB stats line carries the frame p95; the diagnostics carry it too.
- An eslint flat config joins the package (`npm run lint`), and the three
  findings it raised on first run were fixed.
- simPolicy's touch rationale describes the one-readback present, marked
  provisional until a phone measures it.
- The eager bundle is 189.1 kB gzip against the 220 kB gate — which fired
  and was answered during this release: a try/catch around the mesh
  loaders' dynamic imports had pulled them into the eager graph, and the
  budget refused the build until the mapping moved to the message layer
  where it belonged.

## [0.9.0] - 2026-09-19

The release that folds the instrument and opens the piece to touch. Six
slices, ordered by risk: the wiring bugs first, one clock, the readback
diet, the panel, the presets, the budgets.

### Fixed - the wiring the audit caught

- The Predator preset NaN'd the swarm: it shipped a 3x3 matrix while the
  engine ran four species, and the NaN spread through the neighbour pass
  until nearly every particle was gone. Presets now own the species count
  their matrix was authored for, and the app syncs the engine after
  applying. RESET carried the same defect; both are covered by tests, and
  every preset in the book runs the regression.
- Presets leaked unspecified settings into each other (Predator's ecology
  survived a switch to Portrait). They apply as full states now: every
  section a preset does not mention is reset to its default, in place, so
  the panel's live references survive.
- A runtime error latched the hint line until reload and permanently muted
  it. Hints expire; the gate is pure and tested.
- The SCREENSAVER action was appended to a hidden grid and could not be
  reached at all on a touchscreen. It is a panel button now.
- Switching backends corrupted the source's colours (re-derived from the
  baked look) and dropped the swarm's momentum. The switch carries the
  pristine colours and the living state - positions, velocities, memory,
  organism clocks - across.
- The alternate matrix (H) was hardcoded 4x4; at any other species count it
  read out of range. It is re-derived at the live species count.
- The panel head captured its own pointer for the drag-to-stow handle, which
  retargeted taps away from ? and HIDE and killed both on real devices. The
  capture is gone; the drag tracks at the window level.

### Added - the panel folds, and touch arrives

- The panel is three tiers by consequence. THE PIECE is always visible:
  source chip, density, RECONSTRUCT / RELEASE, screensaver, fullscreen, and
  the doors. THE INSTRUMENT is an accordion behind its door, closed by
  default, one section open at a time, with SCENT & HEAT merged into one
  section. THE LAB holds what was unreachable from the panel at all: the
  backend switch, the ghost replay, the quiet modulators, the stats.
- Touch: one finger orbits, two fingers pinch to zoom and drag to pan (the
  camera orbits a movable target now, reset by the screensaver), and a
  touch-and-hold becomes the pointer force - touch has no hover, so the
  swarm's touch is explicit. The canvas owns its gestures; the browser's
  pull-to-refresh never fights the orbit.
- On phones the panel docks as a bottom sheet (drag the head down to stow),
  the source card docks to the top and collapses to a chip, hit targets
  reach the 44px class and slider thumbs 24px. The screensaver exits on
  touch drags.
- The guide becomes the keyboard on touch: every key chip is tappable and
  dispatches through the same handleKey path as the physical keyboard.
  Twenty-four shortcuts stay reachable on an iPhone or iPad, and the chips
  cannot drift from the keymap because they are rendered from it.
- Row meanings survive the missing hover: press and hold a label and the tip
  appears in the status line. The guide gains a page that maps the
  instrument's sections.

### Added - the presets grow up

- The preset schema carries heat, the environment affinities, the life
  cycle, the species count and the screensaver camera - the engine surface
  the last two releases added that data could never reach. Full-state apply
  covers every section: a preset without a camera gets today's motion.
- The screensaver camera left the frame loop and became data, with a golden
  test pinning the default choreography to the exact motion the constants
  hardcoded. Two new paths: figure8, a sinusoidal azimuth weave that loops
  the camera in petals without crossing the subject, and recorded, which
  leans the orbit toward the hand the ghost replays.
- Five new looks, chosen for the subject rather than the demo reel:
  **GALAXY** (a memory so old it has mass - inverse kernel, drift, density
  as colour), **FIREWORKS** (short lives, long trails, the memory
  celebrating itself and gathering), **HEARTH** (the swarm seeks its own
  warmth; the heat-axis ramp is the field-tint showcase), **TRACES** (where
  it has been, not where it is - scent as the picture), and **EXHALE**
  (negative gravity: the spent drift upward into the fog and are reborn).
  Twelve presets ship in total; the five are first drafts for the author's
  eye.
- Config storage moves to v2 with the camera; v1 files load and hydrate the
  default motion.

### Added - budgets with teeth

- The build fails if the eager JS exceeds 220 kB gzip (today 183.0 kB). The
  plugin walks the entry's static-import closure - the obvious dynamic-entry
  filter miscounts three, which the STL loader's import("three") flags as
  dynamic.
- The perf test carries two tiers: a 30 ms ceiling at the 4k CPU ceiling
  density, always on, that catches catastrophic regressions everywhere; and
  the 12 ms real-time contract, enforced only with VOID_ENFORCE_BUDGETS=1 on
  a runner whose numbers you trust.
- The GPU engine's synchronous readbacks are counted and shown in the LAB
  stats (rb count, kB). Measured: 1 readback per frame, 2 on the throttled
  state-sync cadence, 378-784 kB - the <= 1 readback and <= 1 MB budgets
  hold.

### Changed - one clock, and a cheaper GPU path

- The frame loop caps catch-up at two fixed steps and dilates time under
  load: the piece runs in slow motion instead of doing six 50 ms steps a
  frame until the tab freezes. The fixed step itself is untouched.
- Density is per-backend honest: the CPU ceiling is 4k (12k already costs
  ~50 ms a step on a fast desktop), the GPU menu ends at 50k, touch devices
  boot at 4k, and a clamp says so instead of pretending.
- The GPU engine reads back one texture per frame - the position mirror the
  grid and the fields need. Organism state rides a throttled mirror, and
  velocities are estimated from consecutive position mirrors. The renderer
  samples the simulation's own compute textures through per-vertex
  references, so no vertex data is uploaded per frame at all. Measured in
  the running app: 60 fps from 4k to 50k, and the eager bundle at 183 kB
  gzip.
- The renderer and the engines gained no new dependencies; the CPU engine is
  untouched and remains the correctness reference and the ecology's home.

### Fixed - the seams the suites could not see

- A backend switch re-derived the source's colours from the baked look
  buffer and left the new renderer's points out of the scene: a black canvas
  with the stats still ticking, and a RangeError once the ecology's
  per-frame look re-bake joined. Source colours are count-scoped now.
- The field-tint tick rewrote the shape buffer for shapes that had not
  changed; the colour and shape bakes are split, and the tint refresh
  stretches on touch devices.
- The panel scrolled sideways by its own border on phones (content-box
  width plus a border, with overflow-x silently computed to auto). The
  panel is border-box, clamps overflow-x, and sizes from its insets.
- The ecology's age clock read the renderer's life buffer - all 1s when the
  life cycle was off, so nothing ever died of age, and above 1 for newborns,
  so age went negative. It reads the life cycle directly now.

#### The field-tint branch - field ramps, the ecology, and the search that evolves it

#### Added - field ramps

- The two stigmergic fields become visible. With COLOR on GRADIENT, Axis gains
  SCENT (where the swarm has been) and HEAT (where it is working hardest right
  now), and the ramp is baked from the local field value through whichever
  palette is chosen.
- Baked on the CPU on purpose: the fields live on the CPU and both engines keep
  the same copy, so one pass gives identical colours on both backends - no new
  texture binding, no transform to keep in step, and no shader path that cannot
  be verified here. The pass is refreshed every 20 frames rather than every
  frame, and normalised against the field's own peak so contrast survives a long
  run instead of saturating.

#### Added - the ecology, evolved

- Ecology genes: a third gene pool. Each candidate also carries how far its hunt
  reaches, how deadly it is, how long a hunter lasts between meals, and how well
  fed a particle must be to breed.
- These are the first genes the search can score on their own terms. A hue
  cannot be measured; an ecology can, because one that eats and breeds sustains
  its population and one that does not collapses. So the fitness gains a
  population term - bounded by its weight, so a thriving swarm can never
  out-score real progress toward the memory.
- A Predator preset: three species in a rock-paper-scissors chase, the ecology
  on, species colour and shape. The clearest way to see the layer work.
- Presets can carry ecology overrides at all, so a look and its ecology travel
  together.

#### Added - the ecology layer

- Predation: a species the interaction matrix makes predatory can now catch what
  it chases. Detection rides the neighbour query the force pass already runs on
  both engines; a capture feeds the hunter and ends the prey.
- Population: death and birth are real. The living are a prefix of the buffers
  and the dead are the tail, so a death swaps into the tail and a birth reclaims
  the slot a death freed - no dormant mask, no extra buffer, nothing for the
  renderer to know about.
- Mortality, following the menu individual-based ecology models use rather than
  one hand-waved death: predation, starvation (a hunter that has not fed), and an
  age risk that grows as a particle is spent.
- Sound as an ecological force, not a filter: loud makes the swarm hungrier, low
  end makes it breed on the beat, and a transient startles the prey. One toggle,
  off by default, so the quiet piece is untouched.
- A new ECOLOGY panel section, the living population with births and deaths in
  the stats line, and `Y` to switch it on.

  It runs on the CPU backend on purpose. Population dynamics need allocation and
  scatter, which WebGL2 cannot do portably and the CPU already does for the
  grid; the GPU path keeps its behaviour and the panel says so rather than
  pretending. The plan for this layer says the same thing: prototype on the CPU
  engine first.

#### Added

- Species made visible: COLOR gains SPECIES (a hue per species, spaced around
  the wheel and matched in perceived brightness, so blue does not read darker
  than yellow) and RANDOM (one seeded hue per particle).
- Ramp mode: COLOR GRADIENT maps an authored palette across a particle's own
  life cycle (AGE) or its distance from the camera (DEPTH), with five palettes:
  DUSK, EMBER, ICE, ASH, SPECTRAL. The vertex shader already had both values,
  so no new state and no extra varying were needed.
- Sprite shapes: circle, box, triangle, ring and star, resolved analytically in
  the fragment shader as a 0..1 field. One pair of thresholds draws all of
  them, and the circle entry reproduces the original disc exactly, so nothing
  changes until a shape is chosen.
- Shape by species: each species gets its own sprite, so an ecosystem that was
  invisible becomes the headline. K cycles the base shape.
- Each of the six presets now carries its own palette and shape pairing,
  applied with the same data-driven path as its memory and life parameters.
- URL parameters for the look, for the screensaver and tester links:
  ?color=species|random|gradient&axis=age|depth|radial&palette=ICE&shape=star
- The RADIAL gradient axis, measured from the source's own radius (computed
  once per source, not per frame), so a ramp can read as a volume.
- Evolvable appearance: the EVOLVE panel gains a Look toggle. Each candidate
  then also carries a hue and a shape per species, inherited from the same
  trial winner, mutated at the same rate and crossed over by the same rules.
  The search cannot select for appearance directly - nothing about a hue makes
  a swarm remember better - so the genes ride the behaviour it does select, and
  a champion arrives looking unlike its ancestors.

#### Changed

- Colour is no longer a two-state toggle: C cycles monochrome, source, species,
  random and gradient.
- three is emitted as its own build chunk, which keeps the app chunk small and
  cacheable; the total is unchanged.

## [0.4.0] - 2026-09-17

### Added

- The touch: the swarm leans after the pointer (Cursor strength, PULL/PUSH),
  recomputed through the live camera and fading when the hand rests.
- The ghost hand: the pointer path is recorded while you work and replayed as a
  ghost while the screensaver runs, which no real mouse input can reach.
- Life cycle: particles are born at their own point of the memory with a spark,
  grow into it, live, forget and fade, then return to the source. Age is a pure
  function of time and index, so it needs no extra GPU state.
- Soundscape: a synthesised ambience - a hum that rises with stress, a whisper
  while the memory re-forms, a shimmer with density. Generated, not captured,
  so it also plays in the screensaver.
- Heat field: a second, faster stigmergic memory. Warmth is left where the swarm
  moves fastest and cools quickly; Heat steer chooses to flee or seek it.
- Environment-modulated affinities: Scent affinity and Heat affinity scale the
  species interaction strength by the local fields, so the swarm grows stickier
  along its own trails and where it is working.

## [0.3.0] - 2026-09-17

### Added

- Source loading discoverability: the YOUR MEMORY card, with empty, loading,
  ready and error states, the real supported-format list, and drag and drop.
- Bundled samples (FIGURE / CLOUD / SPHERE), so the piece can be tried before
  you have a file of your own.
- Source persistence: the last source is restored across reloads - local files
  through IndexedDB, URL sources by URL.
- Controls guide: opens with `?`, groups every control by what it affects,
  explains the five memory states, marks the state that is active, and
  introduces itself on a first visit.
- Shared keymap (one source of truth for the guide and the dispatcher) with
  `O` to open a source, `L` to listen, `E` to evolve; short tooltips on the
  semantic controls.
- Audio-reactive mode: microphone or shared-tab audio drives size, glow and
  exposure, with a quick attack and a slow release.
- Evolution: a small genetic search over species interaction matrices, scored on
  reconstructing the memory *and* staying alive; the champion is kept.
- Hosted web delivery: the built app served from the managed static preview.

### Changed

- Build output uses relative asset paths, so the same `dist` runs at a domain
  root or inside any subfolder.
- README rewritten for visitors; the development map kept for builders.

## [0.2.0]

### Included

- Particle engine (CPU) with spatial grid and interaction matrix.
- GPU engine: neighbour forces on the GPU, grid on the CPU.
- Memory system: five states, smooth transitions, authored cycle.
- Organism layer: phase clocks, stress and sleep hysteresis, OU wander.
- Sources: images, PLY point clouds, meshes (GLB/GLTF/OBJ/STL).
- Rendering: additive sprites, trails, HDR filmic pipeline with ACES.
- Presets, persistence, and the Windows screensaver packaging.
