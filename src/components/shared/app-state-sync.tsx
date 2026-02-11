'use client';

import { useEffect } from 'react';
import { useDashboardPage } from '@/hooks/use-dashboard-page';
import { usePublicPage } from '@/hooks/use-public-page';
import { usePathname } from 'next/navigation';
import { isColorLight } from '@/lib/utils';

type ColorTheme = {
  name: string;
  class: string;
  primary: string;
  isCustom?: boolean;
};

const defaultColorThemes: ColorTheme[] = [
    { name: 'Violet', class: 'theme-violet', primary: 'hsl(258 90% 77%)' },
    { name: 'Mint', class: 'theme-mint', primary: 'hsl(150 60% 50%)' },
    { name: 'Sky', class: 'theme-sky', primary: 'hsl(200 100% 50%)' },
    { name: 'Peach', class: 'theme-peach', primary: 'hsl(28 100% 65%)' },
    { name: 'Sage', class: 'theme-sage', primary: 'hsl(100 20% 45%)' },
    { name: 'Rose', class: 'theme-rose', primary: 'hsl(340 100% 70%)' },
    { name: 'Lemon', class: 'theme-lemon', primary: 'hsl(60 100% 55%)' },
];

export function AppStateSync() {
    const pathname = usePathname();
    const isDashboard = pathname.startsWith('/dashboard');

    const dashboardState = useDashboardPage();
    const publicState = usePublicPage();

    const isMounted = isDashboard ? dashboardState.isMounted : publicState.isMounted;
    const colorTheme = isDashboard ? dashboardState.preferences.colorTheme : publicState.colorTheme;
    const theme = isDashboard ? dashboardState.preferences.theme : publicState.theme;
    const customColorThemes: ColorTheme[] = isDashboard ? (dashboardState.preferences.colorThemes || []) : [];
    const isEyeSaverMode = isDashboard ? dashboardState.preferences.isEyeSaverMode : publicState.isEyeSaverMode;

    useEffect(() => {
        if (isMounted) {
            const allThemes = [...defaultColorThemes, ...customColorThemes];
            const allThemeClasses = allThemes.map(t => t.class);
            
            const bodyClasses = document.body.classList;
            const classesToRemove = Array.from(bodyClasses).filter(cls => allThemeClasses.includes(cls));
            if (classesToRemove.length > 0) {
                document.body.classList.remove(...classesToRemove);
            }
            
            const currentThemeObject = allThemes.find(t => t.class === colorTheme);
            
            if (currentThemeObject) {
                document.body.classList.add(currentThemeObject.class);
                if (isColorLight(currentThemeObject.primary)) {
                    document.documentElement.style.setProperty('--primary-foreground', 'hsl(0 0% 0%)');
                } else {
                    document.documentElement.style.removeProperty('--primary-foreground');
                }
            } else if (colorTheme) {
                document.body.classList.add(colorTheme); // Fallback for deleted/old themes
                document.documentElement.style.removeProperty('--primary-foreground');
            } else {
                document.documentElement.style.removeProperty('--primary-foreground');
            }

            if (theme) {
                if(theme === 'dark') {
                   document.documentElement.classList.add('dark');
                   document.documentElement.classList.remove('light');
                } else {
                   document.documentElement.classList.add('light');
                   document.documentElement.classList.remove('dark');
                }
            }
        }
    }, [colorTheme, customColorThemes, theme, isMounted]);

    useEffect(() => {
        if (isMounted) {
            if (isEyeSaverMode) {
                document.documentElement.classList.add('eye-saver-mode');
            } else {
                document.documentElement.classList.remove('eye-saver-mode');
            }
        }
    }, [isEyeSaverMode, isMounted]);

    return null;
}
