
'use client';

import { useState, useEffect } from 'react';
import { Globe, Moon, Sun, Palette, Check, Contrast, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { usePublicPage } from '@/hooks/use-public-page';
import { cn } from '@/lib/utils';
import { useTheme } from 'next-themes';

const defaultColorThemes = [
    { name: 'Violet', class: 'theme-violet', primary: 'hsl(258 90% 77%)' },
    { name: 'Mint', class: 'theme-mint', primary: 'hsl(150 60% 50%)' },
    { name: 'Sky', class: 'theme-sky', primary: 'hsl(200 100% 50%)' },
    { name: 'Peach', class: 'theme-peach', primary: 'hsl(28 100% 60%)' },
    { name: 'Sage', class: 'theme-sage', primary: 'hsl(100 25% 45%)' },
    { name: 'Rose', class: 'theme-rose', primary: 'hsl(340 90% 60%)' },
    { name: 'Lemon', class: 'theme-lemon', primary: 'hsl(60 90% 50%)' },
];

export function PublicSettings() {
  const { 
    lang, setLang, 
    colorTheme, setColorTheme,
    isEyeSaverMode, setIsEyeSaverMode,
    isMounted,
  } = usePublicPage();
  const { theme, setTheme } = useTheme();
  const [isPaletteOpen, setPaletteOpen] = useState(false);

  const languages: { [key: string]: string } = {
    es: 'Español',
    en: 'English',
    pt: 'Português',
  };

  const toggleTheme = () => {
    if (theme === 'light') {
      setTheme('dark');
    } else if (theme === 'dark') {
      setTheme('system');
    } else {
      setTheme('light');
    }
  };

  if (!isMounted) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex gap-2">
       <div className="relative">
          <Button variant="outline" size="icon" onClick={() => setPaletteOpen(!isPaletteOpen)} className="data-[state=open]:bg-accent" data-state={isPaletteOpen ? 'open' : 'closed'}>
            <Palette className="h-[1.2rem] w-[1.2rem]" />
            <span className="sr-only">Change color theme</span>
          </Button>
          {isPaletteOpen && (
            <div className="absolute bottom-full right-0 mb-2 flex flex-col items-center gap-2">
              {defaultColorThemes.map((theme, index) => (
                 <button
                    key={theme.class}
                    onClick={() => {
                        setColorTheme(theme.class);
                        setPaletteOpen(false);
                    }}
                    className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 ease-in-out focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-none transform",
                        isPaletteOpen ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0',
                        colorTheme === theme.class && 'ring-2 ring-ring ring-offset-background'
                    )}
                    style={{ 
                        backgroundColor: theme.primary,
                        transitionDelay: `${index * 50}ms` 
                    }}
                    aria-label={`Select ${theme.name} theme`}
                 >
                    {colorTheme === theme.class && <Check className="h-5 w-5 text-primary-foreground" />}
                 </button>
              ))}
            </div>
          )}
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon" className="data-[state=open]:bg-accent">
            <Globe className="h-[1.2rem] w-[1.2rem]" />
            <span className="sr-only">Change language</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {Object.keys(languages).map((key) => (
            <DropdownMenuItem
              key={key}
              onClick={() => setLang(key as 'es' | 'en' | 'pt')}
              disabled={lang === key}
            >
              {languages[key]}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

       <Button variant="outline" size="icon" onClick={() => setIsEyeSaverMode(!isEyeSaverMode)}>
        <Eye className={cn("h-[1.2rem] w-[1.2rem]", isEyeSaverMode && "text-primary")} />
        <span className="sr-only">Toggle Eye Saver Mode</span>
      </Button>

      <Button variant="outline" size="icon" onClick={toggleTheme}>
        <Sun className={cn("h-[1.2rem] w-[1.2rem] transition-all", theme === 'light' ? 'rotate-0 scale-100' : '-rotate-90 scale-0')} />
        <Moon className={cn("absolute h-[1.2rem] w-[1.2rem] transition-all", theme === 'dark' ? 'rotate-0 scale-100' : 'rotate-90 scale-0')} />
        {theme === 'system' && <Contrast className="absolute h-[1.2rem] w-[1.2rem]" />}
        <span className="sr-only">Toggle theme</span>
      </Button>
    </div>
  );
}
