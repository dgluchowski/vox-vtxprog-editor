# Project structure

```
README.md                 Project overview and how to use the editor
docs/README.md            Format index and how the formats were mapped
docs/images/              Editor screenshot and format diagrams
docs/vtx.md               Measured layout of the VT .vtxprog bank
docs/format.md            Parameter spec
docs/vx50gtv.md           VX50 GTV parameter spec
docs/vx2.md               VX II parameter spec
docs/cambridge50.md       Cambridge50 parameter spec
docs/adio-gt.md           Adio GT and Adio Air GT parameter spec
docs/adio-bs.md           Adio BS and Adio Air BS parameter spec
docs/tests.md             How to run the check
docs/limits.md            Per-family parameter limits and their sources
docs/structure.md         This layout
scripts/check-vtx.ts      Synthetic VT parameter locks
scripts/check-vx50.ts     Synthetic VX50 GTV parameter locks
scripts/check-vx2.ts      Synthetic VX II parameter locks
scripts/check-cambridge50.ts  Synthetic Cambridge50 parameter locks
scripts/check-adio-gt.ts  Synthetic Adio GT parameter locks
scripts/check-adio-bs.ts  Synthetic Adio BS parameter locks
scripts/check-layout.ts   Playwright layout and drag-and-drop check
scripts/check-knob-value.ts  Typed knob parse, clamp, and snap
scripts/check-limits.ts   Safety-limit fuzz and repair check
scripts/probe-limits.ts   Boundary banks for the Tone Room clamp test
src/lib/knob-value.ts     Typed knob units
src/components/choice.tsx Segmented control
src/app/                  Next.js page
src/components/bench.tsx  The editor
src/components/vx50-panel.tsx  VX50 GTV controls
src/components/vx2-panel.tsx   VX II controls
src/components/cambridge50-panel.tsx  Cambridge50 controls
src/components/adio-gt-panel.tsx  Adio GT controls
src/components/adio-bs-panel.tsx  Adio BS controls
src/components/knob.tsx   Knob control
src/lib/vtx.ts            parseVtx / writeVtx
src/lib/vx50.ts           parseVx50 / writeVx50
src/lib/vx2.ts            parseVx2 / writeVx2
src/lib/cambridge50.ts    parseCambridge50 / writeCambridge50
src/lib/adio-gt.ts        parseAdioGt / writeAdioGt
src/lib/adio-bs.ts        parseAdioBs / writeAdioBs
src/lib/amps.ts           Amp ids, pedal knobs, the bytes the editor writes
src/lib/tone.ts           Tone-description shaping
src/lib/limits.ts         Per-family safety limits and validators
scripts/preview.mjs       Static preview for npm start
package.json              npm run dev, build, start, lint, test, check, typecheck
```

`AMP_PARAM` and `withKnob` in `src/lib/amps.ts` are the indexes the bench writes. The same map is written up in [format.md](format.md) and [vtx.md](vtx.md). The VX50 GTV indexes are in `src/lib/vx50.ts` and [vx50gtv.md](vx50gtv.md). The VX II indexes are in `src/lib/vx2.ts` and [vx2.md](vx2.md). The Cambridge50 indexes are in `src/lib/cambridge50.ts` and [cambridge50.md](cambridge50.md). The Adio GT indexes are in `src/lib/adio-gt.ts` and [adio-gt.md](adio-gt.md). The Adio BS indexes are in `src/lib/adio-bs.ts` and [adio-bs.md](adio-bs.md).
