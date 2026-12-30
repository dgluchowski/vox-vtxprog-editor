# Format notes

These notes describe the VOX Tone Room program banks the editor reads and writes. Each format page has a file-layout diagram, a program byte map, a flag-bit diagram when the format stores enable bits, and a worked hex example from a synthetic program the tests already build.

| Amp family | File | Format note |
| --- | --- | --- |
| VT20X / VT40X / VT100X | `.vtxprog` | [Measured layout](vtx.md) and [parameter map](format.md) |
| VX50 GTV | `.vx50gtvprog` | [vx50gtv.md](vx50gtv.md) |
| VX II | `.vx2prog` | [vx2.md](vx2.md) |
| Cambridge50 | `.cam50prog` | [cambridge50.md](cambridge50.md) |
| Adio GT / Adio Air GT | `.agtprog` | [adio-gt.md](adio-gt.md) |
| Adio BS / Adio Air BS | `.absprog` | [adio-bs.md](adio-bs.md) |

The repository layout is in [structure.md](structure.md). How to run the check is in [tests.md](tests.md). Per-family parameter limits are in [limits.md](limits.md).

## How the formats were mapped

Each assignment comes from a Tone Room save that moved one control. The files were diffed byte by byte so each changed byte could be attributed to that control. Synthetic test programs then locked the mapping by checking the bytes the editor writes.

On 2026-12-28, all six families passed a reverse round-trip check: banks exported from this editor were opened in VOX Tone Room 1.4.0 (under headless Wine), every edited control matched, and every Tone Room re-save was byte-for-byte identical (0 byte diffs).

## Safety limits

The editor only writes values Tone Room itself writes. Each family has a validator for assigned bytes: knob ranges, switch values, documented enum ids, enable-flag bits, and speed or time pairs for the selected effect. The ranges and their sources are in [limits.md](limits.md). Unassigned bytes and the header pad are written back as loaded, or as zeros on a new bank.

Every edit path clamps to those limits. Download checks the whole bank first. A file that opens with out-of-range values stays open, the affected programs are marked, and saving stays blocked until those values are fixed to the nearest valid Tone Room value. A file with the wrong magic or length is refused.

This project is not affiliated with VOX or Korg.
