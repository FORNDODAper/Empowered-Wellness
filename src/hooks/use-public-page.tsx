
'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged } from '@/lib/firebase/auth-wrapper';
import { getCollectionData } from '@/lib/firebase/firestore';
import { useTheme } from 'next-themes';

type Language = 'es' | 'en' | 'pt';

type LastKnownPrefs = {
    lang?: Language;
    colorTheme?: string;
    isEyeSaverMode?: boolean;
    theme?: 'light' | 'dark' | 'system';
};

interface PublicPageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  colorTheme: string;
  setColorTheme: (themeClass: string) => void;
  content: any;
  setContent: (content: any) => void;
  t: any;
  isMounted: boolean;
  isEyeSaverMode: boolean;
  setIsEyeSaverMode: (isEyeSaver: boolean) => void;
  theme?: 'light' | 'dark' | 'system';
}

const PublicPageContext = createContext<PublicPageContextType | undefined>(undefined);

const getDefaultPublicPrefs = (): LastKnownPrefs => {
    if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('lastKnownPrefs');
        if (saved) {
            return JSON.parse(saved);
        }
    }
    return {};
};

export const PublicPageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { theme: currentTheme, setTheme } = useTheme();
  const [lang, setLangState] = useState<Language>('en');
  const [colorTheme, setColorThemeState] = useState('theme-violet');
  const [isEyeSaverMode, setIsEyeSaverModeState] = useState(false);
  const [content, setContent] = useState<any>(null);
  const [isMounted, setIsMounted] = useState(false);
  
  useEffect(() => {
    const defaultPrefs = getDefaultPublicPrefs();
    
    if (defaultPrefs.theme) {
        setTheme(defaultPrefs.theme);
    }

    if (defaultPrefs.lang) {
        setLangState(defaultPrefs.lang);
    } else {
        const browserLang = navigator.language.split('-')[0];
        if (['es', 'en', 'pt'].includes(browserLang)) {
            setLangState(browserLang as Language);
        }
    }
    
    if(defaultPrefs.colorTheme) {
        setColorThemeState(defaultPrefs.colorTheme);
    }

    if(defaultPrefs.isEyeSaverMode) {
        setIsEyeSaverModeState(defaultPrefs.isEyeSaverMode);
    }
    
    setIsMounted(true);

    const unsubscribe = onAuthStateChanged(async (currentUser) => {
        if(currentUser){
            const prefsArray = await getCollectionData<{lang: Language, colorTheme: string, isEyeSaverMode: boolean, theme: 'light'|'dark'|'system'}>('users', currentUser.uid, 'preferences');
            if(prefsArray && prefsArray[0]) {
                const userPrefs = prefsArray[0];
                setLangState(userPrefs.lang || 'en');
                setColorThemeState(userPrefs.colorTheme || 'theme-violet');
                setIsEyeSaverModeState(userPrefs.isEyeSaverMode || false);
                setTheme(userPrefs.theme || 'system');
            }
        }
    });

    return () => unsubscribe();
  }, [setTheme]);
  
  const updateLastKnownPrefs = (newPrefs: Partial<LastKnownPrefs>) => {
      const current = getDefaultPublicPrefs();
      const updated = { ...current, ...newPrefs };
      localStorage.setItem('lastKnownPrefs', JSON.stringify(updated));
  }

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    updateLastKnownPrefs({ lang: newLang });
  };

  const setColorTheme = (newThemeClass: string) => {
    setColorThemeState(newThemeClass);
    updateLastKnownPrefs({ colorTheme: newThemeClass });
  }

  const setIsEyeSaverMode = (isEyeSaver: boolean) => {
    setIsEyeSaverModeState(isEyeSaver);
    updateLastKnownPrefs({ isEyeSaverMode: isEyeSaver });
  }

  const t = content ? content[lang] || content['en'] : {};

  return (
    <PublicPageContext.Provider value={{
        lang, setLang,
        content, setContent, t,
        colorTheme, setColorTheme,
        isMounted,
        isEyeSaverMode, setIsEyeSaverMode,
        theme: (currentTheme as 'light' | 'dark' | 'system') || undefined
    }}>
      {children}
    </PublicPageContext.Provider>
  );
};

export const usePublicPage = (): PublicPageContextType => {
  const context = useContext(PublicPageContext);
  if (context === undefined) {
    throw new Error('usePublicPage must be used within a PublicPageProvider');
  }
  return context;
};
