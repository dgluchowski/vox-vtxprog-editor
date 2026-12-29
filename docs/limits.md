# Parameter limits

The editor writes only values Tone Room itself writes. This page lists every assigned parameter, the range the validator enforces, and where that range comes from.

Source values:

- `Tone Room capture` — the mapping saves recorded the ends. The citation is the format note.
- `Tone Room clamp test` — a boundary bank was opened in Tone Room 1.4.0, the control was driven or displayed, and the written value was read back.
- `Unconfirmed` — the mapping notes do not record both ends. The validator uses the narrowest range those captures did store.

A passive load and `Save USER PROGRAMS As`, with no control touched, wrote the probe bytes back unchanged. Tone Room 1.4.0 does not clamp an untouched out-of-range value on save. A legal limit is a value Tone Room writes after the control is used, or a value the mapping saves already stored.

Clamp probing for this page is still in progress. Rows marked `Unconfirmed` stay on the conservative observed range until that pass finishes.

## Summary

Counts below are table rows. A row can cover several knobs that share one range. A speed or time pair is one row.

| Family | Capture | Clamp test | Unconfirmed |
| --- | ---: | ---: | ---: |
| VT20X / VT40X / VT100X | 20 | 0 | 3 |
| VX50 GTV | 9 | 2 | 4 |
| VX II | 13 | 0 | 1 |
| Cambridge50 | 13 | 0 | 0 |
| Adio GT | 19 | 0 | 0 |
| Adio BS | 13 | 0 | 9 |

## VT20X / VT40X / VT100X

Citations are [format.md](format.md) and [vtx.md](vtx.md).

| Index | Name | Min | Max | Step / allowed set | Source |
| --- | --- | ---: | ---: | --- | --- |
| 0 | Noise reduction | 0 | 100 | 1 | Tone Room capture, [format.md](format.md) scales and parameter 0 |
| 1 | Enable flags |  |  | 0, 2, 4, 6, 16, 18, 20, 22 | Tone Room capture, [format.md](format.md) unassigned bits. Combination 18 was not in the saved set 0, 2, 4, 6, 16, 22; the validator allows the three enable bits |
| 2 | Amp model | 0 | 19 | ids 0–19 | Tone Room capture, [format.md](format.md) amp model |
| 3–9 | Gain, treble, middle, bass, volume, tone/presence, resonance | 0 | 100 | 1 | Tone Room capture, [format.md](format.md) scales |
| 10–12 | Bright cap, low cut, mid boost |  |  | 0, 1 | Tone Room capture, [format.md](format.md) scales |
| 13 | Bias |  |  | 0, 1, 2 | Tone Room capture, [format.md](format.md) parameter 13 |
| 14 | Power-amp class |  |  | 0, 1 | Tone Room capture, [format.md](format.md) parameter 14 |
| 15 | Pedal 1 type | 0 | 9 | ids 0–9 | Tone Room capture, [format.md](format.md) pedal 1 |
| 16–17 | Chorus speed | 100 | 10000 | 1 mHz | Unconfirmed ends. [format.md](format.md) states 0.100–10 Hz. The clamp test of both ends is still pending. Validator uses 100–10000 |
| 16, 18–22 | Comp and drive knobs | 0 | 100 | 1 | Tone Room capture, [format.md](format.md) pedal 1 |
| 20 | Comp voice |  |  | 0, 1, 2 | Tone Room capture, [format.md](format.md) parameter 20 |
| 21–22 | Chorus low cut, high cut |  |  | 0, 1 | Tone Room capture, [format.md](format.md) scales |
| 23 | Pedal 2 type | 0 | 6 | ids 0–6 | Tone Room capture, [format.md](format.md) pedal 2 |
| 24–25 | Flanger speed | 100 | 5000 | 1 mHz | Tone Room capture, [format.md](format.md) scales. Clamp test pending |
| 24–25 | Phaser speed | 100 | 10000 | 1 mHz | Tone Room capture, [format.md](format.md) scales. Clamp test pending |
| 24–25 | Tremolo speed | 1650 | 10000 | 1 mHz | Tone Room capture, [format.md](format.md) scales. Clamp test pending |
| 24–25 | Tape Echo time | 30 | 1200 | 1 ms | Unconfirmed. [format.md](format.md) states 30–1200 ms for analog delay and tape echo together. A per-type clamp test is pending. Validator uses 30–1200 |
| 24–25 | Analog Delay time | 30 | 1200 | 1 ms | Unconfirmed. Same note. Selecting either delay starts the pair at 30 ms. Clamp test pending. Validator uses 30–1200 |
| 26–30 | Pedal 2 knobs | 0 | 100 | 1 | Tone Room capture, [format.md](format.md) pedal 2 |
| 28–29 | Flanger low cut, high cut |  |  | 0, 1 | Tone Room capture, [format.md](format.md) scales |
| 39 | Reverb type | 0 | 3 | ids 0–3 | Tone Room capture, [format.md](format.md) parameter 39 |
| 40–41, 43–44 | Reverb mix, time, low damp, high damp | 0 | 100 | 1 | Tone Room capture, [format.md](format.md) scales |
| 42 | Reverb pre-delay | 0 | 70 | 1 ms | Tone Room capture, [format.md](format.md) scales, maximum stores 70 |

The three unconfirmed VT controls are chorus speed, Tape Echo time, and Analog Delay time. The validator keeps the ranges stated in [format.md](format.md) until the clamp test records the ends Tone Room writes. Pedal 2 speed ranges are stated in that same note; their clamp test is still pending.

## VX50 GTV

Citations are [vx50gtv.md](vx50gtv.md).

| Index | Name | Min | Max | Step / allowed set | Source |
| --- | --- | ---: | ---: | --- | --- |
| 0 | NR | 0 | 100 | 1 | Tone Room capture, [vx50gtv.md](vx50gtv.md) scales |
| 1 | Volume | 0 | 100 | 1 | Tone Room capture, [vx50gtv.md](vx50gtv.md) scales |
| 2 | Amp model | 0 | 10 | ids 0–10 | Tone Room capture, [vx50gtv.md](vx50gtv.md) amp model |
| 3–6 | Gain, treble, middle, bass | 0 | 100 | 1 | Tone Room capture, [vx50gtv.md](vx50gtv.md) scales |
| 7 | Modulation type | 0 | 4 | ids 0–4 | Tone Room capture, [vx50gtv.md](vx50gtv.md) parameter 7 |
| 8–9 | Modulation speed, type off |  |  | 0 | Tone Room capture, [vx50gtv.md](vx50gtv.md) scales. Turning modulation off stores speed 0 |
| 8–9 | Chorus speed | 300 | 7000 | 1 mHz | Tone Room clamp test. Stored 0 displayed 0.300 Hz. Driving the speed knob to the floor and writing the slot stored 300. Driving it to the ceiling stored 7000. [vx50gtv.md](vx50gtv.md) had recorded the 7.000 Hz ceiling only |
| 8–9 | Flanger speed | 200 | 5000 | 1 mHz | Unconfirmed floor. [vx50gtv.md](vx50gtv.md) records the 5.000 Hz ceiling and the default 200 written when Flanger is selected. Dragging to the floor turned the effect off. Validator uses 200–5000 |
| 8–9 | Org Phase speed | 1000 | 9000 | 1 mHz | Unconfirmed floor. Ceiling 9.000 Hz and default 1000 are in [vx50gtv.md](vx50gtv.md). Validator uses 1000–9000 |
| 8–9 | Twin Trem speed | 5000 | 10000 | 1 mHz | Unconfirmed floor. Ceiling 10.000 Hz and default 5000 are in [vx50gtv.md](vx50gtv.md). Validator uses 5000–10000 |
| 10 | Delay / reverb type | 0 | 4 | ids 0–4 | Tone Room capture, [vx50gtv.md](vx50gtv.md) parameter 10 |
| 11 | Mix | 0 | 100 | 1 | Tone Room capture, [vx50gtv.md](vx50gtv.md) parameters. Spring mix reached 0 and 100 |
| 12–13 | A.Delay time | 40 | 1110 | 1 ms | Tone Room clamp test. Stored 0, 1, and 39 displayed 40 ms. Stored 1111 displayed 1110 ms. Writing the slot after driving the time knob to the floor stored 40. Driving it to the ceiling stored 1110 |
| 12–13 | Spring time | 40 | 1110 | 1 ms | Tone Room capture, [vx50gtv.md](vx50gtv.md) parameters. Spring time reached 40 ms and 1110 ms |
| 12–13 | Tape Echo, Hall time | 40 | 1110 | 1 ms | Unconfirmed. [vx50gtv.md](vx50gtv.md) records those ends for Spring only. The blank program stores 40 ms. Validator uses 40–1110 |

## VX II

Citations are [vx2.md](vx2.md).

| Index | Name | Min | Max | Step / allowed set | Source |
| --- | --- | ---: | ---: | --- | --- |
| 0 | NR | 0 | 100 | 1 | Tone Room capture, [vx2.md](vx2.md) scales |
| 1 | Volume | 0 | 100 | 1 | Tone Room capture, [vx2.md](vx2.md) scales |
| 2 | Amp model | 0 | 10 | ids 0–10 | Tone Room capture, [vx2.md](vx2.md) amp model |
| 3–6 | Gain, treble, middle, bass | 0 | 100 | 1 | Tone Room capture, [vx2.md](vx2.md) scales |
| 7 | Modulation type | 0 | 4 | ids 0–4 | Tone Room capture, [vx2.md](vx2.md) parameter 7 |
| 8–9 | Modulation speed, type off |  |  | 0 | Tone Room capture, [vx2.md](vx2.md) scales |
| 8–9 | Chorus speed | 300 | 7000 | 1 mHz | Tone Room capture, [vx2.md](vx2.md) scales. Floor 0.300 Hz and ceiling 7.000 Hz |
| 8–9 | Flanger speed | 100 | 5000 | 1 mHz | Tone Room capture, [vx2.md](vx2.md) scales |
| 8–9 | Org Phase speed | 150 | 9000 | 1 mHz | Tone Room capture, [vx2.md](vx2.md) scales |
| 8–9 | Twin Trem speed | 2500 | 10000 | 1 mHz | Tone Room capture, [vx2.md](vx2.md) scales |
| 10 | Delay / reverb type | 0 | 4 | ids 0–4 | Tone Room capture, [vx2.md](vx2.md) parameter 10 |
| 11 | Mix | 0 | 100 | 1 | Tone Room capture, [vx2.md](vx2.md) parameters. Spring mix reached 0 and 100 |
| 12–13 | Spring time | 40 | 1110 | 1 ms | Tone Room capture, [vx2.md](vx2.md) parameters |
| 12–13 | A.Delay, Tape Echo, Hall time | 40 | 1110 | 1 ms | Unconfirmed floor. [vx2.md](vx2.md) records 1110 ms for these types. The blank program stores 40 ms. Validator uses 40–1110 |

## Cambridge50

Citations are [cambridge50.md](cambridge50.md).

| Index | Name | Min | Max | Step / allowed set | Source |
| --- | --- | ---: | ---: | --- | --- |
| 0 | NR | 0 | 100 | 1 | Tone Room capture, [cambridge50.md](cambridge50.md) scales |
| 1 | Volume | 0 | 100 | 1 | Tone Room capture, [cambridge50.md](cambridge50.md) scales |
| 2 | Amp model | 0 | 10 | ids 0–10 | Tone Room capture, [cambridge50.md](cambridge50.md) amp model |
| 3–6 | Gain, treble, middle, bass | 0 | 100 | 1 | Tone Room capture, [cambridge50.md](cambridge50.md) scales |
| 7 | Modulation type | 0 | 4 | ids 0–4 | Tone Room capture, [cambridge50.md](cambridge50.md) parameter 7 |
| 8–9 | Modulation speed, type off |  |  | 0, 300 | Tone Room capture, [cambridge50.md](cambridge50.md) blank program and parameters. Unused slot stores 0. Turning modulation off stores 300 |
| 8–9 | Chorus speed | 300 | 7000 | 1 mHz | Tone Room capture, [cambridge50.md](cambridge50.md) scales |
| 8–9 | Flanger speed | 100 | 5000 | 1 mHz | Tone Room capture, [cambridge50.md](cambridge50.md) scales |
| 8–9 | Org Phase speed | 150 | 9000 | 1 mHz | Tone Room capture, [cambridge50.md](cambridge50.md) scales |
| 8–9 | Twin Trem speed | 2500 | 10000 | 1 mHz | Tone Room capture, [cambridge50.md](cambridge50.md) scales |
| 10 | Delay / reverb type | 0 | 4 | ids 0–4 | Tone Room capture, [cambridge50.md](cambridge50.md) parameter 10 |
| 11 | Mix | 0 | 100 | 1 | Tone Room capture, [cambridge50.md](cambridge50.md) parameters. Mix reached 0 and 100 |
| 12–13 | A.Delay, Tape Echo, Spring, Hall time | 40 | 1110 | 1 ms | Tone Room capture, [cambridge50.md](cambridge50.md) scales. Each type reached 40 ms and 1110 ms |

## Adio GT

Citations are [adio-gt.md](adio-gt.md).

| Index | Name | Min | Max | Step / allowed set | Source |
| --- | --- | ---: | ---: | --- | --- |
| 0 | Noise reduction |  |  | 0, 1, 2, 3, 4 | Tone Room capture, [adio-gt.md](adio-gt.md) scales |
| 1 | Enable flags |  |  | 0, 2, 4, 6 | Tone Room capture, [adio-gt.md](adio-gt.md) enable bits |
| 2 | Amp model |  |  | 0–22, 38 | Tone Room capture, [adio-gt.md](adio-gt.md) amp model |
| 3–9 | Gain through resonance | 0 | 100 | 1 | Tone Room capture, [adio-gt.md](adio-gt.md) scales |
| 10–12 | Bright cap, low cut, mid boost |  |  | 0, 1 | Tone Room capture, [adio-gt.md](adio-gt.md) scales |
| 15 | FX1 type |  |  | 3–13 | Tone Room capture, [adio-gt.md](adio-gt.md) parameter 15 |
| 16 | FX1 speed | 0 | 100 | 1 | Tone Room capture, [adio-gt.md](adio-gt.md) scales. Per-type clamp test pending |
| 17–20 | FX1 depth and other knobs | 0 | 100 | 1 | Tone Room capture, [adio-gt.md](adio-gt.md) parameters |
| 18 | Small Phase resonance |  |  | 0, 50 | Tone Room capture, [adio-gt.md](adio-gt.md) parameter 18 |
| 19 | Duo Phase Free serial / parallel |  |  | 0, 1 | Tone Room capture, [adio-gt.md](adio-gt.md) parameter 19 |
| 23 | FX2 type | 0 | 7 | ids 0–7 | Tone Room capture, [adio-gt.md](adio-gt.md) parameter 23 |
| 24–25 | Tape, Analog, Wide, Cross time | 30 | 1000 | 1 ms | Tone Room capture, [adio-gt.md](adio-gt.md) scales. Delay time reached 30 ms and 1000 ms. Per-type clamp test pending |
| 24–25 | Room time | 195 | 1200 | 1 ms | Tone Room capture, [adio-gt.md](adio-gt.md) scales. Clamp test pending |
| 24–25 | Hall time | 320 | 2500 | 1 ms | Tone Room capture, [adio-gt.md](adio-gt.md) scales. Clamp test pending |
| 24–25 | Spring time | 460 | 2000 | 1 ms | Tone Room capture, [adio-gt.md](adio-gt.md) scales. Clamp test pending |
| 24–25 | Plate time | 250 | 2000 | 1 ms | Tone Room capture, [adio-gt.md](adio-gt.md) scales. Clamp test pending |
| 26–27, 29–30 | FX2 feedback, mix, and damp or mod knobs | 0 | 100 | 1 | Tone Room capture, [adio-gt.md](adio-gt.md) scales |
| 28 | Delay high damp | 0 | 100 | 1 | Tone Room capture, [adio-gt.md](adio-gt.md) scales |
| 28 | Reverb pre-delay | 0 | 70 | 1 ms | Tone Room capture, [adio-gt.md](adio-gt.md) scales. Reached 0 and 70 |

FX2 time ends are recorded in [adio-gt.md](adio-gt.md). The clamp test still has to check each type. FX1 speed is documented as 0–100; the per-type clamp test is still pending, and that row is the unconfirmed Adio GT control.

## Adio BS

Citations are [adio-bs.md](adio-bs.md).

| Index | Name | Min | Max | Step / allowed set | Source |
| --- | --- | ---: | ---: | --- | --- |
| 0 | NR sens |  |  | 0, 1, 2, 3, 4 | Tone Room capture, [adio-bs.md](adio-bs.md) scales |
| 1 | Enable flags |  |  | 0, 2, 4, 6 | Tone Room capture, [adio-bs.md](adio-bs.md) enable bits |
| 2 | Amp model | 22 | 38 | ids 22–38 | Tone Room capture, [adio-bs.md](adio-bs.md) amp model |
| 3–9, 11–12 | Amp knobs | 0 | 100 | 1 | Tone Room capture, [adio-bs.md](adio-bs.md) scales. Classic EQ uses the same stored 0–100 |
| 9 | MID FREQ |  |  | 0, 1, 2, 3, 4, 5 | Tone Room capture, [adio-bs.md](adio-bs.md) scales |
| 10 | Model switch |  |  | 0, 1 | Tone Room capture, [adio-bs.md](adio-bs.md) amp controls |
| 15 | FX1 type |  |  | 0–7, 9, 12, 13 | Tone Room capture, [adio-bs.md](adio-bs.md) FX1 type |
| 16–19, 21 | FX1 knobs | 0 | 100 | 1 | Unconfirmed per type. [adio-bs.md](adio-bs.md) says the stored byte runs from 0 to 100 and gives sample points, including stereo chorus 0 and 100. Validator uses 0–100 |
| 18 | Small Phase resonance |  |  | 0, 50 | Tone Room capture, [adio-bs.md](adio-bs.md) FX1 type |
| 19 | Comp voice |  |  | 0, 1, 2 | Tone Room capture, [adio-bs.md](adio-bs.md) parameter 19 |
| 20 | T.Wah polarity |  |  | 0, 1 | Tone Room capture, [adio-bs.md](adio-bs.md) parameter 20 |
| 23 | FX2 type | 0 | 7 | ids 0–7 | Tone Room capture, [adio-bs.md](adio-bs.md) FX2 type |
| 24–25 | Tape time | 30 | 1000 | 1 ms | Unconfirmed. [adio-bs.md](adio-bs.md) lists 30–1000 ms. The scales section gives sample encodings, including 30 ms. Validator uses 30–1000 |
| 24–25 | A.Dly time | 30 | 1000 | 1 ms | Unconfirmed. Same table. Validator uses 30–1000 |
| 24–25 | Wide Dly time | 30 | 1000 | 1 ms | Unconfirmed. Same table. Validator uses 30–1000 |
| 24–25 | Cross Delay time | 30 | 1000 | 1 ms | Unconfirmed. Same table. Validator uses 30–1000 |
| 24–25 | Room time | 130 | 1200 | 1 ms | Unconfirmed. [adio-bs.md](adio-bs.md) lists 130–1200 ms. Validator uses 130–1200 |
| 24–25 | Hall time | 320 | 2500 | 1 ms | Unconfirmed. [adio-bs.md](adio-bs.md) lists 320–2500 ms. Validator uses 320–2500 |
| 24–25 | Spring time | 460 | 2000 | 1 ms | Unconfirmed. [adio-bs.md](adio-bs.md) lists 460–2000 ms. Validator uses 460–2000 |
| 24–25 | Plate time | 250 | 2000 | 1 ms | Unconfirmed. [adio-bs.md](adio-bs.md) lists 250–2000 ms. Validator uses 250–2000 |
| 26–27, 29–30 | FX2 mix and the other FX2 knobs | 0 | 100 | 1 | Tone Room capture, [adio-bs.md](adio-bs.md) scales |
| 28 | Reverb pre-delay | 0 | 70 | 1 ms | Tone Room capture, [adio-bs.md](adio-bs.md) scales |

## Clamp test so far

`scripts/probe-limits.ts` writes the boundary banks. The banks and the Tone Room re-saves stay outside the repository.

Passive re-save, before this note: 44 probe banks, covering Adio BS, Adio GT, and the Cambridge50 modulation banks, came back with 0 byte diffs. Probe values included 0, 1, the suspected ends, one past each end, 255, and 65535.

Tone Room clamp test writes already read back:

| Family | Control | Floor written | Ceiling written |
| --- | --- | ---: | ---: |
| VX50 GTV | Chorus speed | 300 | 7000 |
| VX50 GTV | A.Delay time | 40 | 1110 |

The other named gaps are still pending: VX50 Flanger, Org Phase, and Twin Trem floors; VX50 Tape Echo, Spring, and Hall time; VX II and Cambridge50 time checks; Adio GT time and FX1; Adio BS FX2 time and FX1; VT delay time and pedal speeds.
