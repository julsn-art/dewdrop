import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { VolumeUnit } from '../types/tracker';
import type { TranslationDictionary } from '../i18n/translations';
import { formatVolume, ML_PER_FL_OZ } from '../utils/trackerLogic';

interface HydrationGoalModalProps {
  open: boolean;
  goalMl: number;
  unit: VolumeUnit;
  locale: string;
  t: TranslationDictionary;
  onClose: () => void;
  onSaveGoal: (goalMl: number, unit: VolumeUnit) => void;
  onLogCustomDrink: (amountMl: number, label: string) => void;
}

const GOAL_PRESETS_ML = [1800, 2200, 2500, 3000, 3500];

export const HydrationGoalModal: React.FC<HydrationGoalModalProps> = ({
  open,
  goalMl,
  unit,
  locale,
  t,
  onClose,
  onSaveGoal,
  onLogCustomDrink,
}) => {
  const [draftGoalMl, setDraftGoalMl] = useState(goalMl);
  const [draftUnit, setDraftUnit] = useState<VolumeUnit>(unit);
  const [customAmount, setCustomAmount] = useState('350');
  const [customLabel, setCustomLabel] = useState('Electrolyte Water');
  const [customError, setCustomError] = useState('');

  useEffect(() => {
    if (!open) return;
    setDraftGoalMl(goalMl);
    setDraftUnit(unit);
    setCustomAmount(unit === 'ml' ? '350' : '12');
    setCustomLabel(t.vesselWaterGlass);
    setCustomError('');
  }, [open, goalMl, unit, t.vesselWaterGlass]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleUnitChange = (nextUnit: VolumeUnit) => {
    if (nextUnit === draftUnit) return;
    const numeric = Number(customAmount);
    if (Number.isFinite(numeric) && numeric > 0) {
      const converted =
        nextUnit === 'oz'
          ? Math.max(1, Math.round(numeric / ML_PER_FL_OZ))
          : Math.max(25, Math.round((numeric * ML_PER_FL_OZ) / 25) * 25);
      setCustomAmount(String(converted));
    } else {
      setCustomAmount(nextUnit === 'ml' ? '350' : '12');
    }
    setCustomError('');
    setDraftUnit(nextUnit);
  };

  const handleSaveSettings = () => {
    const safeGoal = Math.min(6000, Math.max(800, Math.round(draftGoalMl)));
    onSaveGoal(safeGoal, draftUnit);
    onClose();
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(customAmount);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setCustomError(t.errPositiveVolume);
      return;
    }
    const ml = draftUnit === 'oz' ? Math.round(numeric * ML_PER_FL_OZ) : Math.round(numeric);
    if (ml < 25 || ml > 2500) {
      setCustomError(draftUnit === 'oz' ? t.errVolumeRangeOz : t.errVolumeRangeMl);
      return;
    }
    onLogCustomDrink(ml, customLabel.trim() || t.customDrink);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hydration-goal-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-white/95 dark:bg-[#0b0f17]/95 backdrop-blur-2xl border border-m3-outline-variant p-5 sm:p-6 max-h-[90vh] overflow-y-auto shadow-2xl space-y-6">
        <div>
          <div
            className="w-10 h-1.5 rounded-full bg-m3-outline-variant mx-auto mb-4 sm:hidden"
            aria-hidden="true"
          />
          <div className="flex items-center justify-between gap-3">
            <h2
              id="hydration-goal-modal-title"
              className="font-display text-lg font-bold text-m3-on-surface"
            >
              {t.hydrationGoalAndCustom}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.close}
              className="m3-interactive w-11 h-11 rounded-full flex items-center justify-center text-m3-on-surface-variant hover:bg-m3-surface-container"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Section 1: Quick Custom Drink */}
        <form
          onSubmit={handleCustomSubmit}
          noValidate
          className="space-y-3 pb-5 border-b border-m3-outline-variant/60"
        >
          <h3 className="text-xs font-semibold text-m3-on-surface-variant">
            {t.logCustomDrink}
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="custom-drink-amount"
                className="block text-xs text-m3-on-surface-variant mb-1"
              >
                {t.volumeLabel} ({draftUnit})
              </label>
              <input
                id="custom-drink-amount"
                type="number"
                min={1}
                step="any"
                value={customAmount}
                onChange={(e) => {
                  setCustomAmount(e.target.value);
                  setCustomError('');
                }}
                className="w-full min-h-[44px] rounded-2xl bg-m3-surface-low border border-m3-outline-variant px-3.5 text-sm font-medium tabular-nums text-m3-on-surface focus:outline-none focus:border-m3-secondary"
              />
            </div>
            <div>
              <label
                htmlFor="custom-drink-label"
                className="block text-xs text-m3-on-surface-variant mb-1"
              >
                {t.beverageNameLabel}
              </label>
              <input
                id="custom-drink-label"
                type="text"
                value={customLabel}
                onChange={(e) => setCustomLabel(e.target.value)}
                placeholder={t.beverageNamePlaceholder}
                className="w-full min-h-[44px] rounded-2xl bg-m3-surface-low border border-m3-outline-variant px-3.5 text-sm text-m3-on-surface focus:outline-none focus:border-m3-secondary"
              />
            </div>
          </div>
          {customError && (
            <p role="alert" className="text-xs font-medium text-m3-error">
              {customError}
            </p>
          )}
          <button
            type="submit"
            className="m3-interactive w-full min-h-[44px] rounded-full bg-m3-secondary text-m3-on-secondary text-sm font-semibold hover:brightness-110"
          >
            {t.addCustomDrink}
          </button>
        </form>

        {/* Section 2: Daily Target & Unit */}
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-xs font-semibold text-m3-on-surface-variant">
              {t.dailyHydrationGoal}
            </h3>
            <div
              role="group"
              aria-label={t.unitLabelText}
              className="inline-flex p-1 rounded-full bg-m3-surface-container"
            >
              {(['ml', 'oz'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  aria-pressed={draftUnit === u}
                  onClick={() => handleUnitChange(u)}
                  className={`m3-interactive min-h-[34px] px-3.5 rounded-full text-xs font-semibold ${
                    draftUnit === u
                      ? 'bg-m3-secondary text-m3-on-secondary'
                      : 'text-m3-on-surface-variant'
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-baseline justify-between">
            <span className="font-display text-2xl font-extrabold tabular-nums text-m3-on-surface">
              {formatVolume(draftGoalMl, draftUnit, locale)}
            </span>
            <span className="text-xs text-m3-on-surface-variant">{t.perDay}</span>
          </div>

          <label htmlFor="goal-slider" className="sr-only">
            {t.dailyHydrationGoal}
          </label>
          <input
            id="goal-slider"
            type="range"
            min={1200}
            max={4500}
            step={100}
            value={draftGoalMl}
            onChange={(e) => setDraftGoalMl(Number(e.target.value))}
            className="w-full accent-m3-secondary"
          />

          <div className="flex flex-wrap gap-2">
            {GOAL_PRESETS_ML.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setDraftGoalMl(preset)}
                className={`m3-interactive min-h-[38px] px-3 rounded-full text-xs font-medium tabular-nums ${
                  draftGoalMl === preset
                    ? 'bg-m3-secondary-container text-m3-on-secondary-container font-semibold'
                    : 'bg-m3-surface-low text-m3-on-surface-variant hover:bg-m3-surface-container'
                }`}
              >
                {formatVolume(preset, draftUnit, locale)}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="m3-interactive min-h-[44px] px-5 rounded-full text-sm font-medium text-m3-on-surface-variant hover:bg-m3-surface-container"
            >
              {t.close}
            </button>
            <button
              type="button"
              onClick={handleSaveSettings}
              className="m3-interactive min-h-[44px] px-6 rounded-full bg-m3-primary text-m3-on-primary text-sm font-semibold hover:brightness-110"
            >
              {t.saveGoal}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
