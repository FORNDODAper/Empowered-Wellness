
'use client';

import { useState, useEffect, useCallback, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser, onAuthStateChanged, updateProfile, type IUser } from '@/lib/firebase/auth-wrapper';
import { getCollectionData, setCollectionData } from '@/lib/firebase/firestore';
import { PublicPage } from '@/components/shared/public-page';
import { usePublicPage } from '@/hooks/use-public-page';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { CheckCircle2, Cloud, Database, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { UserPreferences } from '@/hooks/use-dashboard-page';
import React from 'react';
import { cn } from '@/lib/utils';
import { useTheme } from 'next-themes';

const dataKeys = ['weightData', 'glucoseData', 'bpData', 'sleepData', 'menstrualData', 'foodAnalysisHistory'];
const preferenceKeys = ['lang', 'colorTheme', 'colorThemes', 'weightUnit', 'glucoseUnit', 'showMetadataEditor', 'showMenstrualCycle', 'isEyeSaverMode', 'quoteFrequency', 'userMotivationalQuotes', 'showNewQuoteButton', 'profilePicture', 'theme'];

const defaultColorThemes = [
    { name: 'Violet', class: 'theme-violet', primary: 'hsl(258 90% 77%)' },
    { name: 'Mint', class: 'theme-mint', primary: 'hsl(150 60% 50%)' },
    { name: 'Sky', class: 'theme-sky', primary: 'hsl(200 100% 50%)' },
    { name: 'Peach', class: 'theme-peach', primary: 'hsl(28 100% 60%)' },
    { name: 'Sage', class: 'theme-sage', primary: 'hsl(100 25% 45%)' },
    { name: 'Rose', class: 'theme-rose', primary: 'hsl(340 90% 60%)' },
    { name: 'Lemon', class: 'theme-lemon', primary: 'hsl(60 90% 50%)' },
];


const content = {
  en: {
    // Data Merge Dialog
    dataMergeTitle: "Local Data Found",
    dataMergeDescription: "We found health data saved on this device. Would you like to merge it into your cloud account? This will add your local entries to your cloud data, no data will be overwritten.",
    dataMergeButton: "Yes, Merge Data",
    dataKeepSeparateButton: "No, Keep it Separate",
    dataMergeSuccess: "Data merged successfully!",
    dataMergeError: "Failed to merge data. Please try again.",
    
    // Preferences Sync Dialog
    prefSyncTitle: "Synchronize Preferences",
    prefSyncDescription: "Your local settings are different from your cloud settings. Choose which version you'd like to keep.",
    localSectionTitle: "On This Device",
    cloudSectionTitle: "In The Cloud",
    useCloudButton: "Use Cloud Settings",
    useLocalButton: "Update Cloud with Local Settings",
    prefSyncSuccess: "Preferences synchronized!",
    prefSyncError: "Failed to synchronize preferences.",
    
    // Preference Labels
    displayNameLabel: "Name",
    languageLabel: "Language",
    colorThemeLabel: "Color Theme",
    themeLabel: "Appearance",
    eyeSaverModeLabel: "Eye Saver Mode",
    
    // Preference Values
    lang_en: "English",
    lang_es: "Español",
    lang_pt: "Português",
    theme_light: "Light",
    theme_dark: "Dark",
    theme_system: "System",
    eyeSaver_true: "On",
    eyeSaver_false: "Off",

    // General
    loadingTitle: "Preparing your session...",
    loadingDescription: "Please wait while we check your data.",
    redirecting: "All set! Redirecting you to the dashboard...",
  },
  es: {
    // Data Merge Dialog
    dataMergeTitle: "Se Encontraron Datos Locales",
    dataMergeDescription: "Encontramos datos de salud guardados en este dispositivo. ¿Te gustaría fusionarlos con tu cuenta en la nube? Esto añadirá tus entradas locales a tus datos en la nube, no se sobrescribirá ningún dato.",
    dataMergeButton: "Sí, Fusionar Datos",
    dataKeepSeparateButton: "No, Mantener Separado",
    dataMergeSuccess: "¡Datos fusionados con éxito!",
    dataMergeError: "No se pudieron fusionar los datos. Por favor, inténtalo de nuevo.",

    // Preferences Sync Dialog
    prefSyncTitle: "Sincronizar Preferencias",
    prefSyncDescription: "Tus ajustes locales son diferentes de tus ajustes en la nube. Elige qué versión te gustaría conservar.",
    localSectionTitle: "En Este Dispositivo",
    cloudSectionTitle: "En La Nube",
    useCloudButton: "Usar Ajustes de la Nube",
    useLocalButton: "Actualizar la Nube con Ajustes Locales",
    prefSyncSuccess: "¡Preferencias sincronizadas!",
    prefSyncError: "No se pudieron sincronizar las preferencias.",

    // Preference Labels
    displayNameLabel: "Nombre",
    languageLabel: "Idioma",
    colorThemeLabel: "Tema de Color",
    themeLabel: "Apariencia",
    eyeSaverModeLabel: "Modo Protector de Ojos",

    // Preference Values
    lang_en: "Inglés",
    lang_es: "Español",
    lang_pt: "Portugués",
    theme_light: "Claro",
    theme_dark: "Oscuro",
    theme_system: "Sistema",
    eyeSaver_true: "Activado",
    eyeSaver_false: "Desactivado",

    // General
    loadingTitle: "Preparando tu sesión...",
    loadingDescription: "Por favor, espera mientras verificamos tus datos.",
    redirecting: "¡Todo listo! Redirigiéndote al panel...",
  },
  pt: {
     // Data Merge Dialog
    dataMergeTitle: "Dados Locais Encontrados",
    dataMergeDescription: "Encontrámos dados de saúde guardados neste dispositivo. Gostaria de fundi-los na sua conta na nuvem? Isto irá adicionar as suas entradas locais aos seus dados na nuvem, nenhuns dados serão sobrescritos.",
    dataMergeButton: "Sim, Fundir Dados",
    dataKeepSeparateButton: "Não, Manter Separado",
    dataMergeSuccess: "Dados fundidos com sucesso!",
    dataMergeError: "Falha ao fundir dados. Por favor, tente novamente.",
    
    // Preferences Sync Dialog
    prefSyncTitle: "Sincronizar Preferências",
    prefSyncDescription: "As suas configurações locais são diferentes das suas configurações na nuvem. Escolha a versão que gostaria de manter.",
    localSectionTitle: "Neste Dispositivo",
    cloudSectionTitle: "Na Nuvem",
    useCloudButton: "Usar Configurações da Nuvem",
    useLocalButton: "Atualizar Nuvem com Configurações Locais",
    prefSyncSuccess: "Preferências sincronizadas!",
    prefSyncError: "Falha ao sincronizar preferências.",
    
    // Preference Labels
    displayNameLabel: "Nome",
    languageLabel: "Idioma",
    colorThemeLabel: "Tema de Cor",
    themeLabel: "Aparência",
    eyeSaverModeLabel: "Modo de Proteção Ocular",

    // Preference Values
    lang_en: "Inglês",
    lang_es: "Espanhol",
    lang_pt: "Português",
    theme_light: "Claro",
    theme_dark: "Escuro",
    theme_system: "Sistema",
    eyeSaver_true: "Ligado",
    eyeSaver_false: "Desligado",
    
    // General
    loadingTitle: "A preparar a sua sessão...",
    loadingDescription: "Por favor, aguarde enquanto verificamos os seus dados.",
    redirecting: "Tudo pronto! A redirecioná-lo para o painel...",
  }
};

function MergePageContent() {
  const router = useRouter();
  const { lang, t, setContent, isMounted: isPublicPageMounted } = usePublicPage();
  const { theme: systemTheme } = useTheme();
  const { toast } = useToast();
  
  const [step, setStep] = useState<'loading' | 'mergeData' | 'syncPrefs' | 'done'>('loading');
  const [user, setUser] = useState<IUser | null>(null);

  const [localHealthDataExists, setLocalHealthDataExists] = useState(false);
  const [localPrefs, setLocalPrefs] = useState<Partial<UserPreferences>>({});
  const [cloudPrefs, setCloudPrefs] = useState<Partial<UserPreferences>>({});
  const [prefsHaveDiff, setPrefsHaveDiff] = useState(false);

  useEffect(() => {
    setContent(content);
  }, [setContent]);

  const loadAndCompareData = useCallback(async (currentUser: IUser) => {
    // 1. Check for local health data
    const healthData = dataKeys.some(key => localStorage.getItem(key));
    setLocalHealthDataExists(healthData);

    // 2. Load local preferences
    const local: Partial<UserPreferences> = {};
    const localUserName = localStorage.getItem('userName');
    if (localUserName) local.displayName = localUserName;
    for (const key of preferenceKeys) {
        const item = localStorage.getItem(key);
        if (item) {
            try {
                (local as any)[key] = JSON.parse(item);
            } catch {
                (local as any)[key] = item;
            }
        }
    }
    setLocalPrefs(local);
    
    // 3. Load cloud preferences
    const cloudPrefsArray = await getCollectionData<UserPreferences>('users', currentUser.uid, 'preferences');
    const cloud: Partial<UserPreferences> = cloudPrefsArray?.[0] || {};
    if (currentUser.displayName) cloud.displayName = currentUser.displayName;
    setCloudPrefs(cloud);

    // 4. Determine if there's a difference
    let different = false;
    // If cloud preferences do not exist, it's a new user, so we need to inject local prefs.
    if (!cloudPrefsArray || cloudPrefsArray.length === 0) {
        different = true;
    } else {
        const allKeys = new Set([...Object.keys(local), ...Object.keys(cloud)]);
        for (const key of allKeys) {
            const localVal = JSON.stringify((local as any)[key]);
            const cloudVal = JSON.stringify((cloud as any)[key]);
            if ((local as any)[key] !== undefined && localVal !== cloudVal) {
                different = true;
                break;
            }
        }
    }
    setPrefsHaveDiff(different);
    
    // 5. Decide next step
    if (healthData) {
      setStep('mergeData');
    } else if (different) {
      setStep('syncPrefs');
    } else {
      setStep('done');
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        await loadAndCompareData(currentUser);
      } else {
        router.push('/login');
      }
    });
    return () => unsubscribe();
  }, [router, loadAndCompareData]);

  const finishProcess = useCallback(() => {
    toast({ title: t.redirecting });
    dataKeys.forEach(key => localStorage.removeItem(key));
    preferenceKeys.forEach(key => localStorage.removeItem(key));
    localStorage.removeItem('localUser');
    localStorage.removeItem('userName');
    router.push('/dashboard');
  }, [router, t.redirecting, toast]);
  
  useEffect(() => {
    if(step === 'done') {
        finishProcess();
    }
  }, [step, finishProcess]);


  const handleMergeData = async () => {
    if (!user) return;
    try {
      for (const key of dataKeys) {
        const localDataRaw = localStorage.getItem(key);
        if (localDataRaw) {
          const localData = JSON.parse(localDataRaw);
          if (Array.isArray(localData) && localData.length > 0) {
            const cloudData = await getCollectionData<any>('users', user.uid, key) || [];
            const combined = [...cloudData, ...localData];
            const unique = Array.from(new Set(combined.map(d => d.createdAt || d.name || d.id))).map(id => 
              combined.findLast(d => (d.createdAt || d.name || d.id) === id)
            );
            await setCollectionData('users', user.uid, key, unique);
          }
        }
      }
      toast({ title: t.dataMergeSuccess });
      if (prefsHaveDiff) setStep('syncPrefs');
      else setStep('done');
    } catch (error) {
      toast({ title: t.dataMergeError, variant: 'destructive' });
      console.error(error);
    }
  };

  const handleKeepSeparate = () => {
    dataKeys.forEach(key => localStorage.removeItem(key));
    if (prefsHaveDiff) setStep('syncPrefs');
    else setStep('done');
  };

  const handleSyncPrefs = async (source: 'local' | 'cloud') => {
    if (!user) return;
    try {
        if (source === 'local') {
            let userUpdate: { displayName?: string } = {};
            if (localPrefs.displayName && localPrefs.displayName !== cloudPrefs.displayName) {
                userUpdate.displayName = localPrefs.displayName;
            }

            if (Object.keys(userUpdate).length > 0) {
                await updateProfile(userUpdate);
            }
            
            const prefsToSave = { ...cloudPrefs, ...localPrefs };
            delete prefsToSave.displayName;
            await setCollectionData('users', user.uid, 'preferences', [prefsToSave]);
        }
        toast({ title: t.prefSyncSuccess });
        setStep('done');
    } catch(error) {
        toast({ title: t.prefSyncError, variant: 'destructive' });
        console.error(error);
    }
  };

  if (!t || step === 'loading' || !isPublicPageMounted) {
    return (
        <div className="flex flex-col min-h-screen items-center justify-center bg-background py-20 px-4">
            <Card className="w-full max-w-md text-center">
                <CardHeader>
                    <CardTitle>{content.en.loadingTitle}</CardTitle>
                    <CardDescription>{content.en.loadingDescription}</CardDescription>
                </CardHeader>
                <CardContent>
                   <Skeleton className="w-full h-10" />
                </CardContent>
            </Card>
        </div>
    );
  }

  const renderPreference = (label: string, value: any, allThemes: any[]): ReactNode => {
    if (value === undefined || value === null) return 'N/A';
    
    if (label === t.colorThemeLabel) {
      const theme = allThemes.find(th => th.class === value) || { name: value, primary: 'hsl(0 0% 50%)' };
      return (
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full" style={{ backgroundColor: theme.primary }}/>
          <span>{theme.name}</span>
        </div>
      );
    }
    if (label === t.languageLabel) return t[`lang_${value}`] || value;
    if (label === t.themeLabel) return t[`theme_${value}`] || value;
    if (label === t.eyeSaverModeLabel) return t[`eyeSaver_${String(value)}`] || String(value);

    return String(value);
  };
  
  const preferenceDisplayConfig: { key: keyof UserPreferences; label: string }[] = [
    { key: 'displayName', label: t.displayNameLabel },
    { key: 'lang', label: t.languageLabel },
    { key: 'colorTheme', label: t.colorThemeLabel },
    { key: 'theme', label: t.themeLabel },
    { key: 'isEyeSaverMode', label: t.eyeSaverModeLabel },
  ];

  const allColorThemes = [
    ...defaultColorThemes, 
    ...(localPrefs.colorThemes || []), 
    ...(cloudPrefs.colorThemes || [])
  ];


  return (
    <>
      <Dialog open={step === 'mergeData'}>
        <DialogContent onInteractOutside={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle>{t.dataMergeTitle}</DialogTitle>
            <DialogDescription>{t.dataMergeDescription}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-between flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={handleKeepSeparate} className="h-auto whitespace-normal"><XCircle className="mr-2 h-4 w-4" />{t.dataKeepSeparateButton}</Button>
            <Button onClick={handleMergeData} className="h-auto whitespace-normal"><CheckCircle2 className="mr-2 h-4 w-4" />{t.dataMergeButton}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <Dialog open={step === 'syncPrefs'}>
        <DialogContent className="max-w-4xl h-full sm:h-[90vh] flex flex-col" onInteractOutside={(e) => e.preventDefault()}>
            <DialogHeader>
                <DialogTitle>{t.prefSyncTitle}</DialogTitle>
                <DialogDescription>{t.prefSyncDescription}</DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4 overflow-y-auto flex-grow">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg"><Database className="h-5 w-5"/>{t.localSectionTitle}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm">
                      {preferenceDisplayConfig.map(({ key, label }) => {
                          const localVal = localPrefs[key];
                          const cloudVal = cloudPrefs[key];
                          const isDifferent = localVal !== undefined && JSON.stringify(localVal) !== JSON.stringify(cloudVal);
                          return (
                            <div key={key} className="grid grid-cols-[120px_1fr] gap-4 items-center">
                                <span className="font-medium truncate">{label}:</span>
                                <span className={cn('truncate', isDifferent && 'font-bold text-primary')}>
                                    {renderPreference(label, localVal === undefined && key === 'theme' ? systemTheme : localVal, allColorThemes)}
                                </span>
                            </div>
                          );
                      })}
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg"><Cloud className="h-5 w-5"/>{t.cloudSectionTitle}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm">
                       {preferenceDisplayConfig.map(({ key, label }) => {
                          const localVal = localPrefs[key];
                          const cloudVal = cloudPrefs[key];
                          const isDifferent = localVal !== undefined && JSON.stringify(localVal) !== JSON.stringify(cloudVal);
                          return (
                            <div key={key} className="grid grid-cols-[120px_1fr] gap-4 items-center">
                                <span className="font-medium truncate">{label}:</span>
                                <span className={cn('truncate', isDifferent && 'font-bold text-primary')}>
                                    {renderPreference(label, cloudPrefs[key], allColorThemes)}
                                </span>
                            </div>
                          );
                       })}
                    </CardContent>
                </Card>
            </div>
             <DialogFooter className="sm:justify-between flex-col sm:flex-row gap-2">
                <Button variant="secondary" onClick={() => handleSyncPrefs('cloud')} className="h-auto whitespace-normal">
                    <Cloud className="mr-2 h-4 w-4" /> {t.useCloudButton}
                </Button>
                <Button onClick={() => handleSyncPrefs('local')} className="h-auto whitespace-normal">
                    <Database className="mr-2 h-4 w-4" /> {t.useLocalButton}
                </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default function MergePage() {
    return (
        <PublicPage>
            <div className="flex flex-col h-screen items-center justify-center bg-background py-10 px-4">
                <MergePageContent />
            </div>
        </PublicPage>
    );
}
