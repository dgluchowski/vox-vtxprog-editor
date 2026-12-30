# `.vx50gtvprog` format

Scope: Tone Room banks for the VX50 GTV. The VT20X, VT40X, and VT100X `.vtxprog` map is unchanged and is documented in [format.md](format.md).

Each assignment comes from a Tone Room 1.4.0 save that moved one control. The amp was not connected. Knob names are the Tone Room labels.

## File layout

| Region | Size | Contents |
| --- | ---: | --- |
| Header | 32 bytes | ASCII `VX50GTVPROG ` (12 bytes, including the trailing space), then a 20-byte pad. The editor keeps that pad and writes it back. A bank with no pad stores zeros. |
| Program | 30 bytes | 16-byte name, then 14 parameter bytes |
| Rest of file | 30 × N | Programs back to back. N is `(file length − 32) / 30` |

The name is space-padded. On load, trailing spaces and null bytes are stripped and embedded null bytes are removed. The editor keeps characters in the printable ASCII range and stores at most 16 of them. The amp’s user bank is eight programs, A1 through B4. A file can carry more, and the editor keeps them.

An eight-program bank is 272 bytes.

Parameter indexes below are into the 14-byte block.

## Diagrams

Offsets below match `src/lib/vx50.ts`. Parameter N is program byte 16+N. This format has no packed flag byte: effect type 0 is off.

### File layout

![.vx50gtvprog file layout: 12-byte magic, 20-byte pad, then 30-byte programs](images/vx50-file.svg)

### Program byte map

![.vx50gtvprog program byte map with name, amp, modulation, and delay/reverb ranges](images/vx50-program.svg)

| Program bytes | Parameter | Section |
| --- | --- | --- |
| 0–15 | — | Name, space-padded |
| 16–22 | 0–6 | Amp: NR, volume, model, gain, treble, middle, bass |
| 23–25 | 7–9 | Modulation / FX: type and little-endian speed |
| 26–29 | 10–13 | Delay / reverb: type, mix, and little-endian time |

No program byte is unassigned. The 20-byte header pad is unassigned.

### Worked hex example

`scripts/check-vx50.ts` writes `blankVx50Program("Blank")`. The file is 62 bytes:

```
0000  56 58 35 30 47 54 56 50 52 4f 47 20 00 00 00 00
0010  00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00
0020  42 6c 61 6e 6b 20 20 20 20 20 20 20 20 20 20 20
0030  10 32 03 32 32 32 32 00 00 00 00 00 28 00
```

| Bytes | Field | Stored | Meaning |
| --- | --- | --- | --- |
| 0–11 | Magic | `VX50GTVPROG ` | Constant header |
| 12–31 | Pad | 20 zeros | Unassigned pad |
| 32–47 | Name | `Blank` + spaces | 16-byte name |
| 48 | Param 0 | `10` (16) | NR 1.6 |
| 49 | Param 1 | `32` (50) | Volume 5.0 |
| 50 | Param 2 | `03` | VOX AC30 (id 3) |
| 51–54 | Params 3–6 | `32 32 32 32` | Gain, treble, middle, bass at 5.0 |
| 55 | Param 7 | `00` | Modulation off |
| 56–57 | Params 8–9 | `00 00` | Modulation speed 0 |
| 58 | Param 10 | `00` | Delay/reverb off |
| 59 | Param 11 | `00` | Mix 0.0 |
| 60–61 | Params 12–13 | `28 00` | Time 40 ms |

## Scales

A 0–10 knob is stored times ten, so 5.0 is 50 and 10.0 is 100. Effect types are ids. Type 0 is off.

Modulation speed is an unsigned little-endian millihertz count in two bytes. 0.200 Hz is 200 and 0. 0.300 Hz is 44 and 1. 1.000 Hz is 232 and 3. 1.576 Hz is 40 and 6. 2.188 Hz is 140 and 8. 5.000 Hz is 136 and 19. 7.000 Hz is 88 and 27. 9.000 Hz is 40 and 35. 10.000 Hz is 16 and 39.

A clamp test drove each speed knob to both ends and wrote the slot. Chorus reached 0.300 Hz and 7.000 Hz. Flanger reached 0.100 Hz and 5.000 Hz. Org Phase reached 0.150 Hz and 9.000 Hz. Twin Trem reached 2.500 Hz and 10.000 Hz. The earlier mapping saves turned the effect off when a speed knob was dragged to the floor, so those saves did not record the floors. Turning modulation off stores type 0 and speed 0.

Delay and reverb time is an unsigned little-endian millisecond count. 40 ms is 40 and 0. 328 ms is 72 and 1. 632 ms is 120 and 2. 1110 ms is 86 and 4.

## Amp model (parameter 2)

| Id | Model |
| ---: | --- |
| 0 | Deluxe CL |
| 1 | Boutique CL |
| 2 | Boutique OD |
| 3 | VOX AC30 |
| 4 | VOX AC30TB |
| 5 | Brit 1959 |
| 6 | Brit 800 |
| 7 | Brit VM |
| 8 | SL-OD |
| 9 | Double Rec |
| 10 | LINE |

Selecting a model in Tone Room also loads that model’s preset name, knobs, and effects. The editor writes the amp id and leaves the other bytes as they are.

## Parameters

| Parameter | Control |
| --- | --- |
| 0 | NR. 1.6 stores 16. 3.6 stores 36. |
| 1 | Volume |
| 2 | Amp model, 0–10 |
| 3 | Gain |
| 4 | Treble |
| 5 | Middle |
| 6 | Bass |
| 7 | Modulation type. 0 off, 1 Chorus, 2 Flanger, 3 Org Phase, 4 Twin Trem |
| 8–9 | Modulation speed, little-endian millihertz |
| 10 | Delay/reverb type. 0 off, 1 A.Delay, 2 Tape Echo, 3 Spring, 4 Hall |
| 11 | Delay/reverb mix |
| 12–13 | Delay/reverb time, little-endian milliseconds |

Selecting Chorus from off writes speed 300. Flanger writes 200. Org Phase writes 1000. Twin Trem writes 5000. Turning modulation off writes type 0 and speed 0. Selecting a delay or reverb type from off writes the type byte and leaves mix and time as they are. On the blank program those leftovers are mix 0 and time 40 ms.

Spring mix reached 0 and 100. Spring time reached 40 ms and 1110 ms. A clamp test drove A.Delay, Tape Echo, Spring, and Hall to 40 ms and 1110 ms.

## Blank program

With no amp connected, Tone Room’s empty user slot is VOX AC30, gain, treble, middle, bass, and volume at 5.0, NR at 1.6, and both effects off:

`16, 50, 3, 50, 50, 50, 50, 0, 0, 0, 0, 0, 40, 0`

The name field is spaces.

## Unassigned

Every parameter byte moved in at least one save. No unassigned program byte was found. The 20 header bytes after the magic are an unassigned pad; the files examined store zeros there. The magic itself is the constant above, not a control.
