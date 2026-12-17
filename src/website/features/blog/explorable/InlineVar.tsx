import { useCallback, useId, useRef, type PointerEvent as ReactPointerEvent } from "react";

export interface InlineVarProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (next: number) => void;
  emphasized?: boolean;
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

function snap(n: number, step: number): number {
  if (step <= 0) return n;
  const snapped = Math.round(n / step) * step;
  return Number(snapped.toFixed(6));
}

export default function InlineVar({
  label,
  value,
  min,
  max,
  step = 0.01,
  unit,
  onChange,
  emphasized = true,
}: InlineVarProps) {
  const inputId = useId();
  const dragRef = useRef<{ startX: number; startV: number } | null>(null);

  const onPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLSpanElement>) => {
      if (e.button !== 0) return;
      dragRef.current = { startX: e.clientX, startV: value };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    [value]
  );

  const onPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLSpanElement>) => {
      const drag = dragRef.current;
      if (!drag) return;
      const span = 120;
      const delta = (e.clientX - drag.startX) / span;
      const range = max - min;
      const next = snap(clamp(drag.startV + delta * range, min, max), step);
      onChange(next);
    },
    [max, min, onChange, step]
  );

  const onPointerUp = useCallback((e: ReactPointerEvent<HTMLSpanElement>) => {
    dragRef.current = null;
    e.currentTarget.releasePointerCapture(e.pointerId);
  }, []);

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 align-baseline font-mono text-[0.92em] transition-colors ${
        emphasized
          ? "border-sky-300 bg-sky-50 text-sky-900 shadow-sm shadow-sky-100"
          : "border-slate-200 bg-slate-50 text-slate-800"
      }`}
      title={`${label}：左右拖动微调`}
    >
      <span className="text-[10px] font-sans text-slate-500">{label}</span>
      <span
        role="slider"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-labelledby={inputId}
        className="cursor-ew-resize select-none font-semibold tabular-nums"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {value.toFixed(step >= 1 ? 0 : 2)}
        {unit ? <span className="ml-0.5 text-[10px] font-normal text-slate-500">{unit}</span> : null}
      </span>
      <input
        id={inputId}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(ev) => onChange(snap(Number(ev.target.value), step))}
        className="h-1 w-14 accent-sky-600"
        aria-label={label}
      />
    </span>
  );
}