# Vtx Bench

Vtx Bench is a browser editor for VOX Tone Room program banks. It is for people who want to open a bank, change a program, and save a file Tone Room can load again.

**[Open the live editor](https://dgluchowski.github.io/vox-vtxprog-editor/)**

![Vtx Bench editor showing a VT program bank](docs/images/editor.png)

## Supported amps

| Amp family | File | Models |
| --- | --- | --- |
| VT20X / VT40X / VT100X | `.vtxprog` | VT20X, VT40X, VT100X |
| VX50 GTV | `.vx50gtvprog` | VX50 GTV |
| VX II | `.vx2prog` | VX II |
| Cambridge50 | `.cam50prog` | Cambridge50 |
| Adio GT / Adio Air GT | `.agtprog` | Adio GT, Adio Air GT |
| Adio BS / Adio Air BS | `.absprog` | Adio BS, Adio Air BS |

## How to use

1. In VOX Tone Room, export the program bank for your amp.
2. Open [the live editor](https://dgluchowski.github.io/vox-vtxprog-editor/) and choose **Open file**, or drag the bank onto the page. The editor picks the matching amp family from the file.
3. Pick a slot and edit the program. On a VT bank you can also describe the tone in words.
4. Choose **Download bank** and save the file.
5. Load that file back in Tone Room.

## If something goes wrong

If an amp needs its factory programs restored, use the factory reset in that amp’s owner’s manual. VT20X, VT40X, and VT100X: hold CH1 and CH4 while powering on, then hold BANK for 2 seconds. VX50 GTV, VX II, and Cambridge50: hold PROGRAM while powering on, then hold PROGRAM for 2 seconds. Adio GT, Adio Air GT, Adio BS, and Adio Air BS: hold USER PROGRAMS 1 and USER PROGRAMS 4 while powering on, then hold BANK/MANUAL for 2 seconds.

## Validation

On 2026-12-28, all six families passed a reverse round-trip check: banks exported from this editor were opened in VOX Tone Room 1.4.0 (under headless Wine), every edited control matched, and every Tone Room re-save was byte-for-byte identical (0 byte diffs).

## Privacy

Bank files stay in the browser. The editor reads and writes them on this device and does not upload them.

The editor only writes values Tone Room itself writes.

This project is not affiliated with VOX or Korg.

## Format notes

The format index is in [docs/README.md](docs/README.md). The VT20X, VT40X, and VT100X layout that used to live in this README is in [docs/vtx.md](docs/vtx.md). The shorter VT parameter map is in [docs/format.md](docs/format.md). The VX50 GTV layout is in [docs/vx50gtv.md](docs/vx50gtv.md). The VX II layout is in [docs/vx2.md](docs/vx2.md). The Cambridge50 layout is in [docs/cambridge50.md](docs/cambridge50.md). The Adio GT and Adio Air GT layout is in [docs/adio-gt.md](docs/adio-gt.md). The Adio BS and Adio Air BS layout is in [docs/adio-bs.md](docs/adio-bs.md). The repository layout is in [docs/structure.md](docs/structure.md).

## Check

```bash
npm install
npm test
npm run typecheck
npm run lint
NODE_ENV=production npm run build
```

`npm test` builds synthetic programs that lock these byte writes. It does not open Tone Room. `npm run build` forces a production build. `npm start` serves that static export. Details are in [docs/tests.md](docs/tests.md).

Licensed under the [MIT License](LICENSE).

UI components in `src/components/ui/` are generated with shadcn/ui (MIT, © shadcn) on top of Base UI (MIT). Fonts (Fraunces, Geist, Geist Mono) are SIL Open Font License 1.1 and are loaded through `next/font/google`.
