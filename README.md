# LumooZ

![LumooZ overview — six Focus Buddies](docs/overview.jpg)

**[Open the app →](https://lumooz.vercel.app)** · **[Download Android APK →](https://github.com/Zeth025/lumooz/releases/latest)**

A soft focus timer with ambient sound and a clay Focus Buddy — wellness-first, never guilt-first.

All data stays on the device (Zustand + localStorage). No account. No tracking.

## Play

**Web:** [lumooz.vercel.app](https://lumooz.vercel.app)

**Android:** grab `LumooZ-1.0.0.apk` from [Releases](https://github.com/Zeth025/lumooz/releases/latest). It is a standalone WebView app (not Chrome, not a TWA), about 29 MB (buddy art + ambient audio + scene FX). Sideload it:

1. On your phone, download the APK with **Chrome**.
2. Open the file from the download notification or the Files app.
3. If Android says it is blocked, tap **Settings**, turn on **Allow from this source**, then open the APK again and tap **Install**.

Or in Chrome: open the web app → menu → **Install app**.

## Features

- Six Focus Buddies: Terra, Mallow, Blueprint, Sprout, Clover, Sage — each with their own voice and tap motion
- Focus timer with breathing, pause/end, and an 8-track ambient mixer
- Illustrated full-screen scenes while a track plays (rain, storm, cafe, forest, waves, lofi, fire, wind)
- Accessory shop, streaks, focus points, Rare / Legend looks
- Buddy-voice volume in Settings
- English + Indonesian (nothing is auto-translated)
- Local-first and usable offline

## Stack

Next.js 14 · TypeScript · Tailwind CSS · Zustand · Framer Motion

## Develop

```bash
npm install
npm run dev
```

## Ambient sounds

Real loops in `public/sounds/` (not synthesized noise). Pause stops every track.

| Track | Source | License |
| --- | --- | --- |
| Rain | Mixkit — Light rain loop | Mixkit Sound Effects Free License |
| Cafe | Google Assistant sound library — Coffee shop | CC BY 4.0 |
| Forest | Mixkit — Birds in the spring forest | Mixkit Sound Effects Free License |
| Waves | Mixkit — Sea waves loop | Mixkit Sound Effects Free License |
| Lofi | Mixkit — Sweet September by Arulo | Mixkit Music Free License |
| Storm | Mixkit — Thunderstorm and rain loop | Mixkit Sound Effects Free License |

## Product copy

**A brighter you, a calmer tomorrow.**
