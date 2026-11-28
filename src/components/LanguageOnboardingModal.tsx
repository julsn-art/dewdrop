import React, { useState } from 'react';
import { Check, Globe } from 'lucide-react';
import {
  SUPPORTED_LANGUAGES,
  type SupportedLanguage,
} from '../i18n/translations';
import { getDictionary } from '../i18n/i18n';

interface LanguageOnboardingModalProps {
  open: boolean;
  initialLanguage: SupportedLanguage;
  onConfirmLanguage: (lang: SupportedLanguage) => void;
}

export const LanguageOnboardingModal: React.FC<LanguageOnboardingModalProps> = ({
  open,
  initialLanguage,
  onConfirmLanguage,
}) => {
  const [selected, setSelected] = useState<SupportedLanguage>(initialLanguage);

  if (!open) return null;

  const previewT = getDictionary(selected);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="language-onboarding-title"
      data-testid="language-onboarding-modal"
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white/95 dark:bg-[#0b0f17]/95 backdrop-blur-2xl border border-m3-outline-variant p-6 shadow-2xl space-y-5">
        <div
          className="w-10 h-1.5 rounded-full bg-m3-outline-variant mx-auto sm:hidden"
          aria-hidden="true"
        />

        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-m3-primary-container text-m3-on-primary-container flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="language-onboarding-title"
              className="font-display text-xl font-bold text-m3-on-surface"
            >
              {previewT.chooseLanguageTitle}
            </h2>
            <p className="text-xs text-m3-on-surface-variant mt-1 leading-relaxed">
              {previewT.chooseLanguageSubtitle}
            </p>
          </div>
        </div>

        <div className="space-y-2" role="radiogroup" aria-label="Select app language">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isSelected = selected === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setSelected(lang.code)}
                className={`m3-interactive w-full min-h-[52px] px-4 rounded-2xl border flex items-center justify-between gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary ${
                  isSelected
                    ? 'bg-m3-primary-container/65 border-m3-primary/50 text-m3-on-primary-container'
                    : 'bg-m3-surface-low border-m3-outline-variant/70 text-m3-on-surface hover:bg-m3-surface-container'
                }`}
              >
                <div>
                  <div className="text-sm font-semibold">{lang.nativeName}</div>
                  <div className="text-xs opacity-75">{lang.englishName}</div>
                </div>
                {isSelected && (
                  <span className="w-6 h-6 rounded-full bg-m3-primary text-m3-on-primary flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onConfirmLanguage(selected)}
          className="m3-interactive w-full min-h-[48px] rounded-full bg-m3-primary text-m3-on-primary text-sm font-semibold hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary"
        >
          {previewT.continueAction}
        </button>
      </div>
    </div>
  );
};
