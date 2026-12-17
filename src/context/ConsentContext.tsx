import React, { createContext, useCallback, useContext, useState } from 'react';
import { SITE_CONFIG } from '../config/site';

export interface ConsentState {
  decided: boolean;
  necessary: true;
  analytics: boolean;
  ads: boolean;
}

interface ConsentContextValue {
  consent: ConsentState;
  isModalOpen: boolean;
  openPreferences: () => void;
  closePreferences: () => void;
  acceptAll: () => void;
  rejectOptional: () => void;
  savePreferences: (prefs: { analytics: boolean; ads: boolean }) => void;
}

const DEFAULT_CONSENT: ConsentState = {
  decided: false,
  necessary: true,
  analytics: false,
  ads: false,
};

function loadStoredConsent(): ConsentState {
  try {
    const raw = localStorage.getItem(SITE_CONFIG.consent.storageKey);
    if (!raw) return DEFAULT_CONSENT;
    const parsed = JSON.parse(raw) as Partial<ConsentState>;
    return {
      decided: Boolean(parsed.decided),
      necessary: true,
      analytics: Boolean(parsed.analytics),
      ads: Boolean(parsed.ads),
    };
  } catch {
    return DEFAULT_CONSENT;
  }
}

const ConsentContext = createContext<ConsentContextValue>({
  consent: DEFAULT_CONSENT,
  isModalOpen: false,
  openPreferences: () => {},
  closePreferences: () => {},
  acceptAll: () => {},
  rejectOptional: () => {},
  savePreferences: () => {},
});

export function ConsentProvider({ children }: { children: React.ReactNode }) {
  const [consent, setConsent] = useState<ConsentState>(loadStoredConsent);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const persist = useCallback((next: ConsentState) => {
    setConsent(next);
    try {
      localStorage.setItem(SITE_CONFIG.consent.storageKey, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  const acceptAll = useCallback(() => {
    persist({ decided: true, necessary: true, analytics: true, ads: true });
    setIsModalOpen(false);
  }, [persist]);

  const rejectOptional = useCallback(() => {
    persist({ decided: true, necessary: true, analytics: false, ads: false });
    setIsModalOpen(false);
  }, [persist]);

  const savePreferences = useCallback(
    (prefs: { analytics: boolean; ads: boolean }) => {
      persist({
        decided: true,
        necessary: true,
        analytics: prefs.analytics,
        ads: prefs.ads,
      });
      setIsModalOpen(false);
    },
    [persist]
  );

  return (
    <ConsentContext.Provider
      value={{
        consent,
        isModalOpen,
        openPreferences: () => setIsModalOpen(true),
        closePreferences: () => setIsModalOpen(false),
        acceptAll,
        rejectOptional,
        savePreferences,
      }}
    >
      {children}
    </ConsentContext.Provider>
  );
}

export function useConsent() {
  return useContext(ConsentContext);
}
