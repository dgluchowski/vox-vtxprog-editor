"use client";

import {
  VX2_AMPS,
  VX2_DELAY,
  VX2_MODULATION,
  VX2_PARAM,
  VX2_TIME_MAX,
  VX2_TIME_MIN,
  describeVx2Program,
  readVx2Pair,
  setVx2Delay,
  setVx2Modulation,
  setVx2Param,
  vx2AmpById,
  writeVx2Pair,
  type Vx2Program,
} from "@/lib/vx2";
import { Knob } from "@/components/knob";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function Vx2Panel({
  program,
  onProgram,
}: {
  program: Vx2Program;
  onProgram: (next: Vx2Program, coalesce?: boolean) => void;
}) {
  const modType = program.params[VX2_PARAM.modType] ?? 0;
  const delayType = program.params[VX2_PARAM.delayType] ?? 0;
  const speed = readVx2Pair(program.params, VX2_PARAM.modSpeed);
  const speedMin = modType === 1 ? 300 : modType === 2 ? 100 : modType === 3 ? 150 : modType === 4 ? 2500 : 0;
  const speedMax = modType === 1 ? 7000 : modType === 2 ? 5000 : modType === 3 ? 9000 : modType === 4 ? 10000 : 0;
  const time = readVx2Pair(program.params, VX2_PARAM.time);

  function setKnob(index: number, value: number) {
    onProgram(setVx2Param(program, index, value), true);
  }

  return (
    <div>
      <p className="text-sm">{describeVx2Program(program)}</p>
      <h3 className="mt-5 text-sm font-medium">Amp</h3>
      <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
        <div className="space-y-1.5">
          <Label>Amp model</Label>
          <Select
            value={String(program.params[VX2_PARAM.amp])}
            items={VX2_AMPS.map((amp) => ({ value: String(amp.id), label: amp.name }))}
            onValueChange={(value) => {
              if (value == null) return;
              onProgram(setVx2Param(program, VX2_PARAM.amp, Number(value)));
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {VX2_AMPS.map((amp) => (
                <SelectItem key={amp.id} value={String(amp.id)}>
                  {amp.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            {vx2AmpById(program.params[VX2_PARAM.amp] ?? 0).name}. Changing the model
            here writes the amp id. Tone Room also loads that model’s preset knobs and
            effects.
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <Knob label="Gain" value={program.params[VX2_PARAM.gain]} onChange={(value) => setKnob(VX2_PARAM.gain, value)} />
        <Knob label="Treble" value={program.params[VX2_PARAM.treble]} onChange={(value) => setKnob(VX2_PARAM.treble, value)} />
        <Knob label="Middle" value={program.params[VX2_PARAM.middle]} onChange={(value) => setKnob(VX2_PARAM.middle, value)} />
        <Knob label="Bass" value={program.params[VX2_PARAM.bass]} onChange={(value) => setKnob(VX2_PARAM.bass, value)} />
        <Knob label="NR" value={program.params[VX2_PARAM.nr]} onChange={(value) => setKnob(VX2_PARAM.nr, value)} />
        <Knob label="Volume" value={program.params[VX2_PARAM.volume]} onChange={(value) => setKnob(VX2_PARAM.volume, value)} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border p-3">
          <h3 className="text-sm font-medium">Modulation</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Chorus, flanger, org phase, and twin trem. Speed is little-endian millihertz.
          </p>
          <div className="mt-3 space-y-1.5">
            <Label>Type</Label>
            <Select
              value={String(modType)}
              items={VX2_MODULATION.map((effect) => ({ value: String(effect.id), label: effect.name }))}
              onValueChange={(value) => {
                if (value == null) return;
                onProgram(setVx2Modulation(program, Number(value)));
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {VX2_MODULATION.map((effect) => (
                  <SelectItem key={effect.id} value={String(effect.id)}>
                    {effect.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="mt-3">
            <Knob
              label="Speed"
              min={speedMin}
              max={speedMax}
              value={speed}
              format={(next) => `${(next / 1000).toFixed(3)} Hz`}
              onChange={(value) =>
                onProgram({ ...program, params: writeVx2Pair(program.params, VX2_PARAM.modSpeed, value) }, true)
              }
            />
          </div>
        </div>

        <div className="rounded-xl border border-border p-3">
          <h3 className="text-sm font-medium">Delay / reverb</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Mix is the 0–10 knob. Time is little-endian milliseconds. Spring reached 40 ms
            and 1110 ms.
          </p>
          <div className="mt-3 space-y-1.5">
            <Label>Type</Label>
            <Select
              value={String(delayType)}
              items={VX2_DELAY.map((effect) => ({ value: String(effect.id), label: effect.name }))}
              onValueChange={(value) => {
                if (value == null) return;
                onProgram(setVx2Delay(program, Number(value)));
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {VX2_DELAY.map((effect) => (
                  <SelectItem key={effect.id} value={String(effect.id)}>
                    {effect.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Knob label="Mix" value={program.params[VX2_PARAM.mix]} onChange={(value) => setKnob(VX2_PARAM.mix, value)} />
            <Knob
              label="Time"
              min={VX2_TIME_MIN}
              max={VX2_TIME_MAX}
              value={time}
              format={(next) => `${next} ms`}
              onChange={(value) =>
                onProgram({ ...program, params: writeVx2Pair(program.params, VX2_PARAM.time, value) }, true)
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}
