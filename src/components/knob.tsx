"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type WheelEvent } from "react";
import { Slider } from "@/components/ui/slider";
import { inferKnobUnit, parseKnobInput, type KnobUnit } from "@/lib/knob-value";

export function Knob({
  label,
  value,
  min = 0,
  max = 100,
  defaultValue,
  format,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  defaultValue?: number;
  format?: (value: number) => string;
  unit?: KnobUnit;
  onChange: (value: number) => void;
}) {
  const clamped = Math.min(max, Math.max(min, value));
  const span = Math.max(1, max - min);
  const angle = -135 + ((clamped - min) / span) * 270;
  const shown = format
    ? format(clamped)
    : min === 0 && max === 100
      ? (clamped / 10).toFixed(1)
      : String(clamped);
  const resetTo = defaultValue ?? Math.round((min + max) / 2);
  const drag = useRef<{ y: number; value: number } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(shown);
  const [shake, setShake] = useState(false);

  function clamp(next: number) {
    return Math.min(max, Math.max(min, Math.round(next)));
  }

  function stepSize(fine: boolean) {
    const coarse = Math.max(1, Math.round(span / 100));
    return fine ? coarse : Math.max(coarse, Math.round(span / 10));
  }

  function onWheel(event: WheelEvent<HTMLDivElement>) {
    event.preventDefault();
    const direction = event.deltaY > 0 ? -1 : 1;
    onChange(clamp(clamped + direction * stepSize(true)));
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { y: event.clientY, value: clamped };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    const delta = drag.current.y - event.clientY;
    onChange(clamp(drag.current.value + (delta / 100) * span));
  }

  function endDrag() {
    drag.current = null;
  }

  function startEdit() {
    setDraft(shown);
    setEditing(true);
  }

  function cancelEdit() {
    setEditing(false);
    setDraft(shown);
  }

  function commitEdit() {
    const parsedUnit = unit ?? inferKnobUnit({ min, max, shown });
    const parsed = parseKnobInput(draft, parsedUnit, min, max);
    if (!parsed.ok) {
      setShake(true);
      setDraft(shown);
      setEditing(false);
      return;
    }
    setEditing(false);
    if (parsed.value !== clamped) onChange(parsed.value);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" || event.key === "F2") {
      event.preventDefault();
      startEdit();
      return;
    }
    if (event.key === "ArrowUp" || event.key === "ArrowRight") {
      event.preventDefault();
      onChange(clamp(clamped + stepSize(!event.shiftKey)));
    } else if (event.key === "ArrowDown" || event.key === "ArrowLeft") {
      event.preventDefault();
      onChange(clamp(clamped - stepSize(!event.shiftKey)));
    } else if (event.key === "Home") {
      event.preventDefault();
      onChange(min);
    } else if (event.key === "End") {
      event.preventDefault();
      onChange(max);
    }
  }

  useEffect(() => {
    if (!editing) return;
    const input = inputRef.current;
    if (!input) return;
    input.focus();
    input.select();
  }, [editing]);

  useEffect(() => {
    if (!shake) return;
    const timer = window.setTimeout(() => setShake(false), 280);
    return () => window.clearTimeout(timer);
  }, [shake]);

  const valueClass = `knob-value font-mono text-xs text-card-foreground tabular-nums ${shake ? "knob-shake" : ""}`;

  return (
    <label
      className="flex min-w-0 flex-col items-center gap-1"
      onDoubleClick={(event) => {
        event.preventDefault();
        onChange(clamp(resetTo));
      }}
    >
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        title={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={clamped}
        aria-valuetext={shown}
        className="grid size-16 cursor-ns-resize touch-none place-items-center rounded-full select-none outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onWheel={onWheel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
      >
        <svg viewBox="0 0 64 64" className="size-16" aria-hidden="true">
          <g className="knob-ticks">
            {Array.from({ length: 11 }, (_, index) => {
              const tick = -135 + index * 27;
              return (
                <line
                  key={tick}
                  x1="32"
                  y1="5"
                  x2="32"
                  y2="8.5"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  className="text-[var(--shell-kicker)]"
                  transform={`rotate(${tick} 32 32)`}
                />
              );
            })}
          </g>
          <circle cx="32" cy="32" r="26" className="knob-outer" />
          <circle cx="32" cy="32" r="24.2" className="knob-metal" />
          <circle cx="32" cy="32" r="22" className="knob-inner" />
          <line
            x1="32"
            y1="32"
            x2="32"
            y2="14"
            className="knob-pointer"
            strokeWidth="3"
            strokeLinecap="round"
            transform={`rotate(${angle} 32 32)`}
          />
          <circle cx="32" cy="32" r="3" className="knob-cap" />
        </svg>
      </div>
      {editing ? (
        <input
          ref={inputRef}
          value={draft}
          inputMode="decimal"
          aria-label={`${label} value`}
          title="Click to type a value"
          className={`${valueClass} w-[7ch] appearance-none border-0 bg-transparent p-0 text-center leading-none outline-none`}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commitEdit}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              commitEdit();
            } else if (event.key === "Escape") {
              event.preventDefault();
              cancelEdit();
            }
            event.stopPropagation();
          }}
          onClick={(event) => event.stopPropagation()}
        />
      ) : (
        <button
          type="button"
          title="Click to type a value"
          aria-label={`${label} value ${shown}. Click to type a value`}
          className={`${valueClass} cursor-text appearance-none border-0 bg-transparent p-0 leading-none`}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            startEdit();
          }}
        >
          {shown}
        </button>
      )}
      <span
        title={label}
        className="max-w-full text-center text-[11px] leading-tight font-medium tracking-[0.04em] break-words text-muted-foreground uppercase"
      >
        {label}
      </span>
      <Slider
        className="w-full"
        min={min}
        max={max}
        step={1}
        value={[clamped]}
        aria-label={label}
        aria-valuetext={shown}
        onValueChange={(next) => {
          const resolved = Array.isArray(next) ? next[0] : next;
          if (typeof resolved === "number") onChange(resolved);
        }}
      />
    </label>
  );
}
