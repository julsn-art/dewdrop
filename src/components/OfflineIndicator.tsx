import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import type { SiteCopy } from '../i18n/siteCopy';

interface OfflineIndicatorProps {
  copy: SiteCopy;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ copy }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-5 left-4 z-50 inline-flex items-center gap-2 rounded-2xl bg-m3-tertiary-container text-m3-on-tertiary-container border border-m3-tertiary/40 px-3.5 py-2 text-xs font-semibold shadow-md backdrop-blur-md"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{copy.offlineBanner}</span>
    </div>
  );
};
