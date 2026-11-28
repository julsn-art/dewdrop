import React from 'react';

interface DualStreakRingProps {
  habitRatio: number; // 0..1
  hydrationRatio: number; // 0..1
  size?: number;
  strokeWidth?: number;
  centerLabel?: string;
  ariaLabel?: string;
}

export const DualStreakRing: React.FC<DualStreakRingProps> = ({
  habitRatio,
  hydrationRatio,
  size = 52,
  strokeWidth = 4.5,
  centerLabel,
  ariaLabel,
}) => {
  const clampedHabit = Math.min(1, Math.max(0, habitRatio));
  const clampedHydration = Math.min(1, Math.max(0, hydrationRatio));

  const center = size / 2;
  const outerRadius = center - strokeWidth / 2 - 1;
  const innerRadius = outerRadius - strokeWidth - 2.5;

  const outerCircumference = 2 * Math.PI * outerRadius;
  const innerCircumference = 2 * Math.PI * innerRadius;

  const outerOffset = outerCircumference * (1 - clampedHabit);
  const innerOffset = innerCircumference * (1 - clampedHydration);

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      aria-label={ariaLabel}
      role={ariaLabel ? 'img' : undefined}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        {/* Outer Habit Track */}
        <circle
          cx={center}
          cy={center}
          r={outerRadius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-m3-outline-variant/65"
        />
        {/* Outer Habit Progress */}
        <circle
          cx={center}
          cy={center}
          r={outerRadius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={outerCircumference}
          strokeDashoffset={outerOffset}
          className="text-m3-primary transition-[stroke-dashoffset] duration-300 ease-out"
        />

        {/* Inner Hydration Track */}
        <circle
          cx={center}
          cy={center}
          r={innerRadius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-m3-outline-variant/50"
        />
        {/* Inner Hydration Progress */}
        <circle
          cx={center}
          cy={center}
          r={innerRadius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={innerCircumference}
          strokeDashoffset={innerOffset}
          className="text-m3-secondary transition-[stroke-dashoffset] duration-300 ease-out"
        />
      </svg>

      {centerLabel !== undefined && (
        <span className="absolute inset-0 flex items-center justify-center text-[11px] font-semibold tabular-nums text-m3-on-surface">
          {centerLabel}
        </span>
      )}
    </div>
  );
};

interface SingleRingProps {
  ratio: number;
  size?: number;
  strokeWidth?: number;
  tone?: 'primary' | 'secondary' | 'tertiary';
  label?: string;
}

export const SingleRing: React.FC<SingleRingProps> = ({
  ratio,
  size = 44,
  strokeWidth = 4,
  tone = 'primary',
  label,
}) => {
  const clamped = Math.min(1, Math.max(0, ratio));
  const center = size / 2;
  const radius = center - strokeWidth / 2 - 1;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped);

  const toneClass =
    tone === 'secondary'
      ? 'text-m3-secondary'
      : tone === 'tertiary'
        ? 'text-m3-tertiary'
        : 'text-m3-primary';

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-m3-outline-variant/60"
        />
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={`${toneClass} transition-[stroke-dashoffset] duration-300 ease-out`}
        />
      </svg>
      {label !== undefined && (
        <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold tabular-nums text-m3-on-surface">
          {label}
        </span>
      )}
    </div>
  );
};
