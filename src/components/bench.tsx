"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  AMPS,
  AMP_CLASS,
  AMP_PARAM,
  BIAS,
  PEDAL1,
  PEDAL1_ENABLE,
  PEDAL2,
  PEDAL2_ENABLE,
  REVERB,
  REVERB_ENABLE,
  ampById,
  effectById,
  knobValue,
  pedalLabel,
  switchEffectType,
  toneOrPresence,
  withKnob,
  type EffectKnob,
} from "@/lib/amps";
import { SUGGESTIONS, describeProgram, shapeTone } from "@/lib/tone";
import { fixBank, formatIssue, validateBank, validateProgram, fixProgram } from "@/lib/limits";
import {
  downloadName,
  parseVtx,
  sanitizeProgramName,
  setParam,
  slotLabel,
  blankProgram,
  cloneProgram,
  writeVtx,
  type Bank,
  type Program,
} from "@/lib/vtx";
import {
  bankFamily,
  blankVx50Program,
  parseVx50,
  sanitizeVx50Name,
  vx50DownloadName,
  vx50SlotLabel,
  writeVx50,
} from "@/lib/vx50";
import {
  blankVx2Program,
  parseVx2,
  sanitizeVx2Name,
  vx2DownloadName,
  vx2SlotLabel,
  writeVx2,
} from "@/lib/vx2";
import {
  blankCambridge50Program,
  cambridge50DownloadName,
  cambridge50SlotLabel,
  isCambridge50Bank,
  parseCambridge50,
  sanitizeCambridge50Name,
  writeCambridge50,
} from "@/lib/cambridge50";
import {
  adioGtDownloadName,
  adioGtSlotLabel,
  blankAdioGtProgram,
  isAdioGtBank,
  parseAdioGt,
  sanitizeAdioGtName,
  writeAdioGt,
} from "@/lib/adio-gt";
import {
  adioBsDownloadName,
  adioBsSlotLabel,
  blankAdioBsProgram,
  isAdioBsBank,
  parseAdioBs,
  sanitizeAdioBsName,
  writeAdioBs,
} from "@/lib/adio-bs";
import { Vx50Panel } from "@/components/vx50-panel";
import { Vx2Panel } from "@/components/vx2-panel";
import { Cambridge50Panel } from "@/components/cambridge50-panel";
import { AdioGtPanel } from "@/components/adio-gt-panel";
import { AdioBsPanel } from "@/components/adio-bs-panel";
import { cn } from "@/lib/utils";
import { Choice } from "@/components/choice";
import { Knob } from "@/components/knob";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

function emptyBank(): Bank {
  return { programs: Array.from({ length: 8 }, () => blankProgram()) };
}

function emptyVx50Bank(): Bank {
  return { programs: Array.from({ length: 8 }, () => blankVx50Program()) };
}

function emptyVx2Bank(): Bank {
  return { programs: Array.from({ length: 8 }, () => blankVx2Program()) };
}

function emptyCambridge50Bank(): Bank {
  return { programs: Array.from({ length: 8 }, () => blankCambridge50Program()) };
}

function emptyAdioGtBank(): Bank {
  return { programs: Array.from({ length: 8 }, () => blankAdioGtProgram()) };
}

function emptyAdioBsBank(): Bank {
  return { programs: Array.from({ length: 8 }, () => blankAdioBsProgram()) };
}

type Family = "vtx" | "vx50" | "vx2" | "cambridge50" | "adio-gt" | "adio-bs";

const NEW_BANKS: { id: Family; label: string }[] = [
  { id: "vtx", label: "VT20/VT40" },
  { id: "vx50", label: "VX50 GTV" },
  { id: "vx2", label: "VX II" },
  { id: "cambridge50", label: "Cambridge50" },
  { id: "adio-gt", label: "Adio GT" },
  { id: "adio-bs", label: "Adio BS" },
];

function compactFamily(family: Family): boolean {
  return family !== "vtx";
}

function familySlotLabel(family: Family, index: number): string {
  if (family === "adio-bs") return adioBsSlotLabel(index);
  if (family === "adio-gt") return adioGtSlotLabel(index);
  if (family === "cambridge50") return cambridge50SlotLabel(index);
  if (family === "vx2") return vx2SlotLabel(index);
  if (family === "vx50") return vx50SlotLabel(index);
  return slotLabel(index);
}

function familyParamCount(family: Family): number {
  return family === "vtx" || family === "adio-gt" || family === "adio-bs" ? 46 : 14;
}

function fingerprint(value: Bank): string {
  return JSON.stringify({ headerPad: value.headerPad ?? null, programs: value.programs });
}

function cloneBank(value: Bank): Bank {
  return {
    programs: value.programs.map(cloneProgram),
    ...(value.headerPad ? { headerPad: [...value.headerPad] } : {}),
  };
}

function inSameGesture(lastEditAt: { current: number }, pastLength: number, coalesce: boolean): boolean {
  const now = Date.now();
  const same = coalesce && now - lastEditAt.current < 400 && pastLength > 0;
  lastEditAt.current = now;
  return same;
}

export function Bench() {
  const [bank, setBank] = useState<Bank>(emptyBank);
  const [family, setFamily] = useState<Family>("vtx");
  const [active, setActive] = useState(0);
  const [fileName, setFileName] = useState("new-bank.vtxprog");
  const [prompt, setPrompt] = useState(SUGGESTIONS[0].prompt);
  const [notes, setNotes] = useState<string[]>([
    "Eight empty slots. Write a tone into the channel you want to keep.",
  ]);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [hasClipboard, setHasClipboard] = useState(false);
  const [swapTarget, setSwapTarget] = useState(1);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const bankRef = useRef(bank);
  const familyRef = useRef<Family>(family);
  const pastRef = useRef<Bank[]>([]);
  const futureRef = useRef<Bank[]>([]);
  const savedRef = useRef(fingerprint(bank));
  const lastEditAt = useRef(0);
  const clipboardRef = useRef<Program | null>(null);
  const clipboardFamilyRef = useRef<Family | null>(null);

  const activeIndex = Math.min(active, bank.programs.length - 1);
  const program = bank.programs[activeIndex];
  const swapIndex =
    swapTarget === activeIndex || swapTarget >= bank.programs.length
      ? bank.programs.findIndex((_, index) => index !== activeIndex)
      : swapTarget;

  const sources = useMemo(
    () =>
      bank.programs.map((item, slot) => ({
        bankTitle: fileName.replace(/\.(vtxprog|vx50gtvprog|vx2prog|cam50prog|agtprog|absprog)$/i, ""),
        slot,
        program: item,
      })),
    [bank, fileName],
  );

  function refreshHistory() {
    setCanUndo(pastRef.current.length > 0);
    setCanRedo(futureRef.current.length > 0);
    setDirty(fingerprint(bankRef.current) !== savedRef.current);
  }

  function applyBank(next: Bank, coalesce = false) {
    if (!inSameGesture(lastEditAt, pastRef.current.length, coalesce)) {
      pastRef.current.push(cloneBank(bankRef.current));
      if (pastRef.current.length > 80) pastRef.current.shift();
      futureRef.current = [];
    }
    bankRef.current = next;
    setBank(next);
    refreshHistory();
  }

  function update(mutator: (program: Program) => Program, coalesce = false) {
    const current = bankRef.current;
    const index = Math.min(active, current.programs.length - 1);
    applyBank(
      {
        ...current,
        programs: current.programs.map((item, itemIndex) =>
          itemIndex === index ? fixProgram(familyRef.current, mutator(item)) : item,
        ),
      },
      coalesce,
    );
  }

  function undo() {
    const previous = pastRef.current.pop();
    if (!previous) return;
    futureRef.current.push(cloneBank(bankRef.current));
    lastEditAt.current = 0;
    bankRef.current = previous;
    setBank(previous);
    refreshHistory();
  }

  function redo() {
    const next = futureRef.current.pop();
    if (!next) return;
    pastRef.current.push(cloneBank(bankRef.current));
    lastEditAt.current = 0;
    bankRef.current = next;
    setBank(next);
    refreshHistory();
  }

  useEffect(() => {
    const onLeave = (event: BeforeUnloadEvent) => {
      if (fingerprint(bankRef.current) === savedRef.current) return;
      event.preventDefault();
      event.returnValue = "";
    };
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
      ) {
        return;
      }
      if (!(event.metaKey || event.ctrlKey)) return;
      const key = event.key.toLowerCase();
      if (key === "z" && !event.shiftKey) {
        event.preventDefault();
        undo();
      } else if ((key === "z" && event.shiftKey) || key === "y") {
        event.preventDefault();
        redo();
      }
    };
    const preventFileNavigation = (event: DragEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", onLeave);
    window.addEventListener("keydown", onKey);
    window.addEventListener("dragover", preventFileNavigation);
    window.addEventListener("drop", preventFileNavigation);
    return () => {
      window.removeEventListener("beforeunload", onLeave);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("dragover", preventFileNavigation);
      window.removeEventListener("drop", preventFileNavigation);
    };
  });

  function confirmDiscard() {
    if (fingerprint(bankRef.current) === savedRef.current) return true;
    return window.confirm("Discard unsaved changes to this bank?");
  }

  function replaceBank(next: Bank, name: string, note: string, nextFamily: Family = "vtx") {
    pastRef.current = [];
    futureRef.current = [];
    lastEditAt.current = 0;
    bankRef.current = next;
    familyRef.current = nextFamily;
    savedRef.current = fingerprint(next);
    setBank(next);
    setFamily(nextFamily);
    setActive(0);
    setFileName(name);
    setNotes([note]);
    setError(null);
    setStatus(null);
    setCanUndo(false);
    setCanRedo(false);
    setDirty(false);
  }

  function setKnob(index: number, value: number, coalesce = false) {
    update((item) => setParam(item, index, value), coalesce);
  }

  function applyEffectKnob(knob: EffectKnob, value: number) {
    update((item) => ({ ...item, params: withKnob(item.params, knob, value) }), true);
  }

  function writePrompt(nextPrompt = prompt) {
    try {
      const shaped = shapeTone(nextPrompt, sources);
      update(() => shaped.program);
      setNotes(shaped.notes);
      setError(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not shape that tone.");
    }
  }

  function newBank() {
    if (!confirmDiscard()) return;
    replaceBank(emptyBank(), "new-bank.vtxprog", "Eight empty slots. Write a tone into the channel you want to keep.");
  }

  function newVx50Bank() {
    if (!confirmDiscard()) return;
    replaceBank(
      emptyVx50Bank(),
      "new-bank.vx50gtvprog",
      "Eight empty VX50 GTV slots. Edit the channel you want to keep.",
      "vx50",
    );
  }

  function newVx2Bank() {
    if (!confirmDiscard()) return;
    replaceBank(
      emptyVx2Bank(),
      "new-bank.vx2prog",
      "Eight empty VX II slots. Edit the channel you want to keep.",
      "vx2",
    );
  }

  function newCambridge50Bank() {
    if (!confirmDiscard()) return;
    replaceBank(
      emptyCambridge50Bank(),
      "new-bank.cam50prog",
      "Eight empty Cambridge50 slots. Edit the channel you want to keep.",
      "cambridge50",
    );
  }

  function newAdioGtBank() {
    if (!confirmDiscard()) return;
    replaceBank(
      emptyAdioGtBank(),
      "new-bank.agtprog",
      "Eight empty Adio GT slots. Edit the channel you want to keep.",
      "adio-gt",
    );
  }

  function newAdioBsBank() {
    if (!confirmDiscard()) return;
    replaceBank(
      emptyAdioBsBank(),
      "new-bank.absprog",
      "Eight empty Adio BS slots. Edit the channel you want to keep.",
      "adio-bs",
    );
  }

  function newFamilyBank(next: Family) {
    if (next === "vx50") newVx50Bank();
    else if (next === "vx2") newVx2Bank();
    else if (next === "cambridge50") newCambridge50Bank();
    else if (next === "adio-gt") newAdioGtBank();
    else if (next === "adio-bs") newAdioBsBank();
    else newBank();
  }

  function onDroppedFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    if (files.length > 1) {
      setStatus(null);
      setError("Drop one Tone Room bank at a time.");
      return;
    }
    const file = files[0];
    if (!isSupportedBankName(file.name)) {
      setStatus(null);
      setError(
        "That file is not a Tone Room bank this editor can open. Drop a .vtxprog, .vx50gtvprog, .vx2prog, .cam50prog, .agtprog, or .absprog file.",
      );
      return;
    }
    void onFile(file);
  }

  async function onFile(file: File) {
    if (!confirmDiscard()) return;
    try {
      const data = new Uint8Array(await file.arrayBuffer());
      if (isAdioBsBank(data)) {
        const parsed = parseAdioBs(data);
        const count = parsed.programs.length;
        const noun = count === 1 ? "program" : "programs";
        replaceBank(parsed, file.name, `Opened ${file.name}. ${count} ${noun}.`, "adio-bs");
        return;
      }
      if (isAdioGtBank(data)) {
        const parsed = parseAdioGt(data);
        const count = parsed.programs.length;
        const noun = count === 1 ? "program" : "programs";
        replaceBank(parsed, file.name, `Opened ${file.name}. ${count} ${noun}.`, "adio-gt");
        return;
      }
      if (isCambridge50Bank(data)) {
        const parsed = parseCambridge50(data);
        const count = parsed.programs.length;
        const noun = count === 1 ? "program" : "programs";
        replaceBank(parsed, file.name, `Opened ${file.name}. ${count} ${noun}.`, "cambridge50");
        return;
      }
      const detected = bankFamily(data);
      if (detected === "vx2") {
        const parsed = parseVx2(data);
        const count = parsed.programs.length;
        const noun = count === 1 ? "program" : "programs";
        replaceBank(parsed, file.name, `Opened ${file.name}. ${count} ${noun}.`, "vx2");
        return;
      }
      if (detected === "vx50") {
        const parsed = parseVx50(data);
        const count = parsed.programs.length;
        const noun = count === 1 ? "program" : "programs";
        replaceBank(parsed, file.name, `Opened ${file.name}. ${count} ${noun}.`, "vx50");
        return;
      }
      const parsed = parseVtx(data);
      const count = parsed.programs.length;
      const noun = count === 1 ? "program" : "programs";
      replaceBank(parsed, file.name, `Opened ${file.name}. ${count} ${noun}.`);
    } catch (caught) {
      setStatus(null);
      setError(friendlyOpenError(caught));
    }
  }

  function fixLimits() {
    applyBank(fixBank(familyRef.current, bankRef.current));
    setError(null);
    setStatus("Out-of-range values were set to the nearest valid Tone Room values.");
  }

  function download() {
    const current = bankRef.current;
    const issues = validateBank(familyRef.current, current);
    if (issues.length > 0) {
      setStatus(null);
      setError(formatIssue(issues[0]!));
      return;
    }
    try {
      const bytes =
        familyRef.current === "adio-bs"
          ? writeAdioBs(current)
          : familyRef.current === "adio-gt"
            ? writeAdioGt(current)
            : familyRef.current === "cambridge50"
              ? writeCambridge50(current)
              : familyRef.current === "vx2"
                ? writeVx2(current)
                : familyRef.current === "vx50"
                  ? writeVx50(current)
                  : writeVtx(current);
      const buffer = new ArrayBuffer(bytes.byteLength);
      new Uint8Array(buffer).set(bytes);
      const blob = new Blob([buffer], { type: "application/octet-stream" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download =
        familyRef.current === "adio-bs"
          ? adioBsDownloadName(fileName)
          : familyRef.current === "adio-gt"
            ? adioGtDownloadName(fileName)
            : familyRef.current === "cambridge50"
              ? cambridge50DownloadName(fileName)
              : familyRef.current === "vx2"
                ? vx2DownloadName(fileName)
                : familyRef.current === "vx50"
                  ? vx50DownloadName(fileName)
                  : downloadName(fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      savedRef.current = fingerprint(current);
      setDirty(false);
      setError(null);
      setStatus(`Saved ${
        familyRef.current === "adio-bs"
          ? adioBsDownloadName(fileName)
          : familyRef.current === "adio-gt"
            ? adioGtDownloadName(fileName)
            : familyRef.current === "cambridge50"
              ? cambridge50DownloadName(fileName)
              : familyRef.current === "vx2"
                ? vx2DownloadName(fileName)
                : familyRef.current === "vx50"
                  ? vx50DownloadName(fileName)
                  : downloadName(fileName)
      }. Load that file in Tone Room.`);
    } catch (caught) {
      setStatus(null);
      setError(caught instanceof Error ? caught.message : "Could not write the file.");
    }
  }

  function copySlot() {
    const item = bankRef.current.programs[activeIndex];
    if (!item) return;
    clipboardRef.current = cloneProgram(item);
    clipboardFamilyRef.current = familyRef.current;
    setHasClipboard(true);
  }

  function pasteSlot() {
    const copied = clipboardRef.current;
    if (!copied) return;
    const expected = familyParamCount(familyRef.current);
    if (copied.params.length !== expected || clipboardFamilyRef.current !== familyRef.current) {
      setError("That copied program belongs to the other amp family.");
      return;
    }
    update(() => fixProgram(familyRef.current, cloneProgram(copied)));
  }

  function resetSlot() {
    update(() =>
      familyRef.current === "adio-bs"
        ? blankAdioBsProgram()
        : familyRef.current === "adio-gt"
          ? blankAdioGtProgram()
          : familyRef.current === "cambridge50"
            ? blankCambridge50Program()
            : familyRef.current === "vx2"
              ? blankVx2Program()
              : familyRef.current === "vx50"
                ? blankVx50Program()
                : blankProgram(),
    );
  }

  function swapSlots() {
    const current = bankRef.current;
    if (swapIndex < 0 || swapIndex === activeIndex || swapIndex >= current.programs.length) return;
    const programs = current.programs.map(cloneProgram);
    const held = programs[activeIndex];
    programs[activeIndex] = programs[swapIndex];
    programs[swapIndex] = held;
    applyBank({ ...current, programs });
  }

  return (
    <div
      data-drop-root=""
      className="grille relative min-h-full"
      onDragEnter={(event) => {
        event.preventDefault();
        setDragOver(true);
      }}
      onDragOver={(event) => {
        event.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={(event) => {
        if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
        setDragOver(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setDragOver(false);
        onDroppedFiles(event.dataTransfer.files);
      }}
    >
      {dragOver ? (
        <div className="pointer-events-none fixed inset-0 z-40 grid place-items-center bg-[oklch(0.18_0.02_55_/_0.72)] p-6">
          <p className="rounded-2xl border border-[oklch(0.78_0.12_70)] bg-[oklch(0.24_0.02_55)] px-6 py-5 text-center font-heading text-2xl text-[oklch(0.95_0.02_90)] shadow-lg">
            Drop a Tone Room bank to open it
          </p>
        </div>
      ) : null}
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] tracking-[0.22em] text-[oklch(0.78_0.04_80)] uppercase">
              {family === "adio-bs"
                ? "VOX Tone Room · Adio BS / Adio Air BS"
                : family === "adio-gt"
                  ? "VOX Tone Room · Adio GT / Adio Air GT"
                  : family === "cambridge50"
                    ? "VOX Tone Room · Cambridge50"
                    : family === "vx2"
                      ? "VOX Tone Room · VX II"
                      : family === "vx50"
                        ? "VOX Tone Room · VX50 GTV"
                        : "VOX Tone Room · VT20X / VT40X / VT100X"}
            </p>
            <h1 className="font-heading text-4xl text-[oklch(0.95_0.02_90)] sm:text-5xl">
              Vtx Bench
            </h1>
            <p className="mt-1 max-w-xl text-sm text-[oklch(0.82_0.02_85)]">
              Edit Tone Room banks in the browser and save a file Tone Room can open.
            </p>
            <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm">
              <a
                className="text-[oklch(0.86_0.06_75)] underline-offset-4 hover:underline"
                href="https://github.com/dgluchowski/vox-vtxprog-editor"
              >
                GitHub
              </a>
              <a
                className="text-[oklch(0.86_0.06_75)] underline-offset-4 hover:underline"
                href="https://github.com/dgluchowski/vox-vtxprog-editor/blob/main/docs/README.md"
              >
                Format docs
              </a>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={undo} disabled={!canUndo}>
              Undo
            </Button>
            <Button variant="secondary" size="sm" onClick={redo} disabled={!canRedo}>
              Redo
            </Button>
            <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
              Open file
            </Button>
            <Button size="sm" onClick={download}>
              Download bank
            </Button>
            <HelpDialog family={family} />
            <input
              ref={fileRef}
              type="file"
              accept=".vtxprog,.vx50gtvprog,.vx2prog,.cam50prog,.agtprog,.absprog,application/octet-stream,*/*"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void onFile(file);
                event.target.value = "";
              }}
            />
          </div>
        </header>

        <section className="rounded-2xl border border-white/10 bg-black/20 p-4 text-sm text-[oklch(0.9_0.02_90)]">
          <h2 className="font-heading text-xl text-[oklch(0.95_0.02_90)]">Open a Tone Room bank</h2>
          <p className="mt-2 max-w-3xl leading-relaxed text-[oklch(0.82_0.02_85)]">
            A Tone Room bank is the file VOX Tone Room saves for an amp’s user programs. Open a bank
            you exported, drop one onto this page, or start a new empty bank for VT20X/VT40X/VT100X,
            VX50 GTV, VX II, Cambridge50, Adio GT / Adio Air GT, or Adio BS / Adio Air BS.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" onClick={() => fileRef.current?.click()}>
              Open file
            </Button>
            <Button variant="secondary" size="sm" onClick={() => newFamilyBank(family)}>
              Start with empty slots
            </Button>
          </div>
        </section>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <p className="shrink-0 text-[11px] tracking-[0.16em] text-[oklch(0.78_0.04_80)] uppercase">
            Amp family
          </p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Start a new bank for an amp family">
            {NEW_BANKS.map((item) => (
              <Button
                key={item.id}
                variant={family === item.id ? "default" : "secondary"}
                size="sm"
                aria-label={`New ${item.label} bank`}
                aria-pressed={family === item.id}
                onClick={() => newFamilyBank(item.id)}
              >
                {item.label}
              </Button>
            ))}
          </div>
        </div>

        {error ? (
          <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/15 px-3 py-2 text-sm text-[oklch(0.95_0.02_90)]">
            {error}
          </p>
        ) : null}

        {validateBank(family, bank).length > 0 ? (
          <div className="rounded-lg border border-[oklch(0.72_0.12_75)] bg-black/25 px-3 py-2 text-sm text-[oklch(0.95_0.02_90)]">
            <p>{formatIssue(validateBank(family, bank)[0]!)}</p>
            <Button className="mt-2" size="sm" onClick={fixLimits}>
              Fix to nearest valid value
            </Button>
          </div>
        ) : null}

        {status ? (
          <p role="status" className="rounded-lg border border-[oklch(0.72_0.12_75)] bg-black/25 px-3 py-2 text-sm text-[oklch(0.95_0.02_90)]">
            {status}
          </p>
        ) : null}

        {bank.programs.length !== 8 ? (
          <p className="rounded-lg border border-[oklch(0.72_0.12_75)] bg-black/25 px-3 py-2 text-sm text-[oklch(0.95_0.02_90)]">
            This bank has {bank.programs.length} {bank.programs.length === 1 ? "program" : "programs"}. The
            amp’s user bank is 8 programs, {compactFamily(family) ? "A1 through B4" : "A-1 through B-4"}.
          </p>
        ) : null}

          <div className={compactFamily(family) ? "grid gap-6" : "grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]"}>
            {family === "vtx" ? (
            <aside className="order-2 flex flex-col gap-4 rounded-2xl bg-card p-4 text-card-foreground shadow-lg lg:order-1">
              <div className="space-y-2">
                <Label htmlFor="prompt">Tone</Label>
                <Textarea
                  id="prompt"
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  rows={5}
                  placeholder="Scooped high gain, tight, spring reverb"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion.label}
                    type="button"
                    className="rounded-full border border-border bg-secondary px-2.5 py-1 text-xs text-secondary-foreground hover:bg-primary hover:text-primary-foreground"
                    onClick={() => {
                      setPrompt(suggestion.prompt);
                      writePrompt(suggestion.prompt);
                    }}
                  >
                    {suggestion.label}
                  </button>
                ))}
              </div>
              <Button onClick={() => writePrompt()}>Write into this channel</Button>
              <p className="text-xs leading-relaxed text-muted-foreground">
                The rest of the bank stays as it is. Tone Room replaces whatever is on the amp
                when you load the file, so keep a backup of your current programs.
              </p>
              {notes.length > 0 ? (
                <ul className="space-y-1 border-t border-border pt-3 text-sm">
                  {notes.map((note, index) => (
                    <li key={`${index}-${note}`}>{note}</li>
                  ))}
                </ul>
              ) : null}
            </aside>
            ) : null}

            <section className="order-1 flex min-w-0 flex-col gap-4 lg:order-2">
              <div
                className={
                  bank.programs.length === 8
                    ? "grid grid-cols-2 gap-2 lg:grid-cols-4"
                    : "flex gap-2 overflow-x-auto p-1"
                }
              >
                {bank.programs.map((item, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setActive(index)}
                    aria-pressed={index === activeIndex}
                    className={`${
                      bank.programs.length === 8 ? "min-w-0" : "min-w-36 shrink-0"
                    } rounded-xl border px-3 py-2 text-left focus-visible:ring-2 focus-visible:ring-[oklch(0.78_0.12_70)] ${
                      index === activeIndex
                        ? "border-[oklch(0.62_0.14_35)] bg-card text-card-foreground"
                        : "border-white/10 bg-black/20 text-[oklch(0.9_0.02_90)]"
                    }`}
                  >
                    <span className="block text-[10px] tracking-[0.14em] uppercase opacity-70">
                      {familySlotLabel(family, index)}
                    </span>
                    <span className="block text-sm break-words">{item.name || "Empty"}</span>
                    {validateProgram(family, item, index).length > 0 ? (
                      <span className="mt-1 inline-block rounded-full bg-[oklch(0.72_0.12_75)] px-1.5 py-0.5 text-[10px] text-[oklch(0.2_0.02_55)]">
                        Out of range
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>

              <div className="rounded-2xl bg-card p-4 text-card-foreground shadow-lg sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <Label htmlFor="program-name">Program name</Label>
                    <Input
                      id="program-name"
                      value={program.name}
                      placeholder="Empty"
                      maxLength={16}
                      onChange={(event) =>
                        update(
                          (item) => ({
                            ...item,
                            name:
                              family === "adio-bs"
                                ? sanitizeAdioBsName(event.target.value)
                                : family === "adio-gt"
                                  ? sanitizeAdioGtName(event.target.value)
                                  : family === "cambridge50"
                                    ? sanitizeCambridge50Name(event.target.value)
                                    : family === "vx2"
                                      ? sanitizeVx2Name(event.target.value)
                                      : family === "vx50"
                                        ? sanitizeVx50Name(event.target.value)
                                        : sanitizeProgramName(event.target.value),
                          }),
                          true,
                        )
                      }
                    />
                    <p className="text-xs text-muted-foreground">
                      {program.name.length}/16 characters · {familySlotLabel(family, activeIndex)} · {fileName}
                      {dirty ? " · Unsaved changes" : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="secondary" size="sm" onClick={copySlot}>
                      Copy
                    </Button>
                    <Button variant="secondary" size="sm" onClick={pasteSlot} disabled={!hasClipboard}>
                      Paste
                    </Button>
                    <Button variant="secondary" size="sm" onClick={resetSlot}>
                      Reset
                    </Button>
                    <label className="flex items-center gap-2 text-xs text-muted-foreground">
                      Swap with
                      <select
                        className="h-7 rounded-md border border-border bg-background px-2 text-foreground"
                        value={swapIndex >= 0 ? String(swapIndex) : ""}
                        onChange={(event) => setSwapTarget(Number(event.target.value))}
                        disabled={swapIndex < 0}
                        aria-label="Slot to swap with"
                      >
                        {bank.programs.map((_, index) =>
                          index === activeIndex ? null : (
                            <option key={index} value={index}>
                              {familySlotLabel(family, index)}
                            </option>
                          ),
                        )}
                      </select>
                    </label>
                    <Button variant="secondary" size="sm" onClick={swapSlots} disabled={swapIndex < 0}>
                      Swap
                    </Button>
                  </div>
                </div>
                {family === "adio-bs" ? (
                  <div className="mt-4">
                    <AdioBsPanel
                      program={program}
                      onProgram={(next, coalesce) => update(() => next, coalesce)}
                    />
                  </div>
                ) : family === "adio-gt" ? (
                  <div className="mt-4">
                    <AdioGtPanel
                      program={program}
                      onProgram={(next, coalesce) => update(() => next, coalesce)}
                    />
                  </div>
                ) : family === "cambridge50" ? (
                  <div className="mt-4">
                    <Cambridge50Panel
                      program={program}
                      onProgram={(next, coalesce) => update(() => next, coalesce)}
                    />
                  </div>
                ) : family === "vx2" ? (
                  <div className="mt-4">
                    <Vx2Panel
                      program={program}
                      onProgram={(next, coalesce) => update(() => next, coalesce)}
                    />
                  </div>
                ) : family === "vx50" ? (
                  <div className="mt-4">
                    <Vx50Panel
                      program={program}
                      onProgram={(next, coalesce) => update(() => next, coalesce)}
                    />
                  </div>
                ) : (
                <>
                <p className="mt-3 text-sm">{describeProgram(program)}</p>

                <h3 className="mt-5 text-sm font-medium">Amp</h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(12.5rem,auto)_minmax(10rem,auto)]">
                  <Field label="Amp model">
                    <Select
                      value={String(program.params[2])}
                      items={AMPS.map((amp) => ({ value: String(amp.id), label: amp.name }))}
                      onValueChange={(value) => {
                        if (value == null) return;
                        const next = Number(value);
                        update((item) => {
                          const previous = item.params[2];
                          let program = setParam(item, 2, next);
                          if (next === 6 || next === 7) program = setParam(program, 14, 0);
                          else if (previous === 6 || previous === 7) program = setParam(program, 14, 1);
                          return program;
                        });
                      }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {AMPS.map((amp) => (
                          <SelectItem key={amp.id} value={String(amp.id)}>
                            {amp.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      {ampById(program.params[2]).basedOn}
                      {ampById(program.params[2]).onPanel
                        ? ""
                        : " Tone Room model. A user program carries it. The user bank is eight slots, A-1 through B-4."}
                    </p>
                  </Field>
                  <Field label="Bias">
                    <Choice
                      value={program.params[13]}
                      options={BIAS.map((item) => ({ id: item.id, name: item.name }))}
                      onChange={(value) => setKnob(13, value)}
                    />
                  </Field>
                  <Field label="Power amp">
                    <Choice
                      value={program.params[14]}
                      options={AMP_CLASS.map((item) => ({ id: item.id, name: item.name }))}
                      onChange={(value) => setKnob(14, value)}
                    />
                  </Field>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
                  <Knob label="NR sens" value={program.params[AMP_PARAM.nr]} onChange={(value) => setKnob(AMP_PARAM.nr, value, true)} />
                  <Knob label="Gain" value={program.params[AMP_PARAM.gain]} onChange={(value) => setKnob(AMP_PARAM.gain, value, true)} />
                  <Knob label="Treble" value={program.params[AMP_PARAM.treble]} onChange={(value) => setKnob(AMP_PARAM.treble, value, true)} />
                  <Knob label="Middle" value={program.params[AMP_PARAM.middle]} onChange={(value) => setKnob(AMP_PARAM.middle, value, true)} />
                  <Knob label="Bass" value={program.params[AMP_PARAM.bass]} onChange={(value) => setKnob(AMP_PARAM.bass, value, true)} />
                  <Knob label="Volume" value={program.params[AMP_PARAM.volume]} onChange={(value) => setKnob(AMP_PARAM.volume, value, true)} />
                  <Knob
                    label={toneOrPresence(program.params[2])}
                    value={program.params[AMP_PARAM.presence]}
                    onChange={(value) => setKnob(AMP_PARAM.presence, value, true)}
                  />
                  <Knob label="Resonance" value={program.params[AMP_PARAM.resonance]} onChange={(value) => setKnob(AMP_PARAM.resonance, value, true)} />
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  Volume is the knob that reads 5.0. Tone on AC30 and AC30TB, and Presence
                  on the other models, is the knob that reads 2.0. Resonance is the knob
                  that reads 7.5. Presence boosts the high end; on some models that same
                  control cuts highs. Resonance boosts the low end and keeps it tight.
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <Field label="Bright cap">
                    <Choice
                      value={program.params[10] === 0 ? 0 : 1}
                      options={[
                        { id: 0, name: "Off" },
                        { id: 1, name: "On" },
                      ]}
                      onChange={(value) => setKnob(10, value)}
                    />
                  </Field>
                  <Field label="Mid boost">
                    <Choice
                      value={program.params[12] === 0 ? 0 : 1}
                      options={[
                        { id: 0, name: "Off" },
                        { id: 1, name: "On" },
                      ]}
                      onChange={(value) => setKnob(12, value)}
                    />
                  </Field>
                  <Field label="Low cut">
                    <Choice
                      value={program.params[11] === 0 ? 0 : 1}
                      options={[
                        { id: 0, name: "Off" },
                        { id: 1, name: "On" },
                      ]}
                      onChange={(value) => setKnob(11, value)}
                    />
                  </Field>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  Bright cap, mid boost, and low cut are Tone Room controls. The program
                  stores each one as off or on. Low cut is stored before mid boost.
                </p>

                <div className="mt-6 grid gap-4 lg:grid-cols-3">
                  <EffectBlock
                    title="Pedal 1"
                    type={program.params[15]}
                    onType={(value) =>
                      update((item) => ({
                        ...item,
                        params: switchEffectType(item.params, "pedal1", value),
                      }))
                    }
                    kind="pedal1"
                    params={program.params}
                    onKnob={setKnob}
                    onEffectKnob={applyEffectKnob}
                  />
                  <EffectBlock
                    title="Pedal 2"
                    type={program.params[23]}
                    onType={(value) =>
                      update((item) => ({
                        ...item,
                        params: switchEffectType(item.params, "pedal2", value),
                      }))
                    }
                    kind="pedal2"
                    params={program.params}
                    onKnob={setKnob}
                    onEffectKnob={applyEffectKnob}
                  />
                  <div className="rounded-xl border border-border p-3">
                    <h3 className="text-sm font-medium">Reverb</h3>
                    <p className={cn("mt-1 text-xs text-muted-foreground", (program.params[1] & REVERB_ENABLE) === 0 && "opacity-50")}>
                      Mix and time are on the amp. Pre delay, low damp, and high damp are
                      Tone Room controls. Pre delay tops out at 70.
                    </p>
                    <div className="mt-3 grid items-end gap-3">
                      <Field label="Type" className={cn("min-w-0", (program.params[1] & REVERB_ENABLE) === 0 && "opacity-50")}>
                        <Choice
                          value={program.params[39]}
                          options={REVERB.map((item) => ({ id: item.id, name: item.name }))}
                          onChange={(value) => setKnob(39, value)}
                        />
                      </Field>
                      <Field label="Enable">
                        <Choice
                          value={(program.params[1] & REVERB_ENABLE) === 0 ? 0 : 1}
                          options={[
                            { id: 0, name: "Off" },
                            { id: 1, name: "On" },
                          ]}
                          onChange={(value) =>
                            setKnob(1, (program.params[1] & ~REVERB_ENABLE) | (value === 0 ? 0 : REVERB_ENABLE))
                          }
                        />
                      </Field>
                    </div>
                    <div className={cn("mt-3 grid grid-cols-2 gap-3", (program.params[1] & REVERB_ENABLE) === 0 && "opacity-50")}>
                      <Knob label="Mix" value={program.params[40]} onChange={(value) => setKnob(40, value, true)} />
                      <Knob label="Time" value={program.params[41]} onChange={(value) => setKnob(41, value, true)} />
                      <Knob label="Pre delay" value={program.params[42]} max={70} onChange={(value) => setKnob(42, value, true)} />
                      <Knob label="Low damp" value={program.params[43]} onChange={(value) => setKnob(43, value, true)} />
                      <Knob label="High damp" value={program.params[44]} onChange={(value) => setKnob(44, value, true)} />
                    </div>
                  </div>
                </div>
                </>
                )}

              </div>
            </section>
          </div>

        <footer className="text-xs leading-relaxed text-[oklch(0.78_0.02_80)]">
          Vtx Bench is not affiliated with VOX or Korg. Bank files stay in this browser. Open your
          own Tone Room bank, or start from the eight empty slots.
        </footer>
      </div>
    </div>
  );
}

const BANK_EXTENSIONS = [".vtxprog", ".vx50gtvprog", ".vx2prog", ".cam50prog", ".agtprog", ".absprog"];

function isSupportedBankName(name: string): boolean {
  const lower = name.toLowerCase();
  return BANK_EXTENSIONS.some((extension) => lower.endsWith(extension));
}

function friendlyOpenError(caught: unknown): string {
  const detail = caught instanceof Error ? caught.message : "Could not open that file.";
  return `That file is not a Tone Room bank this editor can open. Export a .vtxprog, .vx50gtvprog, .vx2prog, .cam50prog, .agtprog, or .absprog file from Tone Room and try again. ${detail}`;
}

function Field({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function EffectBlock({
  title,
  type,
  kind,
  onType,
  params,
  onKnob,
  onEffectKnob,
}: {
  title: string;
  type: number;
  kind: "pedal1" | "pedal2";
  onType: (value: number) => void;
  params: number[];
  onKnob: (index: number, value: number) => void;
  onEffectKnob: (knob: EffectKnob, value: number) => void;
}) {
  const list = kind === "pedal1" ? PEDAL1 : PEDAL2;
  const effect = effectById(kind, type);
  const enabled = (params[1] & (kind === "pedal1" ? PEDAL1_ENABLE : PEDAL2_ENABLE)) !== 0;
  return (
    <div className="rounded-xl border border-border p-3">
      <h3 className="text-sm font-medium">{title}</h3>
      <p className={cn("mt-1 text-xs text-muted-foreground", !enabled && "opacity-50")}>
        {effect.onPanel
          ? "On the amp’s effect selector."
          : "Tone Room type. The amp’s selector does not list it. A user program still plays it."}
      </p>
      <div className="mt-3 grid items-end gap-3">
        <Field label="Type" className={cn("min-w-0", !enabled && "opacity-50")}>
          <Choice
            value={type}
            options={list.map((item) => ({ id: item.id, name: pedalLabel(kind, item.id) }))}
            onChange={onType}
          />
        </Field>
        <Field label="Power">
          <Choice
            value={(params[1] & (kind === "pedal1" ? PEDAL1_ENABLE : PEDAL2_ENABLE)) === 0 ? 0 : 1}
            options={[
              { id: 0, name: "Off" },
              { id: 1, name: "On" },
            ]}
            onChange={(value) => {
              const bit = kind === "pedal1" ? PEDAL1_ENABLE : PEDAL2_ENABLE;
              onKnob(1, (params[1] & ~bit) | (value === 0 ? 0 : bit));
            }}
          />
        </Field>
      </div>
      <div className={cn("mt-3 grid grid-cols-2 gap-3", !enabled && "opacity-50")}>
        {effect.knobs.map((knob) =>
          knob.choices ? (
            <Field key={`${knob.label}-${knob.index}`} label={knob.label}>
              <Choice
                value={params[knob.index]}
                options={knob.choices}
                onChange={(value) => onKnob(knob.index, value)}
              />
            </Field>
          ) : (
            <Knob
              key={`${knob.label}-${knob.index}`}
              label={knob.label}
              min={knob.min ?? 0}
              max={knob.max ?? 100}
              value={knobValue(params, knob)}
              format={
                knob.pair === "millihertz"
                  ? (next) => `${(next / 1000).toFixed(3)} Hz`
                  : knob.pair === "milliseconds"
                    ? (next) => `${next} ms`
                    : undefined
              }
              onChange={(value) => onEffectKnob(knob, value)}
            />
          ),
        )}
      </div>
    </div>
  );
}

function HelpDialog({ family }: { family: Family }) {
  if (family === "adio-bs") {
    return (
      <Dialog>
        <DialogTrigger
          render={<Button variant="secondary" size="sm" />}
        >
          How the file works
        </DialogTrigger>
        <DialogContent className="top-40 max-h-[calc(100vh-11rem)] translate-y-0 overflow-y-auto max-sm:top-60 max-sm:max-h-[calc(100vh-16rem)] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>What an .absprog file is</DialogTitle>
            <DialogDescription>
              A Tone Room bank for the Adio BS and the Adio Air BS.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm text-muted-foreground">
            <p>
              The file starts with the text ABSPROG1000, then a run of 62-byte programs.
              Sixteen bytes are the name. The next 46 are noise reduction, the amp model,
              the bass or guitar controls, FX1, and FX2. Eight programs fill the amp: A1
              through B4. A file can carry extra slots. Adio BS and Adio Air BS use this
              same file.
            </p>
            <p>
              Loading the file in Tone Room replaces programs on the amp. Save your current
              bank from Tone Room before you send one of these over.
            </p>
            <p>
              A 0–10 knob stores that position times ten. Classic treble, middle, and bass
              show −10.0 through +10.0. Amp models run from Classic Bright through Flat.
              Changing the model here writes the amp id. Tone Room can also load that
              model’s preset knobs and effects.
            </p>
            <p>
              FX1 speed is one byte. FX2 time is little-endian milliseconds. Delay time
              reached 30 ms and 1000 ms. Hall time reached 320 ms and 2500 ms.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }
  if (family === "adio-gt") {
    return (
      <Dialog>
        <DialogTrigger
          render={<Button variant="secondary" size="sm" />}
        >
          How the file works
        </DialogTrigger>
        <DialogContent className="top-40 max-h-[calc(100vh-11rem)] translate-y-0 overflow-y-auto max-sm:top-60 max-sm:max-h-[calc(100vh-16rem)] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>What a .agtprog file is</DialogTitle>
            <DialogDescription>
              A Tone Room bank for the Adio GT and Adio Air GT.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm text-muted-foreground">
            <p>
              The file starts with the text AGTPROG1000, then a run of 62-byte programs.
              Sixteen bytes are the name. The next 46 are noise reduction, the effect
              enables, the amp model, the amp knobs, FX1, and FX2. Eight programs fill
              the amp: A1 through B4. A file can carry extra slots. Adio GT and Adio Air
              GT use this same file.
            </p>
            <p>
              Loading the file in Tone Room replaces programs on the amp. Save your current
              bank from Tone Room before you send one of these over.
            </p>
            <p>
              A 0–10 knob stores that position times ten. Amp models run from Deluxe CL
              Vibrato through Texas Lead and Acoustic Simulator. FLAT stores 38. Changing
              the model here writes the amp id. Tone Room also loads that model’s preset
              name, knobs, and effects.
            </p>
            <p>
              FX1 types start at 3: CE Chorus through Harmonic Trem. Speed is one byte,
              0–100, and Tone Room shows a nonlinear Hz value. FX2 is Tape, Analog Delay,
              Wide Delay, Cross Delay, Room, Hall, Spring, or Plate. Time is little-endian
              milliseconds. Delay reached 30 ms and 1000 ms. Hall reached 320 ms and 2500 ms.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }
  if (family === "cambridge50") {
    return (
      <Dialog>
        <DialogTrigger
          render={<Button variant="secondary" size="sm" />}
        >
          How the file works
        </DialogTrigger>
        <DialogContent className="top-40 max-h-[calc(100vh-11rem)] translate-y-0 overflow-y-auto max-sm:top-60 max-sm:max-h-[calc(100vh-16rem)] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>What a .cam50prog file is</DialogTitle>
            <DialogDescription>
              A Tone Room bank for the Cambridge50.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm text-muted-foreground">
            <p>
              The file starts with the text CAMBRG50PROG, then a run of 30-byte programs.
              Sixteen bytes are the name. The next 14 are noise reduction, volume, the amp
              model, gain, treble, middle, bass, modulation, and delay or reverb. Eight
              programs fill the amp: A1 through B4. A file can carry extra slots.
            </p>
            <p>
              Loading the file in Tone Room replaces programs on the amp. Save your current
              bank from Tone Room before you send one of these over.
            </p>
            <p>
              A 0–10 knob stores that position times ten. Amp models are Deluxe CL,
              Boutique CL, Boutique OD, VOX AC30, VOX AC30TB, Brit 1959, Brit 800, Brit VM,
              SL-OD, Double Rec, and LINE. Changing the model here writes the amp id. Tone
              Room also loads that model’s preset name, knobs, and effects.
            </p>
            <p>
              Modulation is Chorus, Flanger, Org Phase, or Twin Trem. Speed is stored as
              little-endian millihertz. Selecting a type writes that type’s default speed.
              Turning modulation off writes speed 0.300 Hz. Delay and reverb are A.Delay,
              Tape Echo, Spring, or Hall. Mix is the 0–10 knob. Time is little-endian
              milliseconds, from 40 ms to 1110 ms.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }
  if (family === "vx2") {
    return (
      <Dialog>
        <DialogTrigger
          render={<Button variant="secondary" size="sm" />}
        >
          How the file works
        </DialogTrigger>
        <DialogContent className="top-40 max-h-[calc(100vh-11rem)] translate-y-0 overflow-y-auto max-sm:top-60 max-sm:max-h-[calc(100vh-16rem)] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>What a .vx2prog file is</DialogTitle>
            <DialogDescription>
              A Tone Room bank for the VX II.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm text-muted-foreground">
            <p>
              The file starts with the text VX2PROG1000, then a run of 30-byte programs.
              Sixteen bytes are the name. The next 14 are noise reduction, volume, the amp
              model, gain, treble, middle, bass, modulation, and delay or reverb. Eight
              programs fill the amp: A1 through B4. A file can carry extra slots.
            </p>
            <p>
              Loading the file in Tone Room replaces programs on the amp. Save your current
              bank from Tone Room before you send one of these over.
            </p>
            <p>
              A 0–10 knob stores that position times ten. Amp models are Deluxe CL,
              Tweed 4x10, Boutique CL, Boutique OD, VOX AC30, VOX AC30TB, Brit 1959, Brit 800,
              Brit VM, SL-OD, and Double Rec. Changing the model here writes the amp id. Tone
              Room also loads that model’s preset name, knobs, and effects.
            </p>
            <p>
              Modulation is Chorus, Flanger, Org Phase, or Twin Trem. Speed is stored as
              little-endian millihertz. Delay and reverb are A.Delay, Tape Echo, Spring, or
              Hall. Mix is the 0–10 knob. Time is little-endian milliseconds. Spring time
              reached 40 ms and 1110 ms.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }
  if (family === "vx50") {
    return (
      <Dialog>
        <DialogTrigger
          render={<Button variant="secondary" size="sm" />}
        >
          How the file works
        </DialogTrigger>
        <DialogContent className="top-40 max-h-[calc(100vh-11rem)] translate-y-0 overflow-y-auto max-sm:top-60 max-sm:max-h-[calc(100vh-16rem)] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>What a .vx50gtvprog file is</DialogTitle>
            <DialogDescription>
              A Tone Room bank for the VX50 GTV.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm text-muted-foreground">
            <p>
              The file starts with the text VX50GTVPROG, then a run of 30-byte programs.
              Sixteen bytes are the name. The next 14 are noise reduction, volume, the amp
              model, gain, treble, middle, bass, modulation, and delay or reverb. Eight
              programs fill the amp: A1 through B4. A file can carry extra slots.
            </p>
            <p>
              Loading the file in Tone Room replaces programs on the amp. Save your current
              bank from Tone Room before you send one of these over.
            </p>
            <p>
              A 0–10 knob stores that position times ten. Amp models are Deluxe CL,
              Boutique CL, Boutique OD, VOX AC30, VOX AC30TB, Brit 1959, Brit 800, Brit VM,
              SL-OD, Double Rec, and LINE. Changing the model here writes the amp id. Tone
              Room also loads that model’s preset name, knobs, and effects.
            </p>
            <p>
              Modulation is Chorus, Flanger, Org Phase, or Twin Trem. Speed is stored as
              little-endian millihertz. Delay and reverb are A.Delay, Tape Echo, Spring, or
              Hall. Mix is the 0–10 knob. Time is little-endian milliseconds. Spring time
              reached 40 ms and 1110 ms.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }
  return (
    <Dialog>
      <DialogTrigger
        render={<Button variant="secondary" size="sm" />}
      >
        How the file works
      </DialogTrigger>
      <DialogContent className="top-40 max-h-[calc(100vh-11rem)] translate-y-0 overflow-y-auto max-sm:top-60 max-sm:max-h-[calc(100vh-16rem)] sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>What a .vtxprog file is</DialogTitle>
          <DialogDescription>
            A Tone Room bank for the VT20X, VT40X, and VT100X.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 text-sm text-muted-foreground">
          <p>
            The file starts with the text VTXPROG1000, then a run of 62-byte programs.
            Sixteen bytes are the name. The next 46 are the amp, valves, pedals, reverb,
            and noise reduction. Eight programs fill the amp: bank A and bank B, four
            channels each. A few files carry extra slots.
          </p>
          <p>
            Loading the file in Tone Room replaces programs on the amp. Save your current
            bank from Tone Room before you send one of these over.
          </p>
          <p>
            Volume is the 5.0 knob. On AC30 and AC30TB the next knob is Tone; on the
            other models it is Presence. Resonance is the 7.5 knob. Presence boosts the
            high end, and on some models that control cuts highs instead. Resonance
            boosts the low end and keeps it tight. Chorus speed, and pedal 2 speed and
            delay time, are stored as a little-endian pair. Gain, treble, middle, bass,
            volume, bias, and class are on the panel too.
          </p>
          <p>
            Tone Room edits more than the panel shows. Bright cap, low cut, and mid
            boost are off or on. Noise reduction is its own knob. Reverb enable is
            separate from mix, and pre delay, low damp, and high damp are stored too.
            The extra pedal types are in the program, and the amp plays them when that
            user program is loaded. The panel’s effect selector still only offers four
            types per pedal, and its amp knob has eleven positions. The other amp models
            can be saved into a user program. The user bank is eight slots, A-1 through B-4.
          </p>
          <p>
            Pedal names follow the Tone Room 1.4 list: Comp, Chorus, Tube OD, Gold Drive,
            Treble Boost, RC Turbo, Orange Dist, Fat Dist, Brit Lead, Fuzz, then Flanger,
            two orange phasers and a black one, Tremolo, Tape Echo, and Analog Delay.
            Tube OD is the panel’s green overdrive. Orange Dist is the panel’s distortion.
            Tape Echo is the panel’s delay.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
