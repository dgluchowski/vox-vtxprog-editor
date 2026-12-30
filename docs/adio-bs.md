# `.absprog` format

Scope: Tone Room banks for the Adio BS and the Adio Air BS. Both devices use the same extension, the same `ABSPROG1000 ` header, and the same 528-byte eight-program bank. A blank Adio BS save and a blank Adio Air BS save were byte-identical, and moving gain on Adio Air BS wrote the same parameter byte as on Adio BS. The VT20X, VT40X, and VT100X `.vtxprog` map is unchanged and is documented in [format.md](format.md). The VX50 GTV bank is in [vx50gtv.md](vx50gtv.md).

Each assignment comes from a Tone Room 1.4.0 save that moved one control. The amp was not connected. Knob names are the Tone Room labels.

## File layout

| Region | Size | Contents |
| --- | ---: | --- |
| Header | 32 bytes | ASCII `ABSPROG1000 ` (12 bytes, including the trailing space), then a 20-byte pad. The editor keeps that pad and writes it back. A bank with no pad stores zeros. |
| Program | 62 bytes | 16-byte name, then 46 parameter bytes |
| Rest of file | 62 × N | Programs back to back. N is `(file length − 32) / 62` |

The name is space-padded. On load, trailing spaces and null bytes are stripped and embedded null bytes are removed. The editor keeps characters in the printable ASCII range and stores at most 16 of them. The amp’s user bank is eight programs, A1 through B4. A file can carry more, and the editor keeps them.

An eight-program bank is 528 bytes.

Parameter indexes below are into the 46-byte block. Parameter N is program byte 16+N.

## Diagrams

Offsets below match `src/lib/adio-bs.ts`. Parameter N is program byte 16+N.

### File layout

![.absprog file layout: 12-byte magic, 20-byte pad, then 62-byte programs](images/abs-file.svg)

### Program byte map

![.absprog program byte map with name, amp, flags, FX1, FX2, and unassigned ranges](images/abs-program.svg)

| Program bytes | Parameter | Section |
| --- | --- | --- |
| 0–15 | — | Name, space-padded |
| 16 | 0 | Amp: NR sens |
| 17 | 1 | Enable flags |
| 18–28 | 2–12 | Amp controls |
| 29–30 | 13–14 | Unassigned |
| 31–37 | 15–21 | FX1 |
| 38 | 22 | Unassigned |
| 39–46 | 23–30 | FX2 |
| 47–61 | 31–45 | Unassigned |

This format has no separate reverb section. Reverb types live in FX2.

### Enable bits

Parameter 1 is program byte 17. FX1 on adds 2 and FX2 on adds 4.

![.absprog parameter 1 bits: FX1 and FX2 enables](images/abs-flags.svg)

### Worked hex example

`scripts/check-adio-bs.ts` writes `blankAdioBsProgram("Blank")`. The file is 94 bytes:

```
0000  41 42 53 50 52 4f 47 31 30 30 30 20 00 00 00 00
0010  00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00
0020  42 6c 61 6e 6b 20 20 20 20 20 20 20 20 20 20 20
0030  00 00 17 32 32 32 32 32 00 01 01 00 00 00 00 04
0040  19 5a 32 00 00 00 00 01 40 01 3b 32 16 00 00 00
0050  00 00 00 00 00 00 00 00 00 00 00 00 00 00
```

| Bytes | Field | Stored | Meaning |
| --- | --- | --- | --- |
| 0–11 | Magic | `ABSPROG1000 ` | Constant header, including the trailing space |
| 12–31 | Pad | 20 zeros | Unassigned pad |
| 32–47 | Name | `Blank` + spaces | 16-byte name |
| 48 | Param 0 | `00` | NR sens off |
| 49 | Param 1 | `00` | FX1 and FX2 off |
| 50 | Param 2 | `17` (23) | Classic Normal |
| 51–55 | Params 3–7 | `32 32 32 32 32` | Gain 5.0, classic EQ 0.0, volume 5.0 |
| 56–60 | Params 8–12 | `00 01 01 00 00` | Presence/tone byte 0, MID FREQ 320, ULTRA HI off |
| 61–62 | Params 13–14 | `00 00` | Unassigned |
| 63 | Param 15 | `04` | FX1 Stereo Chorus |
| 64–69 | Params 16–21 | `19 5a 32 00 00 00` | Speed 25, depth 90, mix 50 |
| 70 | Param 22 | `00` | Unassigned |
| 71 | Param 23 | `01` | FX2 A.Dly |
| 72–73 | Params 24–25 | `40 01` | Time 320 ms |
| 74–78 | Params 26–30 | `3b 32 16 00 00` | Feedback 59, mix 50, high damp 22 |
| 79–93 | Params 31–45 | zeros | Unassigned |

## Scales

A 0–10 knob is stored times ten, so 5.0 is 50 and 10.0 is 100. On Classic Bright, Classic Normal, Slap, Rock 1, Modern, Deep, and Flat, treble, middle, and bass are a −10.0 to +10.0 control: stored 0 shows −10.0, stored 50 shows 0.0, and stored 100 shows 10.0. Rock 2, the synths, and the guitar models show those same bytes as 0.0 to 10.0.

NR sens stores 0 for off and 1 through 4 for the four on positions.

MID FREQ is a selector: 0 is 200, 1 is 320, 2 is 440, 3 is 560, 4 is 680, and 5 is 800.

FX1 speed, and the other FX1 knobs, are single bytes. A clamp test drove each type’s first knob to both ends. Comp sens, T.Wah sens, Fuzz gain, and the chorus, flanger, phaser, and Small Phase speeds reached 0 and 100. Twin Trem and Harmonic Trem speed stopped at 50 and reached 100. Tone Room shows modulation speed in hertz on a curve that depends on the type. Stereo chorus stored 0 showed 0.100 Hz, stored 25 showed 0.30 Hz, stored 49 showed 0.96 Hz, and stored 100 showed 10.0 Hz. Twin trem and harmonic trem stored 25 showed 1.00 Hz, and driving that speed knob to the floor wrote 50. The stored value is the byte, not a millihertz pair. The other FX1 knobs were not driven to both ends in that clamp test.

FX2 time is an unsigned little-endian millisecond count.

| Time | Byte 0 | Byte 1 |
| ---: | ---: | ---: |
| 30 ms | 30 | 0 |
| 100 ms | 100 | 0 |
| 320 ms | 64 | 1 |
| 1200 ms | 176 | 4 |
| 2000 ms | 208 | 7 |
| 2500 ms | 196 | 9 |

Reverb pre-delay is stored as milliseconds from 0 to 70. It is not times ten.

## Amp model (parameter 2)

| Id | Model |
| ---: | --- |
| 22 | Classic Bright |
| 23 | Classic Normal |
| 24 | Slap |
| 25 | Rock 1 |
| 26 | Rock 2 |
| 27 | Modern |
| 28 | Deep |
| 29 | Tight Synth |
| 30 | Dirty Synth |
| 31 | Punchy Synth |
| 32 | Deluxe CL |
| 33 | AC30 |
| 34 | AC30TB |
| 35 | Brit 800 |
| 36 | Double Rec |
| 37 | Erupt III CH3 |
| 38 | Flat |

In the offline saves, selecting a model wrote the amp id and left the other bytes as they were. Tone Room can also load that model’s preset name, knobs, and effects. The editor writes the amp id and leaves the other bytes as they are.

## Amp controls

Classic Bright, Classic Normal, and Modern use gain, treble, middle, MID FREQ, bass, volume, NR sens, and ULTRA HI. Slap and Deep use the same knobs and have no ULTRA HI. Flat uses gain, treble, middle, bass, volume, and NR sens.

Rock 1 uses gain, treble, middle, MID FREQ, bass, presence, blend, volume, and NR sens. Rock 2 uses gain, treble, middle, bass, presence, resonance, volume, and NR sens. Rock 2 treble, middle, and bass are 0.0 to 10.0.

The synths use gain, frequency, decay, depth, polarity, sens, mix, volume, and NR sens. Frequency, decay, and depth reuse the treble, middle, and bass bytes and show 0.0 to 10.0.

Deluxe CL and Brit 800 use bright cap, mid boost, low cut, gain, treble, middle, bass, presence, resonance, volume, and NR sens. AC30 and AC30TB use that row with tone in place of presence. Double Rec and Erupt III CH3 use mid boost and low cut, and they have no bright cap.

ULTRA HI stores 0 for on and 1 for off. Synth polarity stores 1 for down and 0 for up. Bright cap stores 1 for on and 0 for off. Low cut and mid boost store 1 for on and 0 for off.

## Parameters

| Parameter | Control |
| --- | --- |
| 0 | NR sens. 0 off, 1 through 4 |
| 1, +2 | FX1 on |
| 1, +4 | FX2 on |
| 2 | Amp model, 22–38 |
| 3 | Gain |
| 4 | Treble. Frequency on the synths |
| 5 | Middle. Decay on the synths |
| 6 | Bass. Depth on the synths |
| 7 | Volume |
| 8 | Presence on Rock 1, Rock 2, Deluxe CL, Brit 800, Double Rec, and Erupt III CH3. Tone on AC30 and AC30TB |
| 9 | MID FREQ on the classic models, Slap, Rock 1, Modern, and Deep. Resonance on Rock 2 and the guitar models. Sens on the synths |
| 10 | ULTRA HI, synth polarity, or bright cap, depending on the model |
| 11 | Rock 1 blend, synth mix, or guitar low cut |
| 12 | Mid boost on the guitar models |
| 15 | FX1 type |
| 16 | FX1 speed. Comp and T.Wah sens. Fuzz gain |
| 17 | FX1 depth. Comp attack. Fuzz tone |
| 18 | FX1 mix or level. T.Wah and flanger resonance. Small Phase resonance switch. Twin Trem duty |
| 19 | Comp voice, stored 0–2 and shown 1–3. T.Wah fast/slow. Fuzz blend. Flanger and Small Phase manual. Twin Trem spread |
| 20 | T.Wah polarity. 0 up, 1 down |
| 21 | T.Wah level |
| 23 | FX2 type |
| 24–25 | FX2 time, little-endian milliseconds |
| 26 | Delay feedback |
| 27 | FX2 mix |
| 28 | Delay high damp. Reverb pre-delay, 0–70 ms |
| 29 | Delay mod speed. Reverb high damp |
| 30 | Delay mod depth. Reverb low damp |

## FX1 type (parameter 15)

| Id | Type |
| ---: | --- |
| 0 | Comp |
| 1 | T.Wah |
| 2 | Fuzz |
| 3 | CE Chorus |
| 4 | Stereo Chorus |
| 5 | Black Flanger |
| 6 | Stereo Flanger |
| 7 | Org Phaser |
| 9 | Small Phase |
| 12 | Twin Trem |
| 13 | Harmonic Trem |

The picker has no types 8, 10, or 11. Selecting an FX1 type wrote the type byte and left the knob bytes as they were. Small Phase resonance on left parameter 18 at 50. Turning that switch off stored 0.

## FX2 type (parameter 23)

| Id | Type | Default time | Time range |
| ---: | --- | ---: | --- |
| 0 | Tape | 100 ms | 30–1000 ms |
| 1 | A.Dly | 320 ms | 30–1000 ms |
| 2 | Wide Dly | 100 ms | 30–1000 ms |
| 3 | Cross Delay | 100 ms | 30–1000 ms |
| 4 | Room | 1200 ms | 130–1200 ms |
| 5 | Hall | 320 ms | 320–2500 ms |
| 6 | Spring | 460 ms | 460–2000 ms |
| 7 | Plate | 250 ms | 250–2000 ms |

Selecting Tape, Wide Dly, or Cross Delay from A.Dly also wrote 100 ms. Hall, Spring, and Plate open at their minimum time. The editor writes the type and that default time, and it leaves the other FX2 bytes as they are.

Delay types use feedback, mix, high damp, mod speed, and mod depth. Reverb types use mix, pre-delay, high damp, and low damp.

## Unassigned

Parameters 13, 14, 22, and 31–45 did not move in the single-control saves. The factory programs also store zeros in parameters 31–45. Parameter 1 bits other than FX1 and FX2 stayed 0. The 20-byte header pad is unassigned. Those pad bytes are zero in the files examined. The 12-byte magic is a constant, not a control.

New File in Tone Room opened another tab and kept the current programs. The blank program above is the offline USER PROGRAM Tone Room writes with no amp connected.
