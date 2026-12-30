# `.agtprog` format

Scope: Tone Room banks for the Adio GT and Adio Air GT. Both devices use the same `.agtprog` extension and the same `AGTPROG1000 ` header. A blank Adio GT save and a blank Adio Air GT save were byte-identical. The VT20X, VT40X, and VT100X `.vtxprog` map is unchanged and is documented in [format.md](format.md). The VX50 GTV bank is in [vx50gtv.md](vx50gtv.md).

Each assignment comes from a Tone Room 1.4.0 save that moved one control. The amp was not connected. Knob names are the Tone Room labels.

## File layout

| Region | Size | Contents |
| --- | ---: | --- |
| Header | 32 bytes | ASCII `AGTPROG1000 ` (12 bytes, including the trailing space), then a 20-byte pad. The editor keeps that pad and writes it back. A bank with no pad stores zeros. |
| Program | 62 bytes | 16-byte name, then 46 parameter bytes |
| Rest of file | 62 × N | Programs back to back. N is `(file length − 32) / 62` |

The name is space-padded. On load, trailing spaces and null bytes are stripped and embedded null bytes are removed. The editor keeps characters in the printable ASCII range and stores at most 16 of them. The amp’s user bank is eight programs, A1 through B4. A file can carry more, and the editor keeps them.

An eight-program bank is 528 bytes.

Parameter indexes below are into the 46-byte block.

## Diagrams

Offsets below match `src/lib/adio-gt.ts`. Parameter N is program byte 16+N.

### File layout

![.agtprog file layout: 12-byte magic, 20-byte pad, then 62-byte programs](images/agt-file.svg)

### Program byte map

![.agtprog program byte map with name, amp, flags, FX1, FX2, and unassigned ranges](images/agt-program.svg)

| Program bytes | Parameter | Section |
| --- | --- | --- |
| 0–15 | — | Name, space-padded |
| 16 | 0 | Amp: noise reduction |
| 17 | 1 | Enable flags |
| 18–28 | 2–12 | Amp: model, knobs, bright cap, low cut, mid boost |
| 29–30 | 13–14 | Unassigned |
| 31–36 | 15–20 | FX1 |
| 37–38 | 21–22 | Unassigned |
| 39–46 | 23–30 | FX2 |
| 47–61 | 31–45 | Unassigned |

This format has no separate reverb section. Reverb types live in FX2.

### Enable bits

Parameter 1 is program byte 17. FX1 on adds 2 and FX2 on adds 4.

![.agtprog parameter 1 bits: FX1 and FX2 enables](images/agt-flags.svg)

### Worked hex example

`scripts/check-adio-gt.ts` writes `blankAdioGtProgram("Blank")`. The file is 94 bytes:

```
0000  41 47 54 50 52 4f 47 31 30 30 30 20 00 00 00 00
0010  00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00
0020  42 6c 61 6e 6b 20 20 20 20 20 20 20 20 20 20 20
0030  00 00 07 32 32 32 32 32 37 5a 01 00 00 00 00 04
0040  19 5a 32 00 00 00 00 01 40 01 3b 32 16 00 00 00
0050  00 00 00 00 00 00 00 00 00 00 00 00 00 00
```

| Bytes | Field | Stored | Meaning |
| --- | --- | --- | --- |
| 0–11 | Magic | `AGTPROG1000 ` | Constant header, including the trailing space |
| 12–31 | Pad | 20 zeros | Unassigned pad |
| 32–47 | Name | `Blank` + spaces | 16-byte name |
| 48 | Param 0 | `00` | Noise reduction off |
| 49 | Param 1 | `00` | FX1 and FX2 off |
| 50 | Param 2 | `07` | VOX AC30TB |
| 51–57 | Params 3–9 | `32 32 32 32 32 37 5a` | Gain through volume 5.0, tone 5.5, resonance 9.0 |
| 58–60 | Params 10–12 | `01 00 00` | Bright cap on, low cut off, mid boost off |
| 61–62 | Params 13–14 | `00 00` | Unassigned |
| 63 | Param 15 | `04` | FX1 Stereo Chorus |
| 64–68 | Params 16–20 | `19 5a 32 00 00` | Speed 25, depth 90, mix 50 |
| 69–70 | Params 21–22 | `00 00` | Unassigned |
| 71 | Param 23 | `01` | FX2 Analog Delay |
| 72–73 | Params 24–25 | `40 01` | Time 320 ms |
| 74–78 | Params 26–30 | `3b 32 16 00 00` | Feedback 59, mix 50, high damp 22 |
| 79–93 | Params 31–45 | zeros | Unassigned |

## Scales

A 0–10 knob is stored times ten, so 5.0 is 50 and 10.0 is 100. Noise reduction is 0 for off and 1 through 4 for the four NR steps. Switches store 0 or 1. Amp and effect types are ids.

FX1 speed is one byte. Most types reach 0 and 100. Twin Trem and Harmonic Trem stop at 50 when the speed knob is driven to the floor, and both reach 100. Tone Room shows a nonlinear Hz value: 0 is 0.100 Hz, 25 is 0.30 Hz, 50 is 1.00 Hz, 75 is 3.0 Hz, and 100 is 10.0 Hz.

Delay and reverb time is an unsigned little-endian millisecond count. 30 ms is 30 and 0. 320 ms is 64 and 1. 1000 ms is 232 and 3. 1200 ms is 176 and 4. 2500 ms is 196 and 9.

Delay time reached 30 ms and 1000 ms. A later clamp test drove Room to 130 ms and 1200 ms. The earlier mapping save had stopped at 195 ms. Hall time reached 320 ms and 2500 ms. Spring time reached 460 ms and 2000 ms. Plate time reached 250 ms and 2000 ms. Reverb pre-delay is a raw millisecond count and reached 0 and 70.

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
| 18 | Brit Verb |
| 19 | Original Clean |
| 20 | Texas Lead |
| 21 | Acoustic Simulator |
| 38 | FLAT |

Selecting a model in Tone Room also loads that model’s preset name, knobs, and effects. The editor writes the amp id and leaves the other bytes as they are. Acoustic Simulator labels parameter 8 Body. FLAT hides tone and resonance; selecting FLAT showed those knobs at 0.0 and left the stored bytes as they were.

## Parameters

| Parameter | Control |
| --- | --- |
| 0 | Noise reduction. 0 off, 1 through 4 |
| 1 | Effect enable. 0 both off, 2 FX1 on, 4 FX2 on, 6 both on |
| 2 | Amp model |
| 3 | Gain |
| 4 | Treble |
| 5 | Middle |
| 6 | Bass |
| 7 | Volume |
| 8 | Tone, presence, or body |
| 9 | Resonance |
| 10 | Bright cap |
| 11 | Low cut |
| 12 | Mid boost |
| 15 | FX1 type. 3 CE Chorus, 4 Stereo Chorus, 5 Black Flanger, 6 Stereo Flanger, 7 Org Phaser 1, 8 Org Phaser 2, 9 Small Phase, 10 Duo Phase Free, 11 Duo Phase Sync, 12 Twin Trem, 13 Harmonic Trem |
| 16 | FX1 speed, 0–100 |
| 17 | FX1 depth |
| 18 | Chorus mix, flanger/phaser/duo resonance, Small Phase resonance 0 or 50, Twin Trem duty |
| 19 | Flanger/phaser manual, Duo Phase Free serial/parallel, Twin Trem spread |
| 20 | Duo Phase Free R speed, Duo Phase Sync spread |
| 23 | FX2 type. 0 Tape, 1 Analog Delay, 2 Wide Delay, 3 Cross Delay, 4 Room, 5 Hall, 6 Spring, 7 Plate |
| 24–25 | FX2 time, little-endian milliseconds |
| 26 | Delay feedback. Reverb saves left this byte as it was |
| 27 | Delay or reverb mix |
| 28 | Delay high damp, stored times ten. Reverb pre-delay, raw milliseconds |
| 29 | Delay mod speed. Reverb high damp |
| 30 | Delay mod depth. Reverb low damp |

Selecting an FX type writes the type byte and leaves the enable bit as it was. Changing the FX2 type in the editor clamps time into the selected type’s range.

## Blank program

With no amp connected, Tone Room’s empty user slot is VOX AC30TB, gain through bass and volume at 5.0, tone 5.5, resonance 9.0, bright cap on, noise reduction off, and both effects off. FX1 stays Stereo Chorus and FX2 stays Analog Delay at 320 ms:

`0, 0, 7, 50, 50, 50, 50, 50, 55, 90, 1, 0, 0, 0, 0, 4, 25, 90, 50, 0, 0, 0, 0, 1, 64, 1, 59, 50, 22, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0`

The name field is spaces.

## Unassigned

Parameters 13, 14, 21, 22, and 31–45 stayed 0 in the saves. The 20 header bytes after the magic are an unassigned pad; the files examined store zeros there. The magic itself is the constant above, not a control. WIDE, USB routing, and audio EQ are amp-global controls and did not change a saved program.
