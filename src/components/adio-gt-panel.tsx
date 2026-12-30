"use client";

import {
  ADIO_GT_AMPS,
  ADIO_GT_FX1,
  ADIO_GT_FX1_ON,
  ADIO_GT_FX2,
  ADIO_GT_FX2_ON,
  ADIO_GT_PARAM,
  adioGtAmpById,
  adioGtFx1Knobs,
  adioGtFx2IsReverb,
  adioGtSpeedHz,
  adioGtTimeRange,
  adioGtToneLabel,
  describeAdioGtProgram,
  readAdioGtPair,
  setAdioGtEnable,
  setAdioGtFx1Type,
  setAdioGtFx2Type,
  setAdioGtParam,
  setAdioGtTime,
  type AdioGtProgram,
} from "@/lib/adio-gt";
import { Knob } from "@/components/knob";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function AdioGtPanel({
  program,
  onProgram,
}: {
  program: AdioGtProgram;
  onProgram: (next: AdioGtProgram, coalesce?: boolean) => void;
}) {
  const ampId = program.params[ADIO_GT_PARAM.amp] ?? 7;
  const enable = program.params[ADIO_GT_PARAM.enable] ?? 0;
  const fx1On = (enable & ADIO_GT_FX1_ON) !== 0;
  const fx2On = (enable & ADIO_GT_FX2_ON) !== 0;
  const fx1Type = program.params[ADIO_GT_PARAM.fx1Type] ?? 4;
  const fx2Type = program.params[ADIO_GT_PARAM.fx2Type] ?? 1;
  const time = readAdioGtPair(program.params, ADIO_GT_PARAM.fx2Time);
  const timeRange = adioGtTimeRange(fx2Type);
  const reverb = adioGtFx2IsReverb(fx2Type);
  const flat = ampId === 38;

  function setKnob(index: number, value: number) {
    onProgram(setAdioGtParam(program, index, value), true);
  }

  return (
    <div>
      <p className="text-sm">{describeAdioGtProgram(program)}</p>
      <h3 className="mt-5 text-sm font-medium">Amp</h3>
      <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
        <div className="space-y-1.5">
          <Label>Amp model</Label>
          <Select
            value={String(ampId)}
            items={ADIO_GT_AMPS.map((amp) => ({ value: String(amp.id), label: amp.name }))}
            onValueChange={(value) => {
              if (value == null) return;
              onProgram(setAdioGtParam(program, ADIO_GT_PARAM.amp, Number(value)));
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ADIO_GT_AMPS.map((amp) => (
                <SelectItem key={amp.id} value={String(amp.id)}>
                  {amp.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            {adioGtAmpById(ampId).name}. Changing the model here writes the amp id. Tone Room also
            loads that model’s preset knobs and effects. FLAT stores 38.
          </p>
        </div>
        <div className="space-y-1.5">
          <Label>Noise reduction</Label>
          <Select
            value={String(program.params[ADIO_GT_PARAM.nr] ?? 0)}
            items={[
              { value: "0", label: "Off" },
              { value: "1", label: "1" },
              { value: "2", label: "2" },
              { value: "3", label: "3" },
              { value: "4", label: "4" },
            ]}
            onValueChange={(value) => {
              if (value == null) return;
              onProgram(setAdioGtParam(program, ADIO_GT_PARAM.nr, Number(value)));
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">Off</SelectItem>
              <SelectItem value="1">1</SelectItem>
              <SelectItem value="2">2</SelectItem>
              <SelectItem value="3">3</SelectItem>
              <SelectItem value="4">4</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        <Knob label="Gain" value={program.params[ADIO_GT_PARAM.gain]} onChange={(value) => setKnob(ADIO_GT_PARAM.gain, value)} />
        <Knob label="Treble" value={program.params[ADIO_GT_PARAM.treble]} onChange={(value) => setKnob(ADIO_GT_PARAM.treble, value)} />
        <Knob label="Middle" value={program.params[ADIO_GT_PARAM.middle]} onChange={(value) => setKnob(ADIO_GT_PARAM.middle, value)} />
        <Knob label="Bass" value={program.params[ADIO_GT_PARAM.bass]} onChange={(value) => setKnob(ADIO_GT_PARAM.bass, value)} />
        <Knob label="Volume" value={program.params[ADIO_GT_PARAM.volume]} onChange={(value) => setKnob(ADIO_GT_PARAM.volume, value)} />
        {flat ? null : (
          <>
            <Knob
              label={adioGtToneLabel(ampId)}
              value={program.params[ADIO_GT_PARAM.tone]}
              onChange={(value) => setKnob(ADIO_GT_PARAM.tone, value)}
            />
            {ampId === 21 ? null : (
              <Knob
                label="Resonance"
                value={program.params[ADIO_GT_PARAM.resonance]}
                onChange={(value) => setKnob(ADIO_GT_PARAM.resonance, value)}
              />
            )}
          </>
        )}
      </div>

      {flat ? (
        <p className="mt-3 text-xs text-muted-foreground">
          FLAT hides tone and resonance in Tone Room. Selecting FLAT showed those knobs at 0.0 and
          left the stored bytes as they were.
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-4 text-sm">
        <Switch
          label="Bright cap"
          checked={(program.params[ADIO_GT_PARAM.bright] ?? 0) !== 0}
          onChange={(checked) => onProgram(setAdioGtParam(program, ADIO_GT_PARAM.bright, checked ? 1 : 0))}
        />
        <Switch
          label="Low cut"
          checked={(program.params[ADIO_GT_PARAM.lowCut] ?? 0) !== 0}
          onChange={(checked) => onProgram(setAdioGtParam(program, ADIO_GT_PARAM.lowCut, checked ? 1 : 0))}
        />
        <Switch
          label="Mid boost"
          checked={(program.params[ADIO_GT_PARAM.midBoost] ?? 0) !== 0}
          onChange={(checked) => onProgram(setAdioGtParam(program, ADIO_GT_PARAM.midBoost, checked ? 1 : 0))}
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border p-3">
          <h3 className="text-sm font-medium">FX1</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Enable is bit 2 of parameter 1. Speed is one byte. Most types reach 0 and 100. Twin Trem
            and Harmonic Trem stop at 50. Tone Room shows a nonlinear Hz value.
          </p>
          <div className="mt-3">
            <Switch
              label="FX1 on"
              checked={fx1On}
              onChange={(checked) => onProgram(setAdioGtEnable(program, checked, fx2On))}
            />
          </div>
          <div className="mt-3 space-y-1.5">
            <Label>Type</Label>
            <Select
              value={String(fx1Type)}
              items={ADIO_GT_FX1.map((effect) => ({ value: String(effect.id), label: effect.name }))}
              onValueChange={(value) => {
                if (value == null) return;
                onProgram(setAdioGtFx1Type(program, Number(value)));
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ADIO_GT_FX1.map((effect) => (
                  <SelectItem key={effect.id} value={String(effect.id)}>
                    {effect.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {adioGtFx1Knobs(fx1Type).map((knob) => (
              <Knob
                key={knob.label}
                label={knob.label}
                min={knob.min ?? 0}
                max={knob.max ?? 100}
                value={program.params[knob.index]}
                format={
                  knob.index === ADIO_GT_PARAM.fx1Speed || knob.label === "R Speed"
                    ? (next) => `${adioGtSpeedHz(next).toFixed(2)} Hz`
                    : knob.label === "Serial / Parallel"
                      ? (next) => (next ? "Parallel" : "Serial")
                      : undefined
                }
                onChange={(value) => setKnob(knob.index, value)}
              />
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-border p-3">
          <h3 className="text-sm font-medium">FX2</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Enable is bit 4 of parameter 1. Time is little-endian milliseconds. Delay reached 30 ms
            and 1000 ms. Hall reached 320 ms and 2500 ms.
          </p>
          <div className="mt-3">
            <Switch
              label="FX2 on"
              checked={fx2On}
              onChange={(checked) => onProgram(setAdioGtEnable(program, fx1On, checked))}
            />
          </div>
          <div className="mt-3 space-y-1.5">
            <Label>Type</Label>
            <Select
              value={String(fx2Type)}
              items={ADIO_GT_FX2.map((effect) => ({ value: String(effect.id), label: effect.name }))}
              onValueChange={(value) => {
                if (value == null) return;
                onProgram(setAdioGtFx2Type(program, Number(value)));
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ADIO_GT_FX2.map((effect) => (
                  <SelectItem key={effect.id} value={String(effect.id)}>
                    {effect.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Knob
              label="Time"
              min={timeRange.min}
              max={timeRange.max}
              value={time}
              format={(next) => `${next} ms`}
              onChange={(value) => onProgram(setAdioGtTime(program, value), true)}
            />
            <Knob label="Mix" value={program.params[ADIO_GT_PARAM.fx2Mix]} onChange={(value) => setKnob(ADIO_GT_PARAM.fx2Mix, value)} />
            {reverb ? (
              <>
                <Knob
                  label="Pre-delay"
                  min={0}
                  max={70}
                  value={program.params[ADIO_GT_PARAM.fx2Knob3]}
                  format={(next) => `${next} ms`}
                  onChange={(value) => setKnob(ADIO_GT_PARAM.fx2Knob3, value)}
                />
                <Knob label="High damp" value={program.params[ADIO_GT_PARAM.fx2Knob4]} onChange={(value) => setKnob(ADIO_GT_PARAM.fx2Knob4, value)} />
                <Knob label="Low damp" value={program.params[ADIO_GT_PARAM.fx2Knob5]} onChange={(value) => setKnob(ADIO_GT_PARAM.fx2Knob5, value)} />
              </>
            ) : (
              <>
                <Knob
                  label="Feedback"
                  value={program.params[ADIO_GT_PARAM.fx2Feedback]}
                  onChange={(value) => setKnob(ADIO_GT_PARAM.fx2Feedback, value)}
                />
                <Knob
                  label="High damp"
                  value={program.params[ADIO_GT_PARAM.fx2Knob3]}
                  onChange={(value) => setKnob(ADIO_GT_PARAM.fx2Knob3, value)}
                />
                <Knob
                  label="Mod speed"
                  value={program.params[ADIO_GT_PARAM.fx2Knob4]}
                  onChange={(value) => setKnob(ADIO_GT_PARAM.fx2Knob4, value)}
                />
                <Knob
                  label="Mod depth"
                  value={program.params[ADIO_GT_PARAM.fx2Knob5]}
                  onChange={(value) => setKnob(ADIO_GT_PARAM.fx2Knob5, value)}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Switch({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      {label}
    </label>
  );
}
