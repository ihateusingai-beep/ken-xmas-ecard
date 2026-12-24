# Ken Xmas E-card

Personal experimental Christmas e-card — local-first, free to host on GitHub Pages.

**Not a commercial product. Not affiliated with any brand.**

## What it is

- Write a short Christmas wish → seal → share via **compressed link** `#/?c=…` or **QR**
- Recipient can play a light 3D workshop (drag the helper, open the gold letter) **or** open the letter on a static fallback if WebGL is unavailable
- Tiny festive mecha accents only — Christmas stays primary
- EN / 繁中 · Christmas BGM (CC0) + short SFX · no backend · $0

## Live

https://ihateusingai-beep.github.io/ken-xmas-ecard/

## Dev

```bash
cd ken-xmas-ecard
npm install
npm run dev
```

- `/#/` play
- `/#/create` compose + seal + share

## Share format

Prefer: `https://…/ken-xmas-ecard/#/?c=<lz-payload>`  
Legacy plain query still decoded when present.

## Audio credits

See `public/audio/CREDITS.txt`  
BGM: “Happy synths loop with slight christmas feeling” by 3xBlast (CC0 · OpenGameArt).

## License

MIT — see `LICENSE`.  
Do not present this as an official product of any third-party franchise.
