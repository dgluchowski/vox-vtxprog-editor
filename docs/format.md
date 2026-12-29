# `.vtxprog` format

Scope: Tone Room banks for the VT20X, VT40X, and VT100X. The measured VT layout is in [vtx.md](vtx.md). The VX50 GTV bank is in [vx50gtv.md](vx50gtv.md). The VX II bank is in [vx2.md](vx2.md). The Cambridge50 bank is in [cambridge50.md](cambridge50.md). The Adio GT and Adio Air GT bank is in [adio-gt.md](adio-gt.md). The Adio BS and Adio Air BS bank is in [adio-bs.md](adio-bs.md). The editor writes this map. Knob names are the Tone Room labels from the single-variable saves.

## File layout

| Region | Size | Contents |
| --- | ---: | --- |
| Header | 32 bytes | ASCII `VTXPROG1000 ` (12 bytes, including the trailing space), then a 20-byte pad. The editor keeps that pad and writes it back. A bank with no pad stores zeros. |
| Program | 62 bytes | 16-byte name, then 46 parameter bytes |
| Rest of file | 62 × N | Programs back to back. N is `(file length − 32) / 62` |

The name is space-padded. On load, trailing spaces and null bytes are stripped and embedded null bytes are removed. The editor keeps characters in the printable ASCII range and stores at most 16 of them. The name field shows that same text. The amp’s user bank is eight programs. A file can carry more, and the editor keeps them.

Parameter indexes below are into the 46-byte block.

## Diagrams

Offsets below match `src/lib/vtx.ts` and `src/lib/amps.ts`. Parameter N is program byte 16+N.

### File layout

![.vtxprog file layout: 12-byte magic, 20-byte pad, then 62-byte programs](images/vtx-file.svg)

### Program byte map

![.vtxprog program byte map with name, amp, flags, pedals, reverb, and unassigned ranges](images/vtx-program.svg)

| Program bytes | Parameter | Section |
| --- | --- | --- |
| 0–15 | — | Name, space-padded |
| 16 | 0 | Amp: noise reduction |
| 17 | 1 | Enable flags |
| 18–30 | 2–14 | Amp: model, knobs, switches, bias, class |
| 31–38 | 15–22 | Pedal 1 |
| 39–46 | 23–30 | Pedal 2 |
| 47–54 | 31–38 | Unassigned |
| 55–60 | 39–44 | Reverb |
| 61 | 45 | Unassigned |

### Enable bits

Parameter 1 is program byte 17. Pedal 1 on adds 2, pedal 2 on adds 4, and reverb on adds 16.

![.vtxprog parameter 1 bits: pedal 1, pedal 2, and reverb enables](images/vtx-flags.svg)

### Worked hex example

`scripts/check-vtx.ts` writes `blankProgram("Empty")`. The file is 94 bytes:

```
0000  56 54 58 50 52 4f 47 31 30 30 30 20 00 00 00 00
0010  00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00
0020  45 6d 70 74 79 20 20 20 20 20 20 20 20 20 20 20
0030  18 10 00 23 3d 47 3c 09 00 3c 01 00 00 00 01 01
0040  00 03 30 24 32 00 00 05 75 00 21 32 00 00 05 00
0050  00 00 00 00 00 00 00 00 26 2d 00 24 19 00
```

| Bytes | Field | Stored | Meaning |
| --- | --- | --- | --- |
| 0–11 | Magic | `VTXPROG1000 ` | Constant header, including the trailing space |
| 12–31 | Pad | 20 zeros | Unassigned pad |
| 32–47 | Name | `Empty` + spaces | 16-byte name |
| 48 | Param 0 | `18` (24) | Noise reduction 2.4 |
| 49 | Param 1 | `10` (16) | Reverb on; both pedals off |
| 50 | Param 2 | `00` | Deluxe CL Vibrato |
| 51–54 | Params 3–6 | `23 3d 47 3c` | Gain 3.5, treble 6.1, middle 7.1, bass 6.0 |
| 55–57 | Params 7–9 | `09 00 3c` | Volume 0.9, Presence 0.0, Resonance 6.0 |
| 58–62 | Params 10–14 | `01 00 00 00 01` | Bright cap on, low cut off, mid boost off, standard bias, class AB |
| 63 | Param 15 | `01` | Pedal 1 Chorus |
| 64–65 | Params 16–17 | `00 03` | Chorus speed 768 millihertz (0.768 Hz) |
| 66–70 | Params 18–22 | `30 24 32 00 00` | Depth 4.8, manual 3.6, mix 5.0, cuts off |
| 71 | Param 23 | `05` | Pedal 2 Tape Echo |
| 72–73 | Params 24–25 | `75 00` | Delay time 117 ms |
| 74–78 | Params 26–30 | `21 32 00 00 05` | Level 3.3, feedback 5.0, tone 0.0, mod speed 0.0, mod depth 0.5 |
| 79–86 | Params 31–38 | zeros | Unassigned |
| 87–92 | Params 39–44 | `00 26 2d 00 24 19` | Room, mix 3.8, time 4.5, pre-delay 0, low damp 3.6, high damp 2.5 |
| 93 | Param 45 | `00` | Unassigned |

## Scales

A 0–10 knob is stored times ten, so 10 is 100. Pre-delay does not use that scale: the maximum stores 70. Switches are 0 or 1. Types, bias, and class are ids.

Modulation speed is an unsigned little-endian millihertz count in two bytes.

| Hz | Stored pair |
| ---: | --- |
| 0.100 | 100, 0 |
| 0.200 | 200, 0 |
| 1 | 232, 3 |
| 1.650 | 114, 6 |
| 2 | 208, 7 |
| 5 | 136, 19 |
| 10 | 16, 39 |

Delay time is an unsigned little-endian millisecond count.

| Time | Byte 0 | Byte 1 |
| ---: | ---: | ---: |
| 30 ms | 30 | 0 |
| 100 ms | 100 | 0 |
| 300 ms | 44 | 1 |
| 1200 ms | 176 | 4 |

Chorus speed uses parameters 16 and 17, range 0.100–10 Hz. Flanger speed uses 24 and 25, range 0.100–5 Hz. Phaser speed uses the same pair, range 0.100–10 Hz. Tremolo speed uses it from 1.650 Hz to 10 Hz. Analog delay and tape echo time use it from 30 ms to 1200 ms. A clamp test drove chorus, each pedal 2 speed, Tape Echo time, and Analog Delay time to both ends and wrote those same values.

## Amp model (parameter 2)

| Id | Model |
| ---: | --- |
| 0 | Deluxe CL Vibrato |
| 1 | Deluxe CL Normal |
| 2 | Tweed 4x10 Bright |
| 3 | Tweed 4x10 Normal |
| 4 | Boutique CL |
| 5 | Boutique OD |
| 6 | VOX AC30 |
| 7 | VOX AC30TB |
| 8 | Brit 1959 Treble |
| 9 | Brit 1959 Normal |
| 10 | Brit 800 |
| 11 | Brit VM |
| 12 | SL-OD |
| 13 | Double Rec |
| 14 | Cali Elation |
| 15 | Erupt III CH2 |
| 16 | Erupt III CH3 |
| 17 | Boutique Metal |
| 18 | Brit OR MkII |
| 19 | Original Clean |

Selecting VOX AC30 or VOX AC30TB writes class A (parameter 14 = 0). Selecting a different model after either of those writes class AB (parameter 14 = 1). The Power amp control stays editable on both models, and on every other model, and a direct change writes 0 or 1. A tone description does the same class write when it changes the amp to or from those two models.

## Parameters

| Parameter | Control |
| --- | --- |
| 0 | Noise reduction. 0 and 100 are the ends of the 0–10 knob. |
| 1, +2 | Pedal 1 on |
| 1, +4 | Pedal 2 on |
| 1, +16 | Reverb on |
| 2 | Amp model, 0–19 |
| 3 | Gain |
| 4 | Treble |
| 5 | Middle |
| 6 | Bass |
| 7 | The 5.0 knob. The editor labels it Volume on every amp. |
| 8 | The 2.0 knob. Tone on AC30 and AC30TB, Presence on the other models. |
| 9 | Resonance, the 7.5 knob. |
| 10 | Bright cap. 0 off, 1 on |
| 11 | Low cut. 0 off, 1 on |
| 12 | Mid boost. 0 off, 1 on |
| 13 | Bias. 0 standard, 1 cold, 2 hot |
| 14 | Power-amp class. 0 class A, 1 class AB |
| 15 | Pedal 1 type, 0–9 |
| 16 | Comp sensitivity. Drive gain |
| 16–17 | Chorus speed, little-endian millihertz |
| 18 | Comp level. Drive tone. Chorus depth |
| 19 | Comp attack. Drive level. Chorus manual |
| 20 | Comp voice, stored 0, 1, 2 for voices 1, 2, 3. Drive treble. Chorus mix |
| 21 | Chorus low cut. Drive middle |
| 22 | Chorus high cut. Drive bass |
| 23 | Pedal 2 type, 0–6 |
| 24–25 | Pedal 2 speed (millihertz) or delay time (milliseconds), little-endian |
| 26 | Flanger depth. Phaser resonance. Tremolo depth. Delay level |
| 27 | Flanger manual. Phaser manual. Tremolo duty. Delay feedback |
| 28 | Flanger low cut. Phaser depth. Tremolo shape. Delay tone |
| 29 | Flanger high cut. Tremolo level. Delay mod speed |
| 30 | Flanger resonance. Delay mod depth |
| 39 | Reverb type. 0 room, 1 spring, 2 hall, 3 plate |
| 40 | Reverb mix |
| 41 | Reverb time |
| 42 | Reverb pre-delay. Maximum is 70 |
| 43 | Reverb low damp |
| 44 | Reverb high damp |

Parameters 7, 8, and 9 were each moved on their own, from 50, 20, and 75 to 100. Chorus depth, manual, and mix were each moved to 100 at 18, 19, and 20. The speed pair stayed 50, 0 on those three saves, and parameters 21 and 22 stayed off.

Flanger manual is parameter 27. The isolating save turned pedal 2 on and moved 77 to 100. Depth stayed 50, resonance stayed 35, and the speed pair stayed 200, 0 (0.200 Hz). Gain was 100 on every program in that bank.

## Pedal 1 (parameter 15)

Stored order: Comp, Chorus, Tube OD, Gold Drive, Treble Boost, RC Turbo, Orange Dist, Fat Dist, Brit Lead, Fuzz.

Tube OD knobs, each taken to 100 on its own save: drive 16, tone 18, level 19, treble 20, middle 21, bass 22. Comp uses sensitivity 16, level 18, attack 19, and voice 20. Chorus is the row in the table above.

Gold Drive, Treble Boost, RC Turbo, Orange Dist, Fat Dist, Brit Lead, and Fuzz share the Tube OD row. The type id is its own byte. The knob sweep is the Tube OD sweep. Changing the pedal 1 type clamps parameters 16–22 into the selected type’s choices and ranges, and clears any of those bytes the selected type does not use.

## Pedal 2 (parameter 23)

Stored order: Flanger, Blk Phaser, Org Phaser 1, Org Phaser 2, Tremolo, Tape Echo, Analog Delay.

Flanger: speed pair 24–25, depth 26, manual 27, low cut 28, high cut 29, resonance 30. Blk Phaser and Org Phaser 1: speed pair, resonance 26, manual 27, depth 28. Org Phaser 2 uses that same row. Tremolo: speed pair, depth 26, duty 27, shape 28, level 29. Analog delay: time pair 24–25, level 26, feedback 27, tone 28, mod speed 29, mod depth 30. Tape Echo uses that row. Selecting analog delay or tape echo from any other pedal type starts the time pair at 30 ms. Switching between those two keeps the time, clamped to 30–1200 ms. Changing the pedal 2 type clamps parameters 24–30 into the selected type’s choices and ranges, and clears any of those bytes the selected type does not use. Millihertz pairs clamp to that knob’s range.

## Unassigned

Parameter 1 bits 0, 3, 5, 6, and 7 have no Tone Room control. The saves use 0, 2, 4, 6, 16, and 22, which are combinations of pedal 1, pedal 2, and reverb. Parameters 31–38 are unassigned. Parameter 45 is unassigned. The 20-byte header pad is unassigned. Those pad bytes, parameters 31–38, and parameter 45 are zero in the programs examined. The 12-byte magic is a constant, not a control.
