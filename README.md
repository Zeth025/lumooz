# LumooZ

![LumooZ overview — six Focus Buddies](docs/overview.jpg)

**[Open the app →](https://lumooz.vercel.app)** · **[Download Android APK →](https://github.com/Zeth025/lumooz/releases/latest)**

### Android

1. Grab `LumooZ-1.0.0.apk` from [Releases](https://github.com/Zeth025/lumooz/releases/latest).
2. Open the file on your phone and allow install from that source if Android asks.
3. Or in Chrome: open the web app → menu → **Install app**.

A soft focus timer with ambient sound and a Focus Buddy — wellness-first, never guilt-first.

LumooZ is a local-first web app inspired by calming wellness UI (Daylight / Softday) and clay buddy characters (Sams). All data lives in the browser via Zustand + localStorage. No account required.

## Features

- Onboarding: name + 6 Focus Buddies (Terra, Mallow, Blueprint, Sprout, Clover, Sage)
- Home dashboard with daily balance ring, stats, and today’s gentle plan
- Focus timer with breathing animation, pause/end, and ambient mixer
- Per-scene illustrated backgrounds while a track plays (rain, storm, cafe, forest, waves, lofi, fire, wind)
- Weekly insights and “what helped”
- Profile, streak, focus points, and a kind accessory shop
- English + Indonesian
- Everything persists locally on the device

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
