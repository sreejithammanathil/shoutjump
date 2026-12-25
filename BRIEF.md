# ShoutJump — Project Brief

*For sharing with Claude / ChatGPT. Updated 25 Dec 2026.*

## What it is
ShoutJump (https://shoutjump.com) is a free, browser-based, voice-controlled selfie game launched 24 Dec 2026 as a Christmas market test. No app install. The player's face fills the screen (front camera), and a Santa character crosses ice floes at the bottom of the frame, controlled only by voice loudness.

Core mechanic — one sound: **"BOK BOK BOK!"** (chicken sound, universal, no language/copyright issues)
- Soft bok = Santa walks/positions on the floe
- Louder bok = Santa jumps; jump distance scales with loudness
- Silence = Santa waits still (calm, no timer — except one small cracking floe that creates urgency)
- Course: 5 jumps across 6 bobbing ice floes to reach a gift; different loudness band needed per jump
- Fall in water = splash, pathetic climb-back, funny non-rude lines ("My beard is wet now…", "I did NOT sign up for swimming!"); repeated falls make Santa visibly tired (slower climb, slips, hat flopped, "Just… give me a minute…")
- Win = gift celebration + confetti; session is recorded client-side (canvas + mic) with download/share

## Why / inspiration
Viral Instagram selfie games (voice-controlled chicken game, hammer-vs-cockroach) get millions of views, but Meta Spark third-party filters shut down Jan 2025, so creators use Snapchat lenses and repost to Reels. ShoutJump captures the same "shout at your phone, laugh with someone beside you" format as a web link anyone can open — global audience, English-only UI, Christmas first, reskinnable for New Year/other occasions.

## Tech
- Single static `index.html` (~300KB, sprite artwork base64-embedded) on Cloudflare Pages; domain shoutjump.com (Hostinger registrar, Cloudflare DNS)
- Camera/mic via getUserMedia; canvas compositing; MediaRecorder for share video. Video & voice never leave the phone.
- Voice engine: ambient noise measurement + adaptive noise gate, sustain/hysteresis (fan/TV/speaker-bleed resistant), calibration (room tone + loudest BOK), jump fires on shout decay after ≥32ms or 250ms cap, peak sets power. Meter shows live dB with green target band per jump.
- Difficulty: mid — simulated success bands 27–43% wide, landing assist, first-time players should clear most jumps in 1–3 tries with occasional comedy falls; course 1–2 minutes.
- Analytics: Cloudflare Web Analytics (cookieless) + aggregate game-event counts via a Worker + D1 (game_start, calibration_done, first_jump, win, share_click, download_click; day+event+count only, no personal data).
- Cost: ~$0 hosting; domain only.

## Marketing so far
- Instagram @shoutjumpgame; 11 AI-generated seed reels (realistic ordinary people, mostly Indian couples/families at home, eyes on game, muted natural colours, exact game UI) posted 24–25 Dec, viral-format captions/tags + Christmas tags, strong CTA first line, story with link sticker.
- Comment outreach: 26 replies to genuine "which game/how?" askers under viral voice-game reels (millions of views), in each audience's language (Malayalam/Manglish, Hindi, Tamil, Spanish, Portuguese, Persian, English).
- Seed videos made with Meta Muse Video 2 via Muse app; weekly generation limit hit 25 Dec. Volume plan under discussion: fal.ai Muse Video 2 API ($0.08/sec ≈ $1.12/video) vs self-hosted Wan 2.2 open-source on RunPod RTX 4090 (~$0.10/video, silent — audio added after).

## Results (25 Dec 2026, ~1 day)
- Reels: ~7,400 views total. Winners: Latino couple 1,792; Indian couple 1,281; South Indian maxi courtyard 1,269; mother-daughter 1,004. Pattern: couples/family at home >> friends-only/Japanese.
- Website: 32 visits, 11 Instagram-referred (CTA edits + story sticker quadrupled click-through).
- Game: 51 starts, 17 first jumps, 24 wins (replays), 2 recording downloads, 0 share clicks. Funnel healthy; bottleneck is reel→site click-through (~0.2–0.5%) and video volume.

## Open questions / next
1. Video volume pipeline decision (API vs open-source GPU) — want many couple/family variations daily.
2. Improve click-through: pinned comments, stronger hooks, story link stickers, maybe YouTube Shorts/TikTok cross-post.
3. Share loop: downloads happen, share button doesn't — prompt "post your video" after win/download.
4. If Christmas traction stays modest: New Year reskin (same engine, new character/goal).
5. Known unknowns: iOS Safari recording, Instagram in-app browser camera/mic blocking, audio sync feel in seed videos.

## Rules learned
- One glance, one obvious action, understood in <3 seconds or cut it.
- Face is the star: game at bottom, minimal UI, plain domain text, slim meter, no clutter/badges.
- Camera normal framing, no zoom/crop.
- Seed videos must match the shipped game exactly and look ordinary/realistic; unrealistic ones rejected.
- No copyrighted songs/lyrics; one fixed BOK sound.
