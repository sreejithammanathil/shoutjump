# Chicken Escape — ShoutJump
Original tropical hen reskin of the existing Santa Jump engine at /chicken/.
The approved design uses a cream-white plush hen, bobbing mossy wood logs,
turquoise river, golden egg nest, and the exact prompt **COK COK COK!**

## Run
From the repository root, run `python3 -m http.server 8080`, then open
http://localhost:8080/chicken/. A phone requires HTTPS for camera/microphone.
The static game is entirely contained in chicken/index.html, including original
optimized generated WebP sprite artwork and the existing water texture. No
third-party game assets or model dependencies are required.

## Preserved gameplay
- Same 540×960 portrait selfie composition, no camera zoom/crop, media permission
  handling, room-tone/loudness calibration, adaptive noise gate and hysteresis,
  release/cap-triggered peak-powered jumps, silence waits.
- Same six floating platforms, five intended jumps, different loudness target
  bands, drift, cracking/sinking fourth platform, land assist, fall recovery
  and escalating fatigue. Golden egg shown at the final nest. Repeat rounds
  until Done; actual egg acquisition is counted as a win.
- Same client-side recording and optional audio; native file sharing only when
  supported. Save video available where recording works.

## Reskin-specific fixes
Truthful zero-egg ending; cumulative splashes; touch target meter uses the actual
charge scale; separate camera-only / microphone unavailable messages; camera
and mic release after recording; video URLs revoked on reset; unsupported
recording/share paths handled; minimum-size top controls and user zoom enabled.
No audio backing track is started.

## Analytics / deployment
The shared analytics worker accepts six additional chicken_ event names; no
changes to database schema or original Santa counters. Only production hosts
send aggregate events; previews don't pollute production analytics. Deploy the
worker update before the new route. If Banana Balance is also merged, retain
both sets of new prefixed event names when resolving the shared whitelist.
Include chicken/index.html in the Cloudflare Pages static output alongside the
unchanged root index.html. No live deployment has been made by this branch.

## Regression tests
`node --test chicken/tests/game.test.cjs`
Headless JavaScript harness tests COK copy, inline assets, all five simulated
landings, three failure/recovery cycles, truthful zero-egg ending and media
unavailable touch fallback, including drawing code with a mocked canvas.
Actual mobile camera, mic calibration, noise rejection, recording playback
and native sharing still require real iOS/Android/Instagram browser tests.
Physical-device acceptance: full voice run, soft walk / loud jump / silence,
fall fatigue and sinking platform, recording output and export, deny/retry,
replay and camera/microphone cleanup. No website or live hosting is changed.
