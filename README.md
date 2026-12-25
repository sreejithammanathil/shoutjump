# Santa Drop 🎁🎤

Two Christmas trial games in one static page (world-first, auto-detect EN/日本語/മലയാളം):

1. **🎁 Present Drop** — tap to drop 10 presents into the chimney, score X/10.
2. **🎤 Santa's Voice Flight** — voice controls altitude (soft = sink, loud = rise),
   collect presents, dodge chimneys, ~40s run to the Christmas tree.
   Mic calibration (quiet → HO HO HO), hold-to-rise touch fallback.

Shared: optional face-camera background, client-side recording
(canvas.captureStream + mic, MP4-preferred) with share/download,
burned-in branding + hostname, snowfall, generated WebAudio sounds,
Instagram in-app-browser banner. **No backend, no analytics, no uploads —
video and voice never leave the phone.** Play counts kept in localStorage only.

Single self-contained `index.html` (inline CSS/JS, original canvas-drawn art,
no external requests). Deployed on Cloudflare Pages project `santadrop`:
https://santadrop.pages.dev

## Redeploy

```bash
cd ~/workspace/santadrop
python3 ~/workspace/custom-connectors/custom.cloudflare-account/bin/cf-wrangler.py \
  pages deploy . --project-name santadrop --branch main --commit-dirty=true
```

## Notes / next steps

- Test on a real phone: camera + mic permission, voice calibration levels,
  iOS Safari recording format (MP4), Android Chrome (WebM), Instagram in-app
  browser (touch fallback + open-in-browser banner).
- No custom domain yet (pages.dev for the trial). Branding in recorded videos
  uses `location.hostname`, so it updates automatically if a domain is attached.
- Seasonal reskins later: New Year, Valentine's, evergreen — same two engines.

## Song Challenge (added 24 Dec 2026)

Santa's Voice Flight opens with a 🎤 Song Challenge card: one of 10 popular
Malayalam songs is randomly assigned (🔀 shuffle for another), and the player
sings it from memory — loud singing flies Santa up. The song title
(Malayalam + transliteration) stays on screen during the run and is burned
into the recorded video.

**Copyright guardrail:** the site shows song TITLES + movie/singer names only.
No copyrighted recordings are embedded/hosted/played, no lyrics beyond titles,
no copyrighted melodies generated. The player sings from memory; the site only
prompts.

## Voice Run platformer + backing beat (24 Dec 2026, later)

Santa's Voice Flight redesigned as a Mario-style side-scrolling platformer:
Santa auto-runs across snowy rooftops; soft singing = run, LOUD singing =
jump (height scales with loudness), silence = stop. Gaps, chimneys, presents,
finish Christmas tree. Tap-to-jump fallback without mic. English-only UI;
song titles in English transliteration (Malayalam script as small subtitle).

Background music: an ORIGINAL karaoke-style backing beat generated in WebAudio
(drums/bass/chords) plays during the run and is mixed into the recording under
the player's voice. No copyrighted Malayalam recording/melody/lyrics are used;
the end screen hints to add the real song from Instagram's music library.

## Weird Sound Challenge (24 Dec 2026, supersedes Song Challenge)

Malayalam song challenge REMOVED entirely (copyright concern). Voice game now
opens with a 🔊 Weird Sound Challenge card: a random universal sound prompt
(Santa HO HO HO, chicken, frog, duck, cat, dog, monkey, reindeer, jingle
bells, elephant, owl, sheep — 12 total), 🔀 shuffle for another. Soft sound =
Santa runs, LOUD sound = Santa jumps. Prompt pill stays on screen and is
burned into the recording. Original backing beat kept, mixed low. English only.

## Santa Ice Jump (24 Dec 2026, supersedes Voice Run)

Sreejith's correction after watching the viral videos: NO rushing/emergency,
no timer, no auto-running, no falling when silent. Voice game redesigned as
calm ice-to-ice jumping: Santa waits patiently on a floating ice floe
(idle bounce); soft weird sound = crouch & charge with predicted arc preview;
LOUD burst = jump (distance/height scale with loudness; stopping the sound
also jumps with the charged power). Land on next floe = ding + confetti +
gentle camera scroll; splash = climb back onto the same floe and retry, no
game over. 10 jumps to a Christmas-tree island; some floes carry a present.
Touch fallback: hold to charge, release to jump. Weird Sound Challenge
prompts retained (same sound whole run, shuffle before start, burned into
recording). Backing beat slowed to 76 BPM and quieter. Present Drop unchanged.

## Funny Santa + sound meter + normal loudness (24 Dec 2026, evening)

Sreejith's three requests after phone testing: (1) comedic jump animation
(squash-and-stretch crouch with tremble, arms flailing, legs kicking, hat
flying, mid-air wobble, big landing squash, puffed-cheek charge face, wide-eye
O-mouth air face) and a pathetic splash expression — droopy eyelids, sad
brows, quivering lip, tear, shivering head/hat above the waterline, big speech
bubble burned into the recording ("Why did you do this to me? 🥺" + rotating
lines), longer splash pause so it reads in video. (2) Always-visible vertical
sound-level meter on the right side during play (thermometer: green/yellow/red
zones, dashed JUMP! threshold line, peak-hold, 🔊/🤫), drawn in canvas so it
is burned into recordings. (3) Normal loudness: jump threshold lowered
(volNorm .68 → .50), sensitivity raised (skip-calibration loudLevel .16 → .07;
calibration maps a normal loud sound to full jump, loudLevel = max sample × .48),
charge starts at lower volume. No max shouting needed.

## ShoutJump domain (24 Dec 2026)

Sreejith purchased **shoutjump.com** on Hostinger (24 Dec 2026). Site
rebranded SantaDrop → **ShoutJump** (title/meta/OG/canonical, menu heading,
footer, share title, download filename, burned-in recording branding
"🎅 ShoutJump · shoutjump.com"). Game names unchanged: Santa Ice Jump +
Present Drop. English only.

Cloudflare (account 537565ceda3265b39939bd3d9a33725d):
- Zone `shoutjump.com` id `7c2de1c1c76efa483ee56dc9c6342836`, status
  **pending** at attach time.
- Assigned nameservers: **amir.ns.cloudflare.com** and
  **wally.ns.cloudflare.com** — Sreejith must set these at Hostinger
  (replace Hostinger's default nameservers). Until then the domain does
  not resolve to Cloudflare.
- DNS (proxied CNAMEs, created): apex `shoutjump.com` → santadrop.pages.dev,
  `www` → santadrop.pages.dev.
- Pages project `santadrop` custom domains attached: `shoutjump.com` and
  `www.shoutjump.com` (status pending/initializing until NS delegation +
  certificate validation complete).
- Live meanwhile: https://santadrop.pages.dev (rebranded build verified 200).
  After NS change propagates, https://shoutjump.com serves the same site.

## Bottom-strip layout + walk control + top logo (24 Dec 2026, night)

Domain verified: zone `shoutjump.com` **active**, Pages custom domain
`shoutjump.com` **active** (www still validation-pending at check time);
https://shoutjump.com serves 200 with the current build.

Sreejith phone-test fixes: (1) Snowfall overlay REMOVED entirely; face/camera
clear in top ~60%, game strip along the bottom (floes y≈800-834, water below,
instruction pill just above strip); Present Drop sleigh/roof also bottom-anchored.
(2) Difficulty fixed: SOFT sound = Santa WALKS forward in small steps across
his floe (walk cycle, stops at edge); only clearly LOUD sound jumps
(volNorm ≥ .62; mild/normal speaking never jumps, silence = stand still, no
jump-on-stop). Wider floes (185-235), smaller gaps (238-296 centres), capped
jump power, landing assist (±44px scramble onto edge, "Phew! 😅"). Calibration
loudLevel = max×.8, skip default loudLevel .11. Meter zones WALK/JUMP, meter
moved to side of bottom strip. Touch: tap = walk step, hold+release = jump.
Instruction: "🤫 Soft sound = walk · 🔊 LOUD = jump!".
(3) Santa redrawn polished/cute: round shaded belly, fur trim/hem, belt+buckle,
boots, mittens, layered scalloped beard, rosy cheeks, nose, white brows,
floppy hat+pompom; walk swing, funny air flail, pathetic splash retained.
(4) Domain branding: designed logo lockup pill top-centre "🎅 shoutjump.com"
(red→purple gradient, gold border, gloss, soft shadow — intentional branding,
not a watermark), burned into recordings both games; bottom branding removed.

## One game, direct to play + noise gate (24 Dec 2026, late night)

Sreejith: no friction — visitors go straight into Santa Ice Jump. Present
Drop REMOVED entirely (UI + code). Landing is one screen: logo, weird-sound
prompt (+shuffle), big ▶ Play, face toggle, privacy; Santa waits on his floe
at the bottom behind it. Play → ~0.95s ambient measure ("Listening to your
room…", skippable) → game. Play Again goes straight back in (new sound).

Santa-moves-without-sound bug fixed with a noise gate: ambientLevel measured
at start (70th percentile of samples) and slowly adapted while idle below
walk threshold. Walk threshold = ambient + max(.014, ambient×1.1); jump =
walk + max(.045, ambient×1.6). Walk needs sound sustained ≥140ms, jump a
loud burst sustained ≥80ms (peak sets power); hysteresis on walk-off.
Silence/ambient = Santa completely still (tiny breathing only). Waiting
prompt pill: "🔊 Make a sound! Santa is waiting… 🐔 BOK BOK BOK!" fades in
while idle, out when he moves. Meter zones: grey "quiet" / WALK / JUMP.
Backing beat disabled during play — speaker bleed into the mic was a likely
self-trigger. Deployment 916a2517.

## Declutter: face is the star (24 Dec 2026, night)

Sreejith: game felt cluttered. Minimal screen during play:
- Domain mark: plain small "shoutjump.com" soft-white text top-centre,
  gentle shadow, NO colours/pill/gradient — barely noticeable unless
  looking, readable when looked for (burned into recordings).
- Volume meter: slim 7px low-opacity bar right edge, tiny "dB" label,
  small tick marks at walk/jump thresholds, no WALK/JUMP/quiet labels,
  no emoji. Soft pastel fill.
- Nothing else during play: HUD score/progress bar REMOVED (score only on
  end screen), sound pill + instruction pill REMOVED. Sound prompt shows
  small for first ~3.8s then fades out completely; tiny low-opacity
  "make a sound…" only if idle a while. Floaters smaller.
- Face space: floes lowered (y≈846-866), water strip slimmer (72px),
  Santa scale 1.12→.92, face overlay gradient gentler — top ~70% pure
  camera. Landing sound card softened.
Mechanics unchanged (soft walk / loud jump / noise gate / funny+pathetic
Santa / recording). Deployment 3d392486; shoutjump.com + pages.dev 200.

## Major revamp: match the AI viral video (24 Dec 2026, night)

Sreejith: the AI seed video's Santa/water/icebergs look beautiful 3D; the
game must become THAT, and simpler — no scrolling course. Rebuilt:

- Exactly TWO chunky 3D icebergs at the bottom (snow tops, faceted
  blue-shadow sides, rim light, reflections, ripples, sparkle) on glossy
  translucent turquoise water (surface gloss band, moving sparkle streaks,
  wave lines) filling the bottom ~30%. Santa bigger/plush (scale 1.3,
  radial-gradient face/coat, beard shadow layer, rosy cheeks).
- Santa stands on LEFT iceberg; RIGHT iceberg holds a glowing 3D gift.
  Soft sound = walk to edge, silence = waits, LOUD = jump (distance by
  loudness, funny flail). Jump physics retuned (vx 1.7+3.5p,
  vy -(7.4+3.7p)): weak jump / jumping from start splashes short, normal
  loud from edge lands the gift, max loud doesn't overshoot. Landing
  assist ±22px. Landing back on own iceberg = safe retry.
- FAIL: splash → sinks UNDER water (bubbles) → pops back up pathetic
  head/hat above waterline, rotating speech bubble ("Why did you do this
  to me? 🥺" etc.) → climbs back to start iceberg, retry same jump.
- SUCCESS: grabs gift, celebration jingle (WebAudio), confetti, happy
  dance hops, "🎁 Got it!", then next round with gift iceberg distance
  varied (centre 395-455). Subtle bottom-left "🎁 N · Round R" counter.
  Attempts counted; small ✓ Done button ends run → share/download card
  ("🎁 N · M jumps"). No game over, keep going rounds.
- Retained: decluttered UI (plain shoutjump.com mark, slim dB meter right,
  prompt fades, face top ~70%), noise gate, weird-sound landing, direct
  one-Play, recording/share/download, English only, privacy, in-app banner.
- Verified: node --check, DOM ids, headless-Chrome screenshots of landing/
  play/splash/celebrate matched against video frames, deployed 92f59b5b,
  shoutjump.com + pages.dev 200 (50,797 bytes). Nothing posted.

## Camera no-zoom + chibi Santa like video (24 Dec 2026, night)

Sreejith screenshots: face was zoomed huge (cover-fit crop) and flat Santa
didn't match AI video. Fixes: camera requested widest native frame
(1280x720 ideal, resizeMode none, zoom constraint set to min when
supported) and drawn CONTAIN-fit full-frame (no cropping; blurred cover
fill behind only) anchored near top — face at native camera distance.
Santa redrawn chibi plush like video: big round head, small body, huge
fluffy beard, dot eyes, rosy nose/cheeks, floppy hat hanging left,
black mittens/boots, soft outlines/shading (all poses). Ice floes now
flat-topped irregular polygon slabs in perspective on glossy turquoise
tabletop water plane (bottom ~28%, curved horizon), gift smaller.
Verified headless screenshots vs target; mechanics/UI unchanged.

## End-screen fit + camera composition (24 Dec 2026, night)

Sreejith screenshot: celebration card text overflowed both edges
(fixed 50px/104px canvas fonts on 540px canvas), face low with huge
empty blurred wall above, Santa still small/flat. Fixes: drawEndCard
now an elegant translucent rounded panel in the upper area with
fitFont() measure-and-scale so every line always fits canvas width
with padding; gentle .20 dim so face stays visible; score line
"🎁 1 gift · 6 jumps" (pluralised). DOM end overlay also smaller/
fit-safe, content top-anchored, gentler gradient, share buttons clear.
Camera: full native frame contain-fit (still no crop/zoom) now centred
horizontally and vertically in the upper ~72% above the water, blur
fill darker (brightness .5, blur 38) + soft top/bottom blend gradient.
Santa scale 1.22→1.38, head r28→30, beard widened, -7px lift keeps
feet planted; physics unchanged. Verified: node --check, DOM ids,
headless-Chrome end-screen screenshots (incl. "12 gifts · 34 jumps"
stress) fit with padding, deployed 00ed6ea7, shoutjump.com +
pages.dev 200 (52,987 bytes). Nothing posted.

## One BOK sound + real Santa + tired climb (24 Dec 2026, night)

Sreejith feedback: text cluttered, Santa didn't look like a real Santa,
keep ONE particular funny sound. Changes:
- ONE fixed sound only: chicken "BOK BOK BOK!" (proven viral scream-chicken
  format, funny face/mouth, short bursts suit soft-walk vs LOUD-jump,
  universal). Sound shuffle/random prompts REMOVED entirely (UI + code);
  landing card + in-game fading prompt show only 🐔 BOK BOK BOK.
- Text decluttered further: smaller landing card, letter-spaced small
  heading, in-game prompt 15px, counter 12px, domain mark softer,
  speech bubble fit-safe (fitFont) at 23px.
- Real/plush Santa rendering: beard strand texture (26 strands), wet-beard
  droop + drips after falls, ears/skin shading, suit fabric folds, fluffy
  fur scallops on hem/cuffs/hat trim/pompom, hat fabric folds. Water adds
  caustic patterns; ice adds cracks + glossy sheen.
- Difficulty balanced: gift iceberg narrower (140) at x 410-445, jump
  vx 1.2+4.6p / vy -(7.0+3.8p). Simulated from edge: weak (.35) lands
  ~335 (splashes short), normal loud (.65) ~406, strong (.8) ~446 on the
  gift floe, max (1.0) ~505 can overshoot when gift is near.
- Funnier fall lines (not rude): "My beard is wet now…", "I did NOT sign
  up for swimming!", "The gift better be worth it…", "Brr! Even my hat is
  cold!", "Okay… one more try. Gently please." etc.
- Tired-climb escalation: fall 1 normal 850ms haul-out; fall 2 slower
  1650ms with a slip, panting, "Again?! My boots are full of water…";
  fall 3+ 2600ms, slips twice, hat flopped, beard dripping, panting with
  tongue/sweat, then sits exhausted ("rest" state, "Just… give me a
  minute… 😮‍💨") before idle. Falls/wet reset on success.

## Generated sprite artwork matching AI video (24 Dec 2026, night)

Sreejith repeatedly: AI video Santa/water beautiful/exciting, canvas-drawn
game was not. Rebuilt visuals with REAL generated artwork sprites:
- Generated 3 sheets from video frame reference: Santa 6 poses (idle, walk,
  jump flail, splash pathetic head/shoulders, tired/exhausted, celebrate)
  on pure green, ice floe + red/gold gift on green, glossy turquoise water
  texture. Sources in `assets-src/`, processed in `assets-src/processed/`.
- Chroma-keyed in Python (PIL/numpy, despill, trim, resize, WebP q82):
  Santa poses 18-26KB each, ice 18KB, gift 22KB, water 21KB; total assets
  ~185KB. Embedded as base64 data URIs in single index.html (290KB total,
  well under 2.5MB), preloaded at script start, no external requests.
- Canvas transforms animate sprites: idle bob, walk bounce/tilt, jump
  rotation/stretch, splash clip at waterline + submerge, climb droop,
  rest tired sprite, celebrate bounce. Speech bubbles unchanged.
- Water texture clipped to curved horizon, gentle drift, depth gradient.
  Ice sprite reused both floes (right flipped), gift sprite with glow.
- Layout/declutter kept: face top, water bottom ~30%, Santa large left,
  gift right, slight plain shoutjump.com mark, slim dB meter, BOK prompt
  fades. One BOK, noise gate, camera no-zoom contain, tired climb,
  balanced difficulty, recording/share unchanged.
- Verified: JS syntax, PIL composite mock vs video frame (caught/fixed
  chroma despill+alpha overflow), deployed 08f2c7a4, shoutjump.com +
  pages.dev 200 serving 290,622-byte sprite build. Nothing posted.
  NOTE: deploy from a clean dir containing only index.html so assets-src
  is not uploaded.

## Harder + sea waves (24 Dec 2026, night)

Sreejith: sprite design good, but too easy — 3 easy jumps, never fell,
never saw splash/climb. Simple bok must NOT reach the gift; only a lot
of loud sound should. Root cause: jump power floor .35 landed x~334,
already inside the gift floe's assisted edge (328).

- SEA WAVES: rolling wave crests across the water, animated horizon,
  both floes bob (±5.5px) and tilt on waves, gift floe also DRIFTS
  ±12px left-right (moving target, landing judged at landing moment),
  Santa wobbles/balances on his bobbing floe (idle/walk tilt). Splash
  now has a real splash SOUND (filtered noise burst + droplets, mixed
  into recording) and 64 particles; bubbles/climb/tired sequence kept.
- DIFFICULTY: gift floe farther (base 445-465) and narrower (124),
  landing assist cut to 5px. Two-phase calibration: ambient, then
  "📢 Now your LOUDEST BOK! 🐔" measures peak (×.82 for EMA smoothing;
  skip default loudPeak .26). Jump triggers at 30% of calibrated
  loudness range; power is quadratic in loudness fraction
  (q=.15+.85f²). Simulated from the edge (x=233): 30% loudness lands
  309, 50% 336, 65% 368, 75% 397, 80% 413, 100% 500. Gift left edge
  366-410 depending on round+drift, right edge 498-542 — so medium
  bok splashes short, only top ~25% loudness reliably lands, absolute
  max can overshoot when the floe drifts near. Touch: hold 1.7s for
  full power, same quadratic curve.
- Kept: sprite art, declutter, one BOK, noise gate, camera no-zoom,
  tired climb, funny lines, recording/share.
- Verified: node --check, difficulty simulation above, deployed
  d84a0438 from clean dir, shoutjump.com + pages.dev 200 serving
  292,945-byte build with new code. Nothing posted.

## Multi-iceberg course + loudness bands (24 Dec 2026, night)

Sreejith: still too easy with one jump; make him jump ice cube to ice
cube (3-6), each needing a different shout level, small cube must be
jumped off quickly, overshoot into water if too loud for a near cube.
Also fix blank colour showing when he falls/gets up.

- COURSE: 5 jumps across 6 floes (world x 105/300/545/715/835/1115,
  widths 205/108/118/86-small/104/128-gift, dy 0/-10/+6/-14/+4/-6),
  gentle camera pan (camX follows Santa, clamp 0-650), face top clear,
  water bottom. Floes bob/tilt/drift on waves.
- LOUDNESS BANDS: jump velocity remapped (vx .8+5.6f, vy -(6.2+4.6f),
  f = loudness fraction; trigger f>=.22). Discrete-simulated landing
  windows from walk edge: J1 f .34-.55 medium, J2 .65-.82 loud,
  J3 .46-.62 onto small floe, J4 .25-.45 soft-medium (louder overshoots
  into water beyond), J5 .78-.99 loudest for gift. ~16-21% bands.
  Slim dB meter shows a glowing green TARGET BAND for the current jump
  (computed live from Santa's position; walk to edge widens/shifts it).
- SMALL FLOE (jump 3 target, w86): cracks visibly after landing
  ("⚠️ It's cracking!"), starts sinking at .9s ("It's sinking! 😱"
  panic bubble + alarm tones), fully sunk/fall at 3.5s. Must jump
  again quickly. Sink fall climbs back onto the small floe (it rises
  back during climb), retry the next jump.
- FALL: climbs back onto the floe he jumped FROM, retry that jump;
  tired escalation + funny lines retained. Landing on a later floe by
  a huge jump is allowed (skip). Score: gifts · jumps · splashes;
  subtle 5-dot course progress bottom-centre.
- BLANK-COLOUR BUG FIXED: splash pop-up drew an OPAQUE full-width
  blue gradient rect (ICE_Y+22..H) over water/floes = blank colour
  block while he surfaced/climbed. Replaced with translucent local
  radial waterline glow around Santa only; water/floes/Santa render
  correctly through splash→under→pop-up→climb→stand.
- Kept: sprite art, waves, one BOK, declutter, noise gate, camera
  no-zoom contain, recording/share, touch tap-walk/hold-jump (charge
  maps to same f bands).
- Verified: node --check, DOM ids, discrete course simulation above,
  deployed d50f04c3 from clean dir, shoutjump.com + pages.dev 200
  serving 297,538-byte build. Nothing posted.

## Mid-difficulty rebalance (24 Dec 2026, night)

Sreejith: course too difficult, could not jump to the other ice at all.
Target mid: first-timer succeeds most jumps in 1-3 tries, falls sometimes,
course completable ~1-2 min. Changes:
- PEAK-CAPTURE jump trigger (likely root cause): previously jump fired
  after 80ms above threshold using the peak SO FAR (rising edge of the
  shout), so full shouts jumped weak. Now peak is collected until the
  shout falls below threshold or 500ms, then jumps with the true peak.
- Wider floes (140/150/112-small/140/164-gift, centres
  299/534/729/859/1134) + 18px landing-assist scramble margin
  (landHalf = w/2-34+18). Discrete-simulated success bands from walk
  edge: J1 f .23-.65, J2 .47-.84, J3 .44-.71 (small), J4 .22-.55
  (trigger floor), J5 .63-1.00 gift. Bands 27-43% wide (was 16-21%).
- Calibration forgiving: loudPeak = peak*.72 (was .82), so an in-game
  shout at ~70% of calibration max reaches high bands; skip default
  loudPeak .20 (was .26).
- Small floe sinks slower: panic at 1.4s, fall at 5.0s (was 3.5s).
- Meter target band exact: jumpDist now discrete frame simulation
  (matches physics incl. floe height diff), band uses same effective
  landing half-width incl. assist — no lying meter.
- Verified node --check, deployed 3cb7d799 from clean dir,
  shoutjump.com + pages.dev 200 (298,067 bytes). Nothing posted.

## Jump trigger bugfix (24 Dec 2026, night)

Sreejith: after mid-difficulty rebalance Santa did not jump on sound.
Root cause: `const gt=gateThresh()` was declared inside the mic block
but referenced in the jump-trigger condition outside it — first loud
sound threw ReferenceError, killing the rAF loop (game froze, no jump).
Fix: gt computed once per frame at updateVoice scope. Trigger also
made responsive: fires when shout falls below jump threshold after
>=32ms above it, or at a 250ms cap while sustained (never waits for
silence); true peak sets power. Node simulation of gate+trigger:
ambient=nothing, soft bok=walk only, loud short BOK jumps ~184ms
f=.86, loud sustained jumps ~267ms, medium jumps f=.27. Mid bands/
assist/calibration unchanged. Deployed fa75bab0 clean-dir,
shoutjump.com + pages.dev 200 (298,220 bytes, new code present).

## Analytics (24 Dec 2026, night)

Sreejith asked to know if people are coming/playing. Added, privacy-first:

- **Cloudflare Web Analytics** for shoutjump.com (created via API, manual
  beacon embedded in index.html, `auto_install:false` so no double-count,
  `spa:false` so only real page loads count). Cookieless/anonymous:
  visits, page views, referrers, country, device/browser, load performance.
  View: Cloudflare dashboard → **Analytics & Logs → Web Analytics →
  shoutjump.com**.
- **Aggregate game events** (Web Analytics has no custom events): tiny
  Worker `shoutjump-events` on `shoutjump.com/api/event` (+ www) increments
  D1 `shoutjump-events.event_counts(day,event,count)` — day in Asia/Tokyo.
  Events: `game_start` (each Play/Play-again), `calibration_done`,
  `first_jump` (once per page session), `win` (each gift), `share_click`,
  `download_click`. Stores ONLY day+event+count: no IP, user ID, cookie,
  referrer, user-agent, video or voice. Origin allowlist:
  shoutjump.com / www / santadrop.pages.dev. Source:
  `analytics-worker/` (worker.js, wrangler.toml, schema.sql) — NOT part of
  the Pages deploy (deploy Pages from a clean dir with only index.html).
  View counts: Cloudflare dashboard → **Storage & Databases → D1 →
  shoutjump-events → Console**, run
  `SELECT day,event,count FROM event_counts ORDER BY day DESC,event;`
  or ask Muse to query it. Endpoint verified 204 (allowed origin) /
  403 (other origin); test count deleted so counts start clean.
- Privacy line updated: "Video & voice stay on your phone · anonymous
  visit stats only."
  NOTE: first WA site created with zone_tag caused Cloudflare to ALSO
  auto-inject a second beacon (double-count risk); deleted it and recreated
  host-only/manual (`auto_install:false`, no zone_tag). Verified live HTML
  contains exactly ONE beacon on shoutjump.com and pages.dev.
