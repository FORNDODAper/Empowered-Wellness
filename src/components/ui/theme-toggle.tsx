
'use client';

import { Contrast, Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import * as React from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function ThemeToggle() {
  const { setTheme, theme } = useTheme();
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleClick = () => {
    if (theme === 'light') {
      setTheme('dark');
    } else if (theme === 'dark') {
      setTheme('system');
    } else {
      setTheme('light');
    }
  };

  if (!isMounted) {
    return (
        <Button variant="ghost" size="icon" className="rounded-full h-8 w-8" disabled>
            <Sun className="h-[1.2rem] w-[1.2rem]" />
        </Button>
    );
  }

  return (
      <Button
        variant="ghost"
        size="icon"
        onClick={handleClick}
        className="rounded-full h-8 w-8"
      >
        <Sun className={cn("h-[1.2rem] w-[1.2rem] transition-all", theme === 'light' ? 'block' : 'hidden')} />
        <Moon className={cn("h-[1.2rem] w-[1.2rem] transition-all", theme === 'dark' ? 'block' : 'hidden')} />
        <Contrast className={cn("h-[1.2rem] w-[1.2rem] transition-all", theme === 'system' ? 'block' : 'hidden')} />
        <span className="sr-only">Toggle theme</span>
      </Button>
  );
}
