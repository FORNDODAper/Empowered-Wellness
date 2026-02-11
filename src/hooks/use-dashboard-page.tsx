
'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getCollectionData, setCollectionData } from '@/lib/firebase/firestore';
import { onAuthStateChanged, type IUser } from '@/lib/firebase/auth-wrapper';

type Language = 'es' | 'en' | 'pt';
type WeightUnit = 'lbs' | 'kg';
type GlucoseUnit = 'mg/dL' | 'mmol/L';

type ColorTheme = {
  name: string;
  class: string;
  primary: string;
  isCustom?: boolean;
};

export interface UserPreferences {
  lang: Language;
  colorTheme: string;
  colorThemes: ColorTheme[];
  weightUnit: WeightUnit;
  glucoseUnit: GlucoseUnit;
  showMetadataEditor: boolean;
  showMenstrualCycle: boolean;
  isEyeSaverMode: boolean;
  quoteFrequency: string;
  userMotivationalQuotes: { [key: string]: string[] };
  showNewQuoteButton: boolean;
  profilePicture?: string;
  displayName?: string;
  theme?: 'light' | 'dark' | 'system';
}

interface DashboardPageContextType {
  preferences: UserPreferences;
  setPreferences: (newPrefs: Partial<UserPreferences>) => void;
  isMounted: boolean;
  lang: Language;
  showMetadataEditor: boolean;
}

const defaultPreferences: UserPreferences = {
  lang: 'en',
  colorTheme: 'theme-violet',
  colorThemes: [],
  weightUnit: 'kg',
  glucoseUnit: 'mg/dL',
  showMetadataEditor: false,
  showMenstrualCycle: true,
  isEyeSaverMode: false,
  quoteFrequency: 'daily',
  userMotivationalQuotes: {},
  showNewQuoteButton: false,
  theme: 'system',
};

const DashboardPageContext = createContext<DashboardPageContextType | undefined>(undefined);

const saveLastKnownPrefsToLocal = (prefs: Partial<UserPreferences>) => {
    const lastKnown = {
        lang: prefs.lang,
        colorTheme: prefs.colorTheme,
        isEyeSaverMode: prefs.isEyeSaverMode,
        theme: prefs.theme,
    };
    localStorage.setItem('lastKnownPrefs', JSON.stringify(lastKnown));
};

export const DashboardPageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [preferences, setPreferencesState] = useState<UserPreferences>(defaultPreferences);
  const [isMounted, setIsMounted] = useState(false);
  const [user, setUser] = useState<IUser | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const prefsArray = await getCollectionData<UserPreferences>('users', currentUser.uid, 'preferences');
        if (prefsArray && prefsArray.length > 0) {
          setPreferencesState(prefsArray[0]);
          saveLastKnownPrefsToLocal(prefsArray[0]);
        } else {
          setPreferencesState(defaultPreferences);
        }
      } else {
        const localPrefs: UserPreferences = {
          lang: (localStorage.getItem('lang') as Language) || defaultPreferences.lang,
          colorTheme: localStorage.getItem('colorTheme') || defaultPreferences.colorTheme,
          colorThemes: JSON.parse(localStorage.getItem('colorThemes') || 'null') || defaultPreferences.colorThemes,
          weightUnit: (localStorage.getItem('weightUnit') as WeightUnit) || defaultPreferences.weightUnit,
          glucoseUnit: (localStorage.getItem('glucoseUnit') as GlucoseUnit) || defaultPreferences.glucoseUnit,
          showMetadataEditor: JSON.parse(localStorage.getItem('showMetadataEditor') || 'false'),
          showMenstrualCycle: JSON.parse(localStorage.getItem('showMenstrualCycle') || 'true'),
          isEyeSaverMode: JSON.parse(localStorage.getItem('isEyeSaverMode') || 'false'),
          quoteFrequency: localStorage.getItem('quoteFrequency') || defaultPreferences.quoteFrequency,
          userMotivationalQuotes: JSON.parse(localStorage.getItem('userMotivationalQuotes') || '{}'),
          showNewQuoteButton: JSON.parse(localStorage.getItem('showNewQuoteButton') || 'false'),
          profilePicture: localStorage.getItem('userProfilePicture') || defaultPreferences.profilePicture,
          theme: (localStorage.getItem('theme') as UserPreferences['theme']) || defaultPreferences.theme
        };
        setPreferencesState(localPrefs);
        saveLastKnownPrefsToLocal(localPrefs);
      }
      setIsMounted(true);
    });

    return () => unsubscribe();
  }, []);

  const setPreferences = useCallback(async (newPrefs: Partial<UserPreferences>) => {
    setPreferencesState(prev => {
        const updated = { ...prev, ...newPrefs };
        saveLastKnownPrefsToLocal(updated);
        if (user) {
            setCollectionData('users', user.uid, 'preferences', [updated]);
        } else {
            Object.entries(newPrefs).forEach(([key, value]) => {
                const storageKey = key as keyof UserPreferences;
                if (typeof value === 'object') {
                    localStorage.setItem(storageKey, JSON.stringify(value));
                } else if (value !== undefined) {
                    localStorage.setItem(storageKey, String(value));
                }
            });
        }
        return updated;
    });
  }, [user]);

  return (
    <DashboardPageContext.Provider value={{
        preferences,
        setPreferences,
        isMounted,
        lang: preferences.lang,
        showMetadataEditor: preferences.showMetadataEditor
    }}>
      {children}
    </DashboardPageContext.Provider>
  );
};

export const useDashboardPage = (): DashboardPageContextType => {
  const context = useContext(DashboardPageContext);
  if (context === undefined) {
    throw new Error('useDashboardPage must be used within a DashboardPageProvider');
  }
  return context;
};
