# Project structure

```
README.md                 Measured layout of the VT .vtxprog bank
docs/format.md            Parameter spec
docs/tests.md             How to run the check
docs/structure.md         This layout
scripts/check-vtx.ts      Synthetic VT parameter locks
scripts/check-vx50.ts     Synthetic VX50 GTV parameter locks
scripts/check-adio-bs.ts  Synthetic Adio BS parameter locks
src/app/                  Next.js page
src/components/bench.tsx  The editor
src/components/vx50-panel.tsx  VX50 GTV controls
src/components/adio-bs-panel.tsx  Adio BS controls
src/components/knob.tsx   Knob control
src/lib/vtx.ts            parseVtx / writeVtx
src/lib/vx50.ts           parseVx50 / writeVx50
src/lib/adio-bs.ts        parseAdioBs / writeAdioBs
src/lib/amps.ts           Amp ids, pedal knobs, the bytes the editor writes
src/lib/tone.ts           Tone-description shaping
scripts/preview.mjs       Static preview for npm start
package.json              npm run dev, build, start, lint, test, check, typecheck
```

`AMP_PARAM` and `withKnob` in `src/lib/amps.ts` are the indexes the bench writes. The same map is written up in [format.md](format.md) and [README.md](../README.md). The VX50 GTV indexes are in `src/lib/vx50.ts` and [vx50gtv.md](vx50gtv.md). The Adio BS indexes are in `src/lib/adio-bs.ts` and [adio-bs.md](adio-bs.md).
