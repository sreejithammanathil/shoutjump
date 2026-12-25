# Banana Balance 🍌 — ShoutJump

A new, independent portrait selfie challenge in `/banana/`. The original Santa
game at the repository root is unchanged.

## Play

- Tap **Play with camera**, allow the front camera, hold your head straight for
  about 1.1 seconds, then tilt against the wobbling banana tower.
- The tower adds another banana when stable, roughly every 2.2 seconds. Momentum,
  gusts and additional bananas increase difficulty. The first few seconds are
  deliberately forgiving. The round ends when the tower falls, at 45 seconds,
  or when the player presses Done. The initial 3 bananas count towards the score.
- **Play with touch instead** works without camera permissions or model downloads.
  Hold left/right buttons (or desktop arrow keys) to balance. If camera tracking
  fails mid-round, use the visible touch fallback; missing faces pause physics.
- Optional microphone toggle records reaction audio, but the game never requires
  mic access or uses voice for controls. Without it, videos are silent.
- Every supported browser gets a 540×960 canvas recording, score/title/domain
  burned in, with preview and Save video. Native Share video appears only when
  browser file sharing is supported. Copy challenge link is always available.
- A local high score is stored in localStorage. Done never claims a victory.

## Run locally

From the repository root:

```bash
python3 -m http.server 8080
```

Open http://localhost:8080/banana/. Localhost is a secure context for getUserMedia
in major browsers. For phone testing use an HTTPS preview. CSS/JS are local static
files; no build system or server runtime is needed.

## Implementation

- `physics.mjs`: time-based deterministic simulation, score, head-roll geometry,
  neutral calibration and dead-zone normalization.
- `art.mjs`: original canvas-drawn monkey, bananas and jungle; contains mirrored
  full-frame camera composition derived from ShoutJump's existing approach.
- `game.mjs`: permission flows, async cancellation, MediaPipe tracker, rendering,
  touch/keyboard input, client-side MediaRecorder, download and file sharing.
- `styles.css`: portrait layout, safe-area padding, accessible native buttons,
  no zoom restriction.
- Head tracking uses **MediaPipe Tasks Vision 0.10.21** (pinned jsDelivr package,
  WebAssembly files and Google-hosted face-landmarker float16/1 model). It runs
  on the client, with one tracked face. The mirrored outer-eye angle is computed
  in camera pixel coordinates, calibrated, dead-zoned, and smoothed. The CDN and
  model download must be reachable; no images, landmark data, voice or recordings
  are sent to either provider by the app. Source:
  https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker/web_js
- Recording reuses the original game's canvas.captureStream and MP4/WebM preference,
  with guarded callbacks, a result card burned into the clip, and stream cleanup.
  Camera and mic are stopped when recording finalizes, and on page exit.
- Separate aggregate analytics names prefixed `banana_` extend the existing worker
  whitelist, without changing the Santa event names or D1 schema. Only production
  hostnames send event names. First stack, calibration, touch mode, actual
  45-second completion, ending, recording-ready, share intent and save clicks
  are separate; a share request does not prove a social post. No persistent
  identifiers or raw scores/landmarks/media are sent. Deploy the worker update
  before the game to enable these event counters.

## Tests

```bash
node --test banana/tests/*.test.mjs
```

Tests cover deterministic falls and feasible successful rounds, tilt direction,
frame timing, landmark roll and calibration, and mocked DOM/session transitions
including camera-denied fallback, early Done, replay and ending after a fall.

The tests are **not** a browser-media certification. Required physical-device
regression before production deployment:

1. iPhone Safari and Android Chrome: front camera, neutral calibration, correct
   mirrored tilt direction, face-loss pause, tracking recovery, touch switch.
2. Instagram/TikTok in-app browsers: permission denial, model unavailable, touch
   fallback, opening in system browser.
3. Each browser: mic opt-in and denied path, actual 45-second completion and fail,
   preview playback, MP4/WebM compatibility, audio sync, saved file, native file
   share and cancel, replay camera cleanup, short and landscape viewports.
4. Check user and partner in frame: this MVP tracks one face (the model selects
   the detected face); have the player closer/centered for consistent tracking.
5. Confirm first-time difficulty with real players; synthetic counter-leaning
   demonstrates solvability but is not usability evidence.

The artwork is the approved procedural concept, not photorealistic generated
sprites. No music or third-party character assets are included.

## Deployment

This is an additive static route. Merge the feature branch only after review,
deploy the updated analytics Worker using the existing project process, and
include the `banana/` directory in the same Cloudflare Pages output as root
`index.html`. The existing README mentions an older index-only clean-directory
deployment; that would **not** publish the new route. No deployment or domain
configuration changes are required to review the branch.
