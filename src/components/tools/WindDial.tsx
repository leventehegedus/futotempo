import { useRef } from 'react';
import { cn } from '@/lib/utils';

interface Props {
  /** Degrees the wind blows from, relative to the runner's own direction: 0 = headwind, 180 = tailwind. */
  valueDeg: number;
  onChange: (deg: number) => void;
  label: string;
  className?: string;
}

const SIZE = 200;
const CENTER = SIZE / 2;
const RADIUS = 78;

function toXY(deg: number) {
  const rad = (deg * Math.PI) / 180;
  return { x: CENTER + RADIUS * Math.sin(rad), y: CENTER - RADIUS * Math.cos(rad) };
}

function angleFromPointer(clientX: number, clientY: number, rect: DOMRect): number {
  const dx = clientX - (rect.left + rect.width / 2);
  const dy = clientY - (rect.top + rect.height / 2);
  const deg = (Math.atan2(dx, -dy) * 180) / Math.PI;
  return (Math.round(deg) + 360) % 360;
}

/**
 * Compass dial: the runner always faces up (fixed arrow); dragging or using the arrow keys
 * sets the angle the wind blows from, 0–359°, same control as a `<input type="range">` for
 * screen readers and keyboards.
 */
export function WindDial({ valueDeg, onChange, label, className }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);

  const setFromPointer = (clientX: number, clientY: number) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (rect) onChange(angleFromPointer(clientX, clientY, rect));
  };

  const windXY = toXY(valueDeg);

  return (
    <div className={cn('flex flex-col items-center gap-2', className)}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        width={SIZE}
        height={SIZE}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={359}
        aria-valuenow={valueDeg}
        aria-valuetext={`${valueDeg}°`}
        className="max-w-[220px] cursor-pointer touch-none select-none outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
        onPointerDown={(e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          setFromPointer(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (dragging.current) setFromPointer(e.clientX, e.clientY);
        }}
        onPointerUp={() => {
          dragging.current = false;
        }}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 15 : 1;
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') onChange((valueDeg + step) % 360);
          else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown')
            onChange((valueDeg - step + 360) % 360);
          else if (e.key === 'Home') onChange(0);
          else if (e.key === 'End') onChange(180);
          else return;
          e.preventDefault();
        }}
      >
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          className="fill-card stroke-border"
          strokeWidth={1}
        />
        {/* Fixed runner direction, straight up. */}
        <line
          x1={CENTER}
          y1={CENTER}
          x2={CENTER}
          y2={CENTER - RADIUS + 14}
          className="stroke-ink"
          strokeWidth={2}
        />
        <polygon
          points={`${CENTER - 6},${CENTER - RADIUS + 22} ${CENTER + 6},${CENTER - RADIUS + 22} ${CENTER},${CENTER - RADIUS + 8}`}
          className="fill-ink"
        />
        {/* Wind direction handle. */}
        <line
          x1={CENTER}
          y1={CENTER}
          x2={windXY.x}
          y2={windXY.y}
          className="stroke-orange"
          strokeWidth={2}
        />
        <circle cx={windXY.x} cy={windXY.y} r={9} className="fill-orange" />
      </svg>
      <p className="text-sm text-muted">{valueDeg}°</p>
    </div>
  );
}
