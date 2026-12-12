import React, { useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';

export const ROM_MILESTONES = [
  { label: 'Week 1', deg: 60, rom: '0°–60°', note: 'Gentle passive & assisted knee flexion' },
  { label: 'Week 3', deg: 90, rom: '0°–90°', note: 'Seated chair bend & heel-slide target' },
  { label: 'Week 6', deg: 115, rom: '0°–115°', note: 'Functional stair climb & daily clearance' },
  { label: 'Week 12', deg: 120, rom: '0°–120°', note: 'Confident full functional joint mobility' },
];

interface TactileRomControllerProps {
  currentDeg: number;
  isManual: boolean;
  onChangeDeg: (deg: number) => void;
  onResetToScroll: () => void;
}

/**
 * Tactile 0°–120° goniometer protractor arc + keyboard-accessible range control.
 * Pointer capture is isolated cleanly inside the SVG arc so vertical page scrolling never conflicts.
 */
export const TactileRomController: React.FC<TactileRomControllerProps> = ({
  currentDeg,
  isManual,
  onChangeDeg,
  onResetToScroll,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [dragging, setDragging] = useState(false);

  const clampedDeg = Math.max(0, Math.min(120, Math.round(currentDeg)));

  // Protractor geometry centered at (40, 44), sweeping 0° (right) clockwise down to 120°
  const cx = 42;
  const cy = 42;
  const r = 92;

  const degToPoint = (deg: number) => {
    const rad = (deg * Math.PI) / 180;
    return {
      x: cx + Math.cos(rad) * r,
      y: cy + Math.sin(rad) * r,
    };
  };

  const knob = degToPoint(clampedDeg);
  const endPoint = degToPoint(120);
  const startPoint = degToPoint(0);

  const updateAngleFromPointer = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const viewX = ((clientX - rect.left) / Math.max(1, rect.width)) * 170;
    const viewY = ((clientY - rect.top) / Math.max(1, rect.height)) * 170;
    const dx = viewX - cx;
    const dy = viewY - cy;
    let deg = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (deg < -30) deg = 0;
    if (deg > 120) deg = 120;
    onChangeDeg(Math.max(0, Math.min(120, Math.round(deg))));
  };

  const activeMilestone =
    [...ROM_MILESTONES].reverse().find((m) => clampedDeg >= m.deg - 10) ?? ROM_MILESTONES[0];

  const trackPath = `M ${startPoint.x} ${startPoint.y} A ${r} ${r} 0 0 1 ${endPoint.x} ${endPoint.y}`;
  const fillPath =
    clampedDeg <= 1
      ? ''
      : `M ${startPoint.x} ${startPoint.y} A ${r} ${r} 0 0 1 ${knob.x} ${knob.y}`;

  return (
    <div className="glass-panel-dark pointer-events-auto rounded-3xl p-5 text-white">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-teal-300">
            Tactile 3D Goniometer • 0°–120°
          </span>
          <p className="text-xs text-slate-300">Drag the arc handle or tap a milestone</p>
        </div>
        {isManual ? (
          <button
            type="button"
            onClick={onResetToScroll}
            className="inline-flex items-center gap-1 rounded-full border border-teal-400/40 bg-[#0F766E]/30 px-2.5 py-1 font-mono text-[10px] font-semibold text-teal-200 transition hover:bg-[#0F766E]/55"
          >
            <RotateCcw className="h-3 w-3" />
            Sync to Scroll
          </button>
        ) : (
          <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[10px] text-slate-300">
            Scroll-Synced
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row">
        {/* Interactive Curved Protractor Dial (isolated touch-none for zero scroll conflict) */}
        <div className="relative shrink-0">
          <svg
            ref={svgRef}
            viewBox="0 0 170 164"
            className={`h-40 w-40 select-none touch-none ${
              dragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
            aria-label="Interactive knee flexion protractor arc"
            onPointerDown={(e) => {
              e.stopPropagation();
              (e.currentTarget as Element).setPointerCapture(e.pointerId);
              setDragging(true);
              updateAngleFromPointer(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!dragging) return;
              updateAngleFromPointer(e.clientX, e.clientY);
            }}
            onPointerUp={(e) => {
              setDragging(false);
              try {
                (e.currentTarget as Element).releasePointerCapture(e.pointerId);
              } catch {
                // ignore if not captured
              }
            }}
            onPointerCancel={() => setDragging(false)}
          >
            {/* Reference Thigh Axis & Flexing Shin Vector */}
            <line
              x1={cx}
              y1={cy}
              x2={startPoint.x}
              y2={startPoint.y}
              stroke="rgba(148,163,184,0.35)"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
            <line
              x1={cx}
              y1={cy}
              x2={knob.x}
              y2={knob.y}
              stroke="#2DD4BF"
              strokeWidth="2.5"
            />
            <circle cx={cx} cy={cy} r="6" fill="#0F766E" stroke="#5EEAD4" strokeWidth="2" />

            {/* Protractor Arc */}
            <path d={trackPath} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="10" strokeLinecap="round" />
            {fillPath && (
              <path d={fillPath} fill="none" stroke="#14B8A6" strokeWidth="10" strokeLinecap="round" />
            )}

            {/* Tick Marks (60°, 90°, 120°) */}
            {[60, 90, 120].map((deg) => {
              const pt = degToPoint(deg);
              return (
                <circle
                  key={deg}
                  cx={pt.x}
                  cy={pt.y}
                  r="3"
                  fill={clampedDeg >= deg ? '#F0FDFA' : 'rgba(255,255,255,0.45)'}
                />
              );
            })}

            {/* Tactile Drag Knob */}
            <circle
              cx={knob.x}
              cy={knob.y}
              r={dragging ? 12 : 10}
              fill="#F0FDFA"
              stroke="#0F766E"
              strokeWidth="3.5"
            />
          </svg>
          <div className="pointer-events-none absolute bottom-1 right-2 text-right">
            <span className="block font-mono text-2xl font-extrabold tabular-nums text-white">
              {clampedDeg}°
            </span>
            <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-teal-300">
              Flexion ROM
            </span>
          </div>
        </div>

        {/* Accessible Range Slider + Milestone Pills */}
        <div className="w-full flex-1 space-y-3">
          <div>
            <div className="mb-1 flex items-center justify-between font-mono text-[10px] text-slate-300">
              <span>0° Extension</span>
              <span>90° Target</span>
              <span>120° Full</span>
            </div>
            <input
              type="range"
              min={0}
              max={120}
              value={clampedDeg}
              aria-label="Knee flexion angle in degrees"
              onChange={(e) => onChangeDeg(Number(e.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-white/15 accent-[#2DD4BF]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {ROM_MILESTONES.map((m) => {
              const selected = Math.abs(clampedDeg - m.deg) <= 6;
              return (
                <button
                  key={m.label}
                  type="button"
                  onClick={() => onChangeDeg(m.deg)}
                  className={`rounded-xl border px-2.5 py-1.5 font-mono text-[11px] font-bold transition ${
                    selected
                      ? 'border-teal-300 bg-[#0F766E] text-white'
                      : 'border-white/15 bg-white/5 text-slate-200 hover:border-teal-300/50'
                  }`}
                >
                  {m.label} · {m.deg}°
                </button>
              );
            })}
          </div>

          <p className="text-xs leading-relaxed text-slate-300">
            <strong className="text-white">{activeMilestone.label}:</strong> {activeMilestone.note}.
          </p>
        </div>
      </div>
    </div>
  );
};
