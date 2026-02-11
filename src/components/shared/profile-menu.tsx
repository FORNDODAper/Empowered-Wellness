
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, LogOut, Globe, Palette, Check, Eye, Sun, Moon, Cog } from 'lucide-react';
import { getCurrentUser, onAuthStateChanged, signOut, type IUser } from '@/lib/firebase/auth-wrapper';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useDashboardPage } from '@/hooks/use-dashboard-page';
import { cn } from '@/lib/utils';
import { useTheme } from 'next-themes';
import React from 'react';
import { Separator } from '../ui/separator';

const menuContent = {
    en: {
        profile: 'Profile',
        logout: 'Logout',
        light: 'Light',
        dark: 'Dark',
        system: 'System'
    },
    es: {
        profile: 'Perfil',
        logout: 'Cerrar Sesión',
        light: 'Claro',
        dark: 'Oscuro',
        system: 'Sistema'
    },
    pt: {
        profile: 'Perfil',
        logout: 'Sair',
        light: 'Claro',
        dark: 'Escuro',
        system: 'Sistema'
    }
}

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

function ProfileMenuComponent() {
  const [profilePicture, setProfilePicture] = useState("https://placehold.co/32x32.png");
  const [userName, setUserName] = useState("U");
  const [themes, setThemes] = useState<ColorTheme[]>(defaultColorThemes);
  const [isOpen, setIsOpen] = useState(false);
  const [activeSubMenu, setActiveSubMenu] = useState<'language' | 'palette' | 'theme' | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  
  const menuRef = useRef<HTMLDivElement>(null);
  
  const router = useRouter();
  const { toast } = useToast();
  const { preferences, setPreferences } = useDashboardPage();
  const { theme, setTheme } = useTheme();

  const t = menuContent[preferences.lang] || menuContent.en;

  const languages: { [key: string]: string } = {
    es: 'Español',
    en: 'English',
    pt: 'Português',
  };

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const updateUserState = useCallback((currentUser: IUser | null) => {
    if (currentUser) {
        let savedPicture = preferences.profilePicture || currentUser.photoURL || "https://placehold.co/32x32.png";
        setThemes(preferences.colorThemes && preferences.colorThemes.length > 0 ? preferences.colorThemes : defaultColorThemes);
        setProfilePicture(savedPicture);
        setUserName(currentUser.displayName || "Cloud User");
    } else {
        const savedPicture = localStorage.getItem('userProfilePicture') || "https://placehold.co/32x32.png";
        const savedName = localStorage.getItem('userName') || "Local User";
        const savedThemesRaw = localStorage.getItem('colorThemes');
        const savedThemes = savedThemesRaw ? JSON.parse(savedThemesRaw) : null;
        setProfilePicture(savedPicture);
        setUserName(savedName);
        setThemes(savedThemes && savedThemes.length > 0 ? savedThemes : defaultColorThemes);
    }
  }, [preferences.profilePicture, preferences.colorThemes]);
  
  const handleLogout = async () => {
    try {
      const currentUser = getCurrentUser();
      if (currentUser) {
        const savedUsersRaw = localStorage.getItem('savedCloudUsers');
        let savedUsers = savedUsersRaw ? JSON.parse(savedUsersRaw) : [];
        const userProfile = { id: currentUser.uid, name: currentUser.displayName || 'Cloud User', photoURL: currentUser.photoURL || '', isLocal: false };

        if (!savedUsers.find((u: any) => u.id === currentUser.uid)) {
            savedUsers.push(userProfile);
        }
        localStorage.setItem('savedCloudUsers', JSON.stringify(savedUsers));
      }

      await signOut();
      
      toast({
        title: "Logged Out",
        description: "You have been successfully logged out.",
      });

      router.push('/');
    } catch (error) {
      toast({
        title: "Logout Failed",
        description: "An error occurred while logging out. Please try again.",
        variant: "destructive",
      });
    }
  };    

  useEffect(() => {
    const handleProfileUpdate = () => {
        updateUserState(getCurrentUser());
    };

    window.addEventListener('profile_updated', handleProfileUpdate);
    const unsubscribe = onAuthStateChanged((user) => {
        updateUserState(user);
        window.dispatchEvent(new Event('authChanged'));
    });

    return () => {
        window.removeEventListener('profile_updated', handleProfileUpdate);
        unsubscribe();
    };
  }, [updateUserState]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setActiveSubMenu(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [menuRef]);
  
  const handleSubMenuClick = (e: React.MouseEvent, menu: 'language' | 'palette' | 'theme') => {
    e.stopPropagation();
    setActiveSubMenu(activeSubMenu === menu ? null : menu);
  }
  
  const handleLanguageChange = (newLang: 'es' | 'en' | 'pt') => {
    setPreferences({ lang: newLang });
  }

  return (
    <div className="relative" ref={menuRef}>
      <Button variant="ghost" size="icon" className="rounded-full w-10 h-10" onClick={() => setIsOpen(!isOpen)}>
        <Avatar className="h-full w-full flex items-center justify-center">
          <AvatarImage src={profilePicture} alt="User avatar" />
          <AvatarFallback>{userName.substring(0,1).toUpperCase()}</AvatarFallback>
        </Avatar>
      </Button>

      <div
        className={cn(
          'absolute right-0 top-full mt-2 w-56 origin-top-right rounded-md bg-popover text-popover-foreground shadow-lg ring-1 ring-black ring-opacity-5 transition-all duration-200 ease-in-out focus:outline-none',
          isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'
        )}
      >
        <div className="p-1" role="menu" aria-orientation="vertical" aria-labelledby="user-menu-button">
           {isMounted && (
            <div className="flex items-center justify-start gap-2 p-2">
              <div className={cn("flex items-center justify-center rounded-full p-px", preferences.isEyeSaverMode ? "bg-primary" : "bg-accent")}>
                <Button variant="ghost" size="icon" onClick={() => setPreferences({ isEyeSaverMode: !preferences.isEyeSaverMode })} className="rounded-full h-8 w-8">
                  <Eye className={cn("h-[1.2rem] w-[1.2rem]", preferences.isEyeSaverMode && "text-primary-foreground")} />
                </Button>
              </div>
              <div className={cn("flex items-center justify-center rounded-full p-px", activeSubMenu === 'palette' ? "bg-primary" : "bg-accent")}>
                <Button variant="ghost" size="icon" onClick={(e) => handleSubMenuClick(e, 'palette')} className="rounded-full h-8 w-8">
                  <Palette className={cn("h-[1.2rem] w-[1.2rem]", activeSubMenu === 'palette' && "text-primary-foreground")} />
                </Button>
              </div>
              <div className={cn("flex items-center justify-center rounded-full p-px", activeSubMenu === 'language' ? "bg-primary" : "bg-accent")}>
                <Button variant="ghost" size="icon" onClick={(e) => handleSubMenuClick(e, 'language')} className="rounded-full h-8 w-8">
                  <Globe className={cn("h-[1.2rem] w-[1.2rem]", activeSubMenu === 'language' && "text-primary-foreground")} />
                </Button>
              </div>
              <div className={cn("flex items-center justify-center rounded-full p-px", activeSubMenu === 'theme' ? "bg-primary" : "bg-accent")}>
                  <Button variant="ghost" size="icon" onClick={(e) => handleSubMenuClick(e, 'theme')} className="rounded-full h-8 w-8">
                      {theme === 'light' && <Sun className={cn("h-[1.2rem] w-[1.2rem]", activeSubMenu === 'theme' && "text-primary-foreground")} />}
                      {theme === 'dark' && <Moon className={cn("h-[1.2rem] w-[1.2rem]", activeSubMenu === 'theme' && "text-primary-foreground")} />}
                      {theme === 'system' && <Cog className={cn("h-[1.2rem] w-[1.2rem]", activeSubMenu === 'theme' && "text-primary-foreground")} />}
                      <span className="sr-only">Toggle theme</span>
                  </Button>
              </div>
            </div>
           )}

            {activeSubMenu === 'language' && (
              <div className="p-1 border-t" onClick={(e) => e.stopPropagation()}>
                {Object.keys(languages).map((key) => (
                  <button
                    key={key}
                    onClick={() => handleLanguageChange(key as 'es' | 'en' | 'pt')}
                    disabled={preferences.lang === key}
                    className="flex items-center justify-between w-full px-2 py-1.5 text-sm rounded-sm hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span>{languages[key]}</span>
                    {preferences.lang === key && <Check className="h-4 w-4" />}
                  </button>
                ))}
              </div>
            )}
            
            {activeSubMenu === 'palette' && (
              <div className="p-2 border-t grid grid-cols-5 gap-2" onClick={(e) => e.stopPropagation()}>
                 {themes.slice(0, 10).map((t) => (
                    <button
                        key={t.class}
                        onClick={() => { setPreferences({ colorTheme: t.class }); }}
                        className={cn(
                            "w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 ease-in-out focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-none",
                            preferences.colorTheme === t.class && 'ring-2 ring-ring ring-offset-background'
                        )}
                        style={{ backgroundColor: t.primary }}
                        aria-label={`Select ${t.name} theme`}
                    >
                        {preferences.colorTheme === t.class && <Check className="h-4 w-4 text-primary-foreground" />}
                    </button>
                  ))}
              </div>
            )}

            {activeSubMenu === 'theme' && (
                <div className="p-1 border-t" onClick={(e) => e.stopPropagation()}>
                    <button onClick={() => setTheme('light')} className="flex items-center justify-between w-full px-2 py-1.5 text-sm rounded-sm hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed" disabled={theme === 'light'}><span>{t.light}</span>{theme === 'light' && <Check className="h-4 w-4" />}</button>
                    <button onClick={() => setTheme('dark')} className="flex items-center justify-between w-full px-2 py-1.5 text-sm rounded-sm hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed" disabled={theme === 'dark'}><span>{t.dark}</span>{theme === 'dark' && <Check className="h-4 w-4" />}</button>
                    <button onClick={() => setTheme('system')} className="flex items-center justify-between w-full px-2 py-1.5 text-sm rounded-sm hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed" disabled={theme === 'system'}><span>{t.system}</span>{theme === 'system' && <Check className="h-4 w-4" />}</button>
                </div>
            )}

            {(activeSubMenu === null) && <Separator />}

            <div className="px-2 py-1.5 text-sm font-semibold">{userName}</div>
            <Link href="/dashboard/profile" className="flex items-center gap-2 w-full px-2 py-1.5 text-sm rounded-sm hover:bg-accent" onClick={() => setIsOpen(false)}>
              <User className="h-4 w-4" />
              <span>{t.profile}</span>
            </Link>
            <button onClick={handleLogout} className="flex items-center gap-2 w-full px-2 py-1.5 text-sm rounded-sm hover:bg-accent cursor-pointer">
                <LogOut className="h-4 w-4" />
                <span>{t.logout}</span>
            </button>
        </div>
      </div>
    </div>
  );
}

export const ProfileMenu = React.memo(ProfileMenuComponent);
