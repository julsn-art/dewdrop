import React, { useEffect, useState } from 'react';
import type { HydrationSafetyLevel } from '../utils/trackerLogic';
import lightWaterImg from '../assets/images/water_surface_light_1795896570387.jpg';
import darkWaterImg from '../assets/images/water_surface_dark_1795896570261.jpg';

interface WaterBackdropProps {
  darkMode: boolean;
  hydrationRatio: number;
  safetyLevel: HydrationSafetyLevel;
  rippleKey: number;
}

export const WaterBackdrop: React.FC<WaterBackdropProps> = ({
  darkMode,
  hydrationRatio,
  safetyLevel,
  rippleKey,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [darkMode]);

  // Subtle ambient water horizon rises gently with daily hydration progress (18% -> 40% height)
  const clampedRatio = Math.max(0, Math.min(1, hydrationRatio));
  const horizonHeightPct = 20 + Math.round(clampedRatio * 20);

  const waveColorPrimary =
    safetyLevel === 'danger'
      ? darkMode
        ? 'rgba(248, 113, 113, 0.14)'
        : 'rgba(220, 38, 38, 0.08)'
      : darkMode
        ? 'rgba(56, 189, 248, 0.13)'
        : 'rgba(2, 132, 199, 0.09)';

  const waveColorSecondary =
    safetyLevel === 'danger'
      ? darkMode
        ? 'rgba(239, 68, 68, 0.09)'
        : 'rgba(220, 38, 38, 0.05)'
      : darkMode
        ? 'rgba(148, 197, 255, 0.08)'
        : 'rgba(14, 165, 233, 0.06)';

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
    >
      {/* Pure Monochrome Base Layer (White in Light Mode, Deep Obsidian Black in Dark Mode) */}
      <div
        className={`absolute inset-0 transition-colors duration-300 ${
          darkMode ? 'bg-[#040609]' : 'bg-[#ffffff]'
        }`}
      />

      {/* Photorealistic Water Surface Layer with Gentle Breathing Motion */}
      {!imgFailed && (
        <img
          src={darkMode ? darkWaterImg : lightWaterImg}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`absolute inset-0 w-full h-full object-cover animate-water-drift transition-opacity duration-500 ${
            darkMode ? 'opacity-70 mix-blend-screen' : 'opacity-65'
          }`}
        />
      )}

      {/* Measured Atmospheric Scrim — Keeps Top Pure White / Pure Black While Revealing Liquid Depth Below */}
      <div
        className="absolute inset-0 transition-all duration-500"
        style={{
          background: darkMode
            ? 'radial-gradient(ellipse 85% 65% at 50% 100%, rgba(14, 116, 174, 0.16) 0%, rgba(4, 6, 9, 0.35) 55%, rgba(4, 6, 9, 0.88) 100%)'
            : 'linear-gradient(180deg, rgba(255, 255, 255, 0.86) 0%, rgba(255, 255, 255, 0.42) 48%, rgba(224, 242, 254, 0.28) 100%)',
        }}
      />

      {/* Living Animated Dual Water Waves Along the Lower Horizon */}
      <div
        className="absolute left-0 right-0 bottom-0 transition-all duration-700 ease-out"
        style={{ height: `${horizonHeightPct}%` }}
      >
        {/* Back wave (slower, opposite phase) */}
        <div className="absolute inset-0 overflow-hidden">
          <svg
            viewBox="0 0 1440 220"
            preserveAspectRatio="none"
            className="w-[200%] h-full animate-water-wave-slow"
          >
            <path
              fill={waveColorSecondary}
              d="M0,96 C180,150 360,36 540,90 C720,144 900,40 1080,96 C1260,150 1350,70 1440,96 L1440,220 L0,220 Z"
            />
          </svg>
        </div>

        {/* Front wave (smooth specular crest) */}
        <div className="absolute inset-0 overflow-hidden translate-y-4">
          <svg
            viewBox="0 0 1440 220"
            preserveAspectRatio="none"
            className="w-[200%] h-full animate-water-wave"
          >
            <path
              fill={waveColorPrimary}
              d="M0,118 C200,64 400,164 600,112 C800,60 1000,164 1200,112 C1320,84 1390,98 1440,118 L1440,220 L0,220 Z"
            />
          </svg>
        </div>
      </div>

      {/* Subtle Interactive Water Drop Ripple on Check-In / Drink Log */}
      {rippleKey > 0 && (
        <div
          key={rippleKey}
          className="absolute left-1/2 top-[58%] w-72 h-72 rounded-full animate-water-ripple"
          style={{
            border: darkMode
              ? '1.5px solid rgba(56, 189, 248, 0.35)'
              : '1.5px solid rgba(2, 132, 199, 0.28)',
            boxShadow: darkMode
              ? '0 0 36px rgba(56, 189, 248, 0.14)'
              : '0 0 28px rgba(2, 132, 199, 0.10)',
          }}
        />
      )}
    </div>
  );
};
