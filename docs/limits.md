# Parameter limits

The editor writes only values Tone Room itself writes. This page lists every assigned parameter, the range the validator enforces, and where that range comes from.

Source values:

- `Tone Room capture` — the mapping saves recorded the ends. The citation is the format note.
- `Tone Room clamp test` — a boundary bank was opened in Tone Room 1.4.0, the control was driven, and the written value was read back.
- `Unconfirmed` — the mapping notes do not record both ends, and the clamp test did not drive that control. The validator uses the narrowest range those captures did store.

A passive load and `Save USER PROGRAMS As`, with no control touched, wrote the probe bytes back unchanged. Tone Room 1.4.0 does not clamp an untouched out-of-range value on save. A legal limit is a value Tone Room writes after the control is used, or a value the mapping saves already stored.

## Summary

Counts below are table rows. A row can cover several knobs that share one range. A speed or time pair is one row.

| Family | Capture | Clamp test | Unconfirmed |
| --- | ---: | ---: | ---: |
| VT20X / VT40X / VT100X | 20 | 3 | 0 |
| VX50 GTV | 9 | 6 | 0 |
| VX II | 13 | 1 | 0 |
| Cambridge50 | 13 | 0 | 0 |
| Adio GT | 18 | 2 | 0 |
| Adio BS | 13 | 10 | 1 |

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
| 16–17 | Chorus speed | 100 | 10000 | 1 mHz | Tone Room clamp test. Driving the speed knob to the floor wrote 100. Driving it to the ceiling wrote 10000. [format.md](format.md) had stated 0.100–10 Hz |
| 16, 18–22 | Comp and drive knobs | 0 | 100 | 1 | Tone Room capture, [format.md](format.md) pedal 1 |
| 20 | Comp voice |  |  | 0, 1, 2 | Tone Room capture, [format.md](format.md) parameter 20 |
| 21–22 | Chorus low cut, high cut |  |  | 0, 1 | Tone Room capture, [format.md](format.md) scales |
| 23 | Pedal 2 type | 0 | 6 | ids 0–6 | Tone Room capture, [format.md](format.md) pedal 2 |
| 24–25 | Flanger speed | 100 | 5000 | 1 mHz | Tone Room capture, [format.md](format.md) scales. The clamp test wrote 100 and 5000 |
| 24–25 | Phaser speed | 100 | 10000 | 1 mHz | Tone Room capture, [format.md](format.md) scales. The clamp test wrote 100 and 10000 for Blk Phaser, Org Phaser 1, and Org Phaser 2 |
| 24–25 | Tremolo speed | 1650 | 10000 | 1 mHz | Tone Room capture, [format.md](format.md) scales. The clamp test wrote 1650 and 10000 |
| 24–25 | Tape Echo time | 30 | 1200 | 1 ms | Tone Room clamp test. Driving the time knob to the floor wrote 30. Driving it to the ceiling wrote 1200. [format.md](format.md) had stated 30–1200 ms for both delays together |
| 24–25 | Analog Delay time | 30 | 1200 | 1 ms | Tone Room clamp test. Driving the time knob to the floor wrote 30. Driving it to the ceiling wrote 1200 |
| 26–30 | Pedal 2 knobs | 0 | 100 | 1 | Tone Room capture, [format.md](format.md) pedal 2 |
| 28–29 | Flanger low cut, high cut |  |  | 0, 1 | Tone Room capture, [format.md](format.md) scales |
| 39 | Reverb type | 0 | 3 | ids 0–3 | Tone Room capture, [format.md](format.md) parameter 39 |
| 40–41, 43–44 | Reverb mix, time, low damp, high damp | 0 | 100 | 1 | Tone Room capture, [format.md](format.md) scales |
| 42 | Reverb pre-delay | 0 | 70 | 1 ms | Tone Room capture, [format.md](format.md) scales, maximum stores 70 |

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
| 8–9 | Chorus speed | 300 | 7000 | 1 mHz | Tone Room clamp test. Stored 0 displayed 0.300 Hz. Driving the speed knob to the floor and writing the slot stored 300. Driving it to the ceiling stored 7000 |
| 8–9 | Flanger speed | 100 | 5000 | 1 mHz | Tone Room clamp test. Driving the speed knob to the floor wrote 100. Driving it to the ceiling wrote 5000. The earlier mapping drag turned the effect off, and the default written when Flanger is selected is 200 |
| 8–9 | Org Phase speed | 150 | 9000 | 1 mHz | Tone Room clamp test. Driving the speed knob to the floor wrote 150. Driving it to the ceiling wrote 9000. The default written when Org Phase is selected is 1000 |
| 8–9 | Twin Trem speed | 2500 | 10000 | 1 mHz | Tone Room clamp test. Driving the speed knob to the floor wrote 2500. Driving it to the ceiling wrote 10000. The default written when Twin Trem is selected is 5000 |
| 10 | Delay / reverb type | 0 | 4 | ids 0–4 | Tone Room capture, [vx50gtv.md](vx50gtv.md) parameter 10 |
| 11 | Mix | 0 | 100 | 1 | Tone Room capture, [vx50gtv.md](vx50gtv.md) parameters. Spring mix reached 0 and 100 |
| 12–13 | A.Delay time | 40 | 1110 | 1 ms | Tone Room clamp test. Stored 0, 1, and 39 displayed 40 ms. Stored 1111 displayed 1110 ms. Writing the slot after driving the time knob to the floor stored 40. Driving it to the ceiling stored 1110 |
| 12–13 | Spring time | 40 | 1110 | 1 ms | Tone Room capture, [vx50gtv.md](vx50gtv.md) parameters. The clamp test wrote 40 and 1110 |
| 12–13 | Tape Echo, Hall time | 40 | 1110 | 1 ms | Tone Room clamp test. Driving each time knob to the floor wrote 40. Driving each to the ceiling wrote 1110 |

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
| 12–13 | Spring time | 40 | 1110 | 1 ms | Tone Room capture, [vx2.md](vx2.md) parameters. The clamp test wrote 40 and 1110 |
| 12–13 | A.Delay, Tape Echo, Hall time | 40 | 1110 | 1 ms | Tone Room clamp test. Driving each time knob to the floor wrote 40. Driving each to the ceiling wrote 1110. [vx2.md](vx2.md) had recorded 1110 ms for these types |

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
| 12–13 | A.Delay, Tape Echo, Spring, Hall time | 40 | 1110 | 1 ms | Tone Room capture, [cambridge50.md](cambridge50.md) scales. Each type reached 40 ms and 1110 ms. The clamp test wrote those same ends |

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
| 16 | FX1 speed, Twin Trem and Harmonic Trem | 50 | 100 | 1 | Tone Room clamp test. Driving each speed knob to the floor wrote 50. Driving each to the ceiling wrote 100. The display stayed at 1.00 Hz at the floor |
| 16 | FX1 speed, other types | 0 | 100 | 1 | Tone Room capture, [adio-gt.md](adio-gt.md) scales. The clamp test wrote 0 and 100 for CE Chorus, Stereo Chorus, Black Flanger, Stereo Flanger, Org Phaser 1, Org Phaser 2, Small Phase, Duo Phase Free, and Duo Phase Sync |
| 17–20 | FX1 depth and other knobs | 0 | 100 | 1 | Tone Room capture, [adio-gt.md](adio-gt.md) parameters |
| 18 | Small Phase resonance |  |  | 0, 50 | Tone Room capture, [adio-gt.md](adio-gt.md) parameter 18 |
| 19 | Duo Phase Free serial / parallel |  |  | 0, 1 | Tone Room capture, [adio-gt.md](adio-gt.md) parameter 19 |
| 23 | FX2 type | 0 | 7 | ids 0–7 | Tone Room capture, [adio-gt.md](adio-gt.md) parameter 23 |
| 24–25 | Tape, Analog, Wide, Cross time | 30 | 1000 | 1 ms | Tone Room capture, [adio-gt.md](adio-gt.md) scales. The clamp test wrote 30 and 1000 for each of the four delay types |
| 24–25 | Room time | 130 | 1200 | 1 ms | Tone Room clamp test. Driving the time knob to the floor wrote 130. Driving it to the ceiling wrote 1200. [adio-gt.md](adio-gt.md) had recorded 195 ms from the earlier mapping save |
| 24–25 | Hall time | 320 | 2500 | 1 ms | Tone Room capture, [adio-gt.md](adio-gt.md) scales. The clamp test wrote 320 and 2500 |
| 24–25 | Spring time | 460 | 2000 | 1 ms | Tone Room capture, [adio-gt.md](adio-gt.md) scales. The clamp test wrote 460 and 2000 |
| 24–25 | Plate time | 250 | 2000 | 1 ms | Tone Room capture, [adio-gt.md](adio-gt.md) scales. The clamp test wrote 250 and 2000 |
| 26–27, 29–30 | FX2 feedback, mix, and damp or mod knobs | 0 | 100 | 1 | Tone Room capture, [adio-gt.md](adio-gt.md) scales |
| 28 | Delay high damp | 0 | 100 | 1 | Tone Room capture, [adio-gt.md](adio-gt.md) scales |
| 28 | Reverb pre-delay | 0 | 70 | 1 ms | Tone Room capture, [adio-gt.md](adio-gt.md) scales. Reached 0 and 70 |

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
| 16 | FX1 first knob, Twin Trem and Harmonic Trem speed | 50 | 100 | 1 | Tone Room clamp test. Driving each speed knob to the floor wrote 50. Driving each to the ceiling wrote 100. The display stayed at 1.00 Hz at the floor |
| 16 | FX1 first knob, other types | 0 | 100 | 1 | Tone Room clamp test. Comp sens, T.Wah sens, Fuzz gain, and the chorus, flanger, phaser, and Small Phase speeds each wrote 0 and 100 |
| 17–19, 21 | FX1 depth and the other FX1 knobs | 0 | 100 | 1 | Unconfirmed ends. [adio-bs.md](adio-bs.md) says the stored byte runs from 0 to 100 and gives sample points. The clamp test drove the first knob of each type and did not drive these knobs to both ends. Validator uses 0–100 |
| 18 | Small Phase resonance |  |  | 0, 50 | Tone Room capture, [adio-bs.md](adio-bs.md) FX1 type |
| 19 | Comp voice |  |  | 0, 1, 2 | Tone Room capture, [adio-bs.md](adio-bs.md) parameter 19 |
| 20 | T.Wah polarity |  |  | 0, 1 | Tone Room capture, [adio-bs.md](adio-bs.md) parameter 20 |
| 23 | FX2 type | 0 | 7 | ids 0–7 | Tone Room capture, [adio-bs.md](adio-bs.md) FX2 type |
| 24–25 | Tape time | 30 | 1000 | 1 ms | Tone Room clamp test. Driving the time knob to the floor wrote 30. Driving it to the ceiling wrote 1000 |
| 24–25 | A.Dly time | 30 | 1000 | 1 ms | Tone Room clamp test. Driving the time knob to the floor wrote 30. Driving it to the ceiling wrote 1000 |
| 24–25 | Wide Dly time | 30 | 1000 | 1 ms | Tone Room clamp test. Driving the time knob to the floor wrote 30. Driving it to the ceiling wrote 1000 |
| 24–25 | Cross Delay time | 30 | 1000 | 1 ms | Tone Room clamp test. Driving the time knob to the floor wrote 30. Driving it to the ceiling wrote 1000 |
| 24–25 | Room time | 130 | 1200 | 1 ms | Tone Room clamp test. Driving the time knob to the floor wrote 130. Driving it to the ceiling wrote 1200 |
| 24–25 | Hall time | 320 | 2500 | 1 ms | Tone Room clamp test. Driving the time knob to the floor wrote 320. Driving it to the ceiling wrote 2500 |
| 24–25 | Spring time | 460 | 2000 | 1 ms | Tone Room clamp test. Driving the time knob to the floor wrote 460. Driving it to the ceiling wrote 2000 |
| 24–25 | Plate time | 250 | 2000 | 1 ms | Tone Room clamp test. Driving the time knob to the floor wrote 250. Driving it to the ceiling wrote 2000 |
| 26–27, 29–30 | FX2 mix and the other FX2 knobs | 0 | 100 | 1 | Tone Room capture, [adio-bs.md](adio-bs.md) scales |
| 28 | Reverb pre-delay | 0 | 70 | 1 ms | Tone Room capture, [adio-bs.md](adio-bs.md) scales |

## Clamp test

`scripts/probe-limits.ts` writes the boundary banks. The banks and the Tone Room re-saves stay outside the repository.

Passive re-save: the probe banks for all six families came back with 0 byte diffs. Probe values included 0, 1, the suspected ends, one past each end, 255, and 65535. An untouched out-of-range value is kept on save.

The clamp test then drove each named gap to the floor and the ceiling and wrote the slot. The written ends are the rows marked `Tone Room clamp test` above. Two results differ from the earlier notes: Adio GT Room time stops at 130 ms, and Adio GT and Adio BS Twin Trem and Harmonic Trem speed stop at 50.

The one remaining unconfirmed row is the Adio BS FX1 knobs other than the first knob of each type. The validator keeps 0–100, the range named in the format note and the range of the sample points those captures stored.
