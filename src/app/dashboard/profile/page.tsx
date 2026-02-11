
'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { BookMarked, Upload, Cloud, User, Check, Palette, Database, HeartHandshake, Eye, LogOut, UserPlus, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import { getCurrentUser, onAuthStateChanged, updateProfile, signOut, deleteUser, type IUser } from '@/lib/firebase/auth-wrapper';
import { deleteCollectionData } from '@/lib/firebase/firestore';
import { getCollectionData, setCollectionData } from '@/lib/firebase/firestore';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { useDashboardPage, type UserPreferences } from '@/hooks/use-dashboard-page';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useRouter } from 'next/navigation';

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

const content = {
    en: {
        pageTitle: "Profile & Settings",
        pageDescription: "Manage your account settings and preferences.",
        profileTab: "Profile",
        preferencesTab: "Preferences",
        personalInfoTitle: "Personal Information",
        personalInfoDescription: "Changes to your name and photo are saved automatically.",
        profilePictureLabel: "Profile Picture",
        nameLabel: "Display Name",
        uploadButton: "Upload Photo",
        picUpdateToast: "Profile picture updated automatically!",
        nameUpdateToast: "Name updated automatically!",
        preferencesTitle: "Preferences",
        preferencesDescription: "Customize your app experience.",
        darkModeLabel: "Dark/Light Mode",
        darkModeDescription: "Toggle between dark and light theme.",
        eyeSaverModeLabel: "Eye Saver Mode",
        eyeSaverModeDescription: "Reduces blue light and brightness for comfortable viewing.",
        eyeSaverUpdateToast: (show: boolean) => `Eye Saver mode ${show ? 'enabled' : 'disabled'}!`,
        colorThemeLabel: "Color Theme",
        colorThemeDescription: "Choose a color palette that inspires you.",
        manageColorsButton: "Manage Colors",
        languageLabel: "Language",
        languageDescription: "Choose your preferred language for the application interface.",
        motivationalQuotesLabel: "Motivational Quotes",
        motivationalQuotesDescription: "Choose how often you want to see a new motivational quote on your dashboard.",
        quoteFreqDaily: "Change daily",
        quoteFreqParts: "Change morning, afternoon, and night",
        quoteFreqEvery: "Change every time you enter the app",
        showNewQuoteButtonLabel: "Show \"New Quote\" Button",
        showNewQuoteButtonDescription: "Display a button on the dashboard to manually refresh the quote.",
        manageQuotesLabel: "Manage Your Quotes",
        manageQuotesDescription: "Add, edit, or remove your personal motivational quotes in the Quote Vault.",
        openQuoteVaultButton: "Open Quote Vault",
        freqUpdateToast: "Quote frequency updated!",
        showButtonToast: (show: boolean) => `New Quote button ${show ? 'enabled' : 'disabled'}!`,
        themeUpdateToast: "Theme updated!",
        langUpdateToast: "Language updated!",
        dataPreferences: "Data Preferences",
        showMetadataEditorLabel: "Show metadata editor",
        showMetadataEditorDescription: "Display a field to manually set the date and time of an entry.",
        metadataUpdateToast: (show: boolean) => `Metadata editor ${show ? 'enabled' : 'disabled'}!`,
        featurePreferences: "Feature Preferences",
        showMenstrualCycleLabel: "Show menstrual cycle tracking",
        showMenstrualCycleDescription: "Show the menstrual cycle tracking feature in the sidebar!",
        menstrualCycleUpdateToast: (show: boolean) => `Menstrual cycle tracking ${show ? 'enabled' : 'disabled'}!`,
        accountManagementTitle: "Account Management",
        cloudSaveTitle: "Save to the Cloud",
        cloudSaveDescription: "Create a free account to back up your data and access it from any device.",
        createAccountButton: "Create Account",
        loginButton: "Login",
        cloudAccountTitle: "Cloud Account Management",
        cloudAccountDescription: "Manage your cloud-saved data and account status.",
        logoutLocalButton: "Logout and Save to Local",
        logoutLocalDescription: "This will save a copy of your cloud data to this device and log you out. Your cloud data will NOT be deleted.",
        deleteAccountButton: "Delete Cloud Account",
        deleteAccountDescription: "This will first save all your data to this device, then permanently delete your account and all associated data from the cloud.",
        deleteAlertTitle: "Are you sure?",
        deleteAlertDescription: "This action is irreversible. All your data will be permanently removed from our servers. A local copy will be saved to this device before deletion.",
        logoutAlertDescription: "This will log you out and switch to local mode. Your cloud data will remain safe.",
        goLocalSuccessToast: "Switched to Local Mode!",
        goLocalErrorToast: "Could not switch to local mode. Please try again.",
        deleteSuccessToast: "Account Deleted!",
        deleteSuccessDescription: "Your cloud account has been deleted. Your data has been saved locally.",
        deleteErrorToast: "Deletion Failed",
        deleteErrorDescription: "Could not delete your account. Please try again."
    },
    es: {
        pageTitle: "Perfil y Configuración",
        pageDescription: "Gestiona la configuración y las preferencias de tu cuenta.",
        profileTab: "Perfil",
        preferencesTab: "Preferencias",
        personalInfoTitle: "Información Personal",
        personalInfoDescription: "Los cambios en tu nombre y foto se guardan automáticamente.",
        profilePictureLabel: "Foto de Perfil",
        nameLabel: "Nombre de Usuario",
        uploadButton: "Subir Foto",
        picUpdateToast: "¡Foto de perfil actualizada automáticamente!",
        nameUpdateToast: "¡Nombre actualizado automáticamente!",
        preferencesTitle: "Preferencias",
        preferencesDescription: "Personaliza tu experiencia en la aplicación.",
        darkModeLabel: "Modo Oscuro/Claro",
        darkModeDescription: "Alterna entre el tema oscuro y claro.",
        eyeSaverModeLabel: "Modo Protector de Ojos",
        eyeSaverModeDescription: "Reduce la luz azul y el brillo para una visualización cómoda.",
        eyeSaverUpdateToast: (show: boolean) => `¡Modo Protector de Ojos ${show ? 'activado' : 'desactivado'}!`,
        colorThemeLabel: "Tema de Color",
        colorThemeDescription: "Elige una paleta de colores que te inspire.",
        manageColorsButton: "Gestionar Colores",
        languageLabel: "Idioma",
        languageDescription: "Elige tu idioma preferido para la interfaz de la aplicación.",
        motivationalQuotesLabel: "Citas Motivacionales",
        motivationalQuotesDescription: "Elige con qué frecuencia quieres ver una nueva cita motivacional en tu panel.",
        quoteFreqDaily: "Cambiar diariamente",
        quoteFreqParts: "Cambiar mañana, tarde y noche",
        quoteFreqEvery: "Cambiar cada vez que entras en la aplicación",
        showNewQuoteButtonLabel: "Mostrar Botón \"Nueva Cita\"",
        showNewQuoteButtonDescription: "Muestra un botón en el panel para actualizar manualmente la cita.",
        manageQuotesLabel: "Gestiona Tus Citas",
        manageQuotesDescription: "Añade, edita o elimina tus citas motivacionales personales en el Baúl de Citas.",
        openQuoteVaultButton: "Abrir Baúl de Citas",
        freqUpdateToast: "¡Frecuencia de citas actualizada!",
        showButtonToast: (show: boolean) => `¡Botón de Nueva Cita ${show ? 'activado' : 'desactivado'}!`,
        themeUpdateToast: "¡Tema actualizado!",
        langUpdateToast: "¡Idioma actualizado!",
        dataPreferences: "Preferencias de Datos",
        showMetadataEditorLabel: "Mostrar editor de metadatos",
        showMetadataEditorDescription: "Muestra un campo para establecer manually la fecha y hora de una entrada.",
        metadataUpdateToast: (show: boolean) => `¡Editor de metadatos ${show ? 'activado' : 'desactivado'}!`,
        featurePreferences: "Preferencias de Funciones",
        showMenstrualCycleLabel: "Mostrar seguimiento del ciclo menstrual",
        showMenstrualCycleDescription: "¡Muestra la función de seguimiento del ciclo menstrual en la barra lateral!",
        menstrualCycleUpdateToast: (show: boolean) => `¡Seguimiento del ciclo menstrual ${show ? 'activado' : 'desactivado'}!`,
        accountManagementTitle: "Gestión de Cuenta",
        cloudSaveTitle: "Guarda tus Datos en la Nuve",
        cloudSaveDescription: "Crea una cuenta gratuita o inicia sesión para hacer una copia de seguridad de tus datos y acceder a ellos desde cualquier dispositivo.",
        createAccountButton: "Crear Cuenta",
        loginButton: "Iniciar Sesión",
        cloudAccountTitle: "Gestión de Cuenta en la Nube",
        cloudAccountDescription: "Gestiona el estado de tu cuenta y tus datos guardados en la nube.",
        logoutLocalButton: "Cerrar Sesión y Guardar en Local",
        logoutLocalDescription: "Esto guardará una copia de tus datos de la nube en este dispositivo y cerrará tu sesión. Tus datos en la nube NO se eliminarán.",
        deleteAccountButton: "Eliminar Cuenta de la Nube",
        deleteAccountDescription: "Esto primero guardará todos tus datos en este dispositivo, luego eliminará permanentemente tu cuenta y todos los datos asociados de la nube.",
        deleteAlertTitle: "¿Estás seguro?",
        deleteAlertDescription: "Esta acción es irreversible. Todos tus datos serán eliminados permanentemente de nuestros servidores. Se guardará una copia local en este dispositivo antes de la eliminación.",
        logoutAlertDescription: "Esto cerrará tu sesión y cambiará al modo local. Tus datos en la nube permanecerán seguros.",
        goLocalSuccessToast: "¡Cambiado a Modo Local!",
        goLocalErrorToast: "No se pudo cambiar a modo local. Por favor, inténtalo de nuevo.",
        deleteSuccessToast: "¡Cuenta Eliminada!",
        deleteSuccessDescription: "Tu cuenta en la nube ha sido eliminada. Tus datos han sido guardados localmente.",
        deleteErrorToast: "Fallo al Eliminar",
        deleteErrorDescription: "No se pudo eliminar tu cuenta. Por favor, inténtalo de nuevo."
    },
    pt: {
        pageTitle: "Perfil e Configurações",
        pageDescription: "Gerencie as configurações e preferências da sua conta.",
        profileTab: "Perfil",
        preferencesTab: "Preferências",
        personalInfoTitle: "Informações Pessoais",
        personalInfoDescription: "As alterações ao seu nome e foto são guardadas automaticamente.",
        profilePictureLabel: "Foto de Perfil",
        nameLabel: "Nome de Exibição",
        uploadButton: "Carregar Foto",
        picUpdateToast: "Foto de perfil atualizada automaticamente!",
        nameUpdateToast: "Nome atualizado automaticamente!",
        preferencesTitle: "Preferências",
        preferencesDescription: "Personalize sua experiência no aplicativo.",
        darkModeLabel: "Modo Escuro/Claro",
        darkModeDescription: "Alterne entre o tema escuro e claro.",
        eyeSaverModeLabel: "Modo de Proteção Ocular",
        eyeSaverModeDescription: "Reduz a luz azul e o brilho para uma visualização confortável.",
        eyeSaverUpdateToast: (show: boolean) => `Modo de Proteção Ocular ${show ? 'ativado' : 'desativado'}!`,
        colorThemeLabel: "Tema de Cor",
        colorThemeDescription: "Escolha uma paleta de cores que te inspire.",
        manageColorsButton: "Gerenciar Cores",
        languageLabel: "Idioma",
        languageDescription: "Escolha o seu idioma preferido para a interface da aplicação.",
        motivationalQuotesLabel: "Citações Motivacionais",
        motivationalQuotesDescription: "Escolha com que frequência você quer ver uma nova citação motivacional no seu painel.",
        quoteFreqDaily: "Mudar diariamente",
        quoteFreqParts: "Mudar de manhã, à tarde e à noite",
        quoteFreqEvery: "Mudar cada vez que você entra no aplicativo",
        showNewQuoteButtonLabel: "Mostrar Botão \"Nova Citação\"",
        showNewQuoteButtonDescription: "Exibe um botão no painel para atualizar manually a citação.",
        manageQuotesLabel: "Gerencie Suas Citações",
        manageQuotesDescription: "Adicione, edite ou remova suas citações motivacionais pessoais no Cofre de Citações.",
        openQuoteVaultButton: "Abrir Cofre de Citações",
        freqUpdateToast: "Frequência de citações atualizada!",
        showButtonToast: (show: boolean) => `Botão de Nova Citação ${show ? 'ativado' : 'desativado'}!`,
        themeUpdateToast: "Tema atualizado!",
        langUpdateToast: "Idioma atualizado!",
        dataPreferences: "Preferências de Dados",
        showMetadataEditorLabel: "Mostrar editor de metadados",
        showMetadataEditorDescription: "Exibe um campo para definir manualmente a data e a hora de uma entrada.",
        metadataUpdateToast: (show: boolean) => `Editor de metadados ${show ? 'ativado' : 'desativado'}!`,
        featurePreferences: "Preferências de Funcionalidades",
        showMenstrualCycleLabel: "Mostrar acompanhamento do ciclo menstrual",
        showMenstrualCycleDescription: "Exibe a funcionalidade de acompanhamento do ciclo menstrual na barra lateral!",
        menstrualCycleUpdateToast: (show: boolean) => `Acompanhamento do ciclo menstrual ${show ? 'ativado' : 'desativado'}!`,
        accountManagementTitle: "Gerenciamento da Conta",
        cloudSaveTitle: "Salve seus Dados na Nuvem",
        cloudSaveDescription: "Crie uma conta gratuita ou faça login para fazer backup de seus dados e acessá-los de qualquer dispositivo.",
        createAccountButton: "Crear Conta",
        loginButton: "Entrar",
        cloudAccountTitle: "Gerenciamento de Conta na Nuvem",
        cloudAccountDescription: "Gerencie o status da sua conta e seus dados salvos na nuvem.",
        logoutLocalButton: "Sair e Salvar no Local",
        logoutLocalDescription: "Isso salvará uma cópia dos seus dados da nuvem neste dispositivo e fará logout. Seus dados na nuvem NÃO serão excluídos.",
        deleteAccountButton: "Excluir Conta da Nuvem",
        deleteAccountDescription: "Isso primeiro salvará todos os seus dados neste dispositivo e, em seguida, excluirá permanentemente sua conta e todos os dados associados da nuvem.",
        deleteAlertTitle: "Você tem certeza?",
        deleteAlertDescription: "Esta ação é irreversível. Todos os seus dados serão removidos permanentemente de nossos servidores. Uma cópia local será salva neste dispositivo antes da exclusão.",
        logoutAlertDescription: "Isso fará logout e mudará para o modo local. Seus dados na nuvem permanecerão seguros.",
        goLocalSuccessToast: "Mudou para o Modo Local!",
        goLocalErrorToast: "Não foi possível mudar para o modo local. Por favor, tente novamente.",
        deleteSuccessToast: "Conta Excluída!",
        deleteSuccessDescription: "Sua conta na nuvem foi excluída. Tus datos han sido guardados localmente.",
        deleteErrorToast: "Falha na Exclusão",
        deleteErrorDescription: "Não foi possível excluir sua conta. Por favor, tente novamente."
    }
};

const dataKeys = [
    'weightData', 'glucoseData', 'bpData', 'sleepData', 'menstrualData', 'foodAnalysisHistory', 'userMotivationalQuotes', 'preferences'
];

export default function ProfilePage() {
    const searchParams = useSearchParams();
    const tab = searchParams.get('tab');
    const [activeTab, setActiveTab] = useState(tab || 'profile');

    const [name, setName] = useState("Alex Doe");
    const [email, setEmail] = useState("youremail@example.com");
    const [profilePicture, setProfilePicture] = useState("https://placehold.co/96x96.png");
    const [colorThemes, setColorThemes] = useState(defaultColorThemes);
    const { toast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [user, setUser] = useState<IUser | null>(getCurrentUser());
    const { preferences, setPreferences, isMounted } = useDashboardPage();
    const t = preferences.lang ? content[preferences.lang] : content['en'];
    const router = useRouter();

    useEffect(() => {
        if (tab) {
            setActiveTab(tab);
        }
    }, [tab]);

    const updateUserState = useCallback(async (currentUser: IUser | null) => {
        setUser(currentUser);
        if (currentUser) {
            setName(currentUser.displayName || "Cloud User");
            setEmail(currentUser.email || "no-email@example.com");
            setProfilePicture(preferences.profilePicture || currentUser.photoURL || "https://placehold.co/96x96.png");
            setColorThemes(preferences.colorThemes || defaultColorThemes);

        } else {
            const savedName = localStorage.getItem('userName') || "Local User";
            setName(savedName);
            setEmail("You are in local mode");
            setProfilePicture(localStorage.getItem('userProfilePicture') || "https://placehold.co/96x96.png");
            const savedColorThemes = localStorage.getItem('colorThemes');
            setColorThemes(savedColorThemes ? JSON.parse(savedColorThemes) : defaultColorThemes);
        }
    }, [preferences.profilePicture, preferences.colorThemes]);
    
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(async (currentUser) => {
            await updateUserState(currentUser);

            if (currentUser) {
                const localDataExists = dataKeys.some(key => localStorage.getItem(key) !== null);

                if (localDataExists) {
                    for (const key of dataKeys) {
                        const localDataRaw = localStorage.getItem(key);
                        if (localDataRaw) {
                            try {
                                const localData = JSON.parse(localDataRaw);
                                 const firestoreData = await getCollectionData<any[]>('users', currentUser.uid, key);
                                 const mergedData = [...(firestoreData || []), ...localData];
                                 const uniqueData = Array.from(new Set(mergedData.map(d => d.createdAt || d.name || d.id))).map(id => {
                                    return mergedData.findLast(d => (d.createdAt || d.name || d.id) === id);
                                 });
                                 await setCollectionData('users', currentUser.uid, key, uniqueData);
                                localStorage.removeItem(key);
                            } catch (e) {
                                console.error(`Failed to parse or migrate ${key}:`, e);
                            }
                        }
                    }
                    
                    const localLang = localStorage.getItem('lang');
                    const localName = localStorage.getItem('userName');
                    const localPic = localStorage.getItem('userProfilePicture');

                    if (localName && !currentUser.displayName) {
                        await updateProfile({ displayName: localName });
                    }
                     
                    const currentPrefsArray = await getCollectionData<UserPreferences>('users', currentUser.uid, 'preferences');
                    const currentPrefs: Partial<UserPreferences> = currentPrefsArray?.[0] || {};
                    let prefsToUpdate: Partial<UserPreferences> = {};
                    if(localLang) prefsToUpdate.lang = localLang as 'en' | 'es' | 'pt';
                    if(localPic && !currentPrefs.profilePicture) prefsToUpdate.profilePicture = localPic;

                    if (Object.keys(prefsToUpdate).length > 0) {
                        setPreferences({ ...prefsToUpdate });
                    }
                    
                    localStorage.removeItem('lang');
                    localStorage.removeItem('userName');
                    localStorage.removeItem('userProfilePicture');
                    localStorage.removeItem('localUser');
                    window.location.reload();
                }
            }
        });

        return () => unsubscribe();
    }, [updateUserState, setPreferences]);
        
    const handlePictureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => {
                const newPicture = reader.result as string;
                setProfilePicture(newPicture);
                setPreferences({ profilePicture: newPicture });
                toast({ title: t.picUpdateToast });
                window.dispatchEvent(new CustomEvent('profile_updated'));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleShowMetadataChange = (checked: boolean) => {
        setPreferences({ showMetadataEditor: checked });
        toast({ title: t.metadataUpdateToast(checked) });
    }

    const handleShowMenstrualCycleChange = (checked: boolean) => {
        setPreferences({ showMenstrualCycle: checked });
        toast({ title: t.menstrualCycleUpdateToast(checked) });
    }
    
    const handleEyeSaverChange = (checked: boolean) => {
        setPreferences({ isEyeSaverMode: checked });
        toast({ title: t.eyeSaverUpdateToast(checked) });
    }

    const handleThemeChange = (themeClass: string) => {
        setPreferences({ colorTheme: themeClass });
        toast({ title: t.themeUpdateToast});
    }

    const handleLanguageChange = (value: 'en' | 'es' | 'pt') => {
        setPreferences({ lang: value });
        const newLangContent = content[value] || content['en'];
        toast({ title: newLangContent.langUpdateToast });
    };

    const handleNameChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        setName(e.target.value);
    }
    
    const handleNameBlur = async () => {
        const currentUser = getCurrentUser();
        if (currentUser) {
            try {
                if (currentUser.displayName !== name) {
                    await updateProfile({ displayName: name });
                    toast({ title: t.nameUpdateToast });
                }
            } catch (error) {
                console.error(error);
            }
        } else {
            localStorage.setItem('userName', name);
            toast({ title: t.nameUpdateToast });
        }
        window.dispatchEvent(new CustomEvent('profile_updated'));
    }

    const backupCloudDataToLocal = async (currentUser: IUser) => {
        try {
            for (const key of dataKeys) {
                 const data = await getCollectionData<any>('users', currentUser.uid, key);
                 if (data) {
                    localStorage.setItem(key, JSON.stringify(data));
                 }
            }
            const prefs = preferences;
            if (prefs?.lang) localStorage.setItem('lang', prefs.lang);
            if (currentUser.displayName) localStorage.setItem('userName', currentUser.displayName);
            if (prefs?.profilePicture) localStorage.setItem('userProfilePicture', prefs.profilePicture);

            return true;
        } catch (error) {
            console.error("Data backup failed:", error);
            return false;
        }
    }

    const handleGoLocal = async () => {
        if (!user) return;
        const backupSuccess = await backupCloudDataToLocal(user);
        if (backupSuccess) {
            const savedUsersRaw = localStorage.getItem('savedCloudUsers');
            let savedUsers = savedUsersRaw ? JSON.parse(savedUsersRaw) : [];
            const userProfile = { id: user.uid, name: user.displayName || 'Cloud User', photoURL: user.photoURL || '', isLocal: false };
            if (!savedUsers.find((u: any) => u.id === user.uid)) {
                savedUsers.push(userProfile);
            }
            localStorage.setItem('savedCloudUsers', JSON.stringify(savedUsers));

            await signOut();
            updateUserState(null);
            toast({ title: t.goLocalSuccessToast });
            router.push('/');
        } else {
             toast({ title: t.goLocalErrorToast, variant: 'destructive' });
        }
    }
    
    const handleDeleteAccount = async () => {
        if (!user) return;
        const backupSuccess = await backupCloudDataToLocal(user);
        if (!backupSuccess) {
            toast({ title: t.deleteErrorToast, description: "Could not back up data before deletion.", variant: 'destructive' });
            return;
        }
        
        try {
            const userId = user.uid;
            for (const key of dataKeys) {
                try {
                    await deleteCollectionData('users', userId, key);
                } catch (error) {
                    // Ignore if doc doesn't exist
                }
            }
            await deleteUser();
            
            const savedUsersRaw = localStorage.getItem('savedCloudUsers');
            if (savedUsersRaw) {
                let savedUsers = JSON.parse(savedUsersRaw);
                savedUsers = savedUsers.filter((u: any) => u.id !== userId);
                localStorage.setItem('savedCloudUsers', JSON.stringify(savedUsers));
            }

            updateUserState(null);
            toast({ title: t.deleteSuccessToast, description: t.deleteSuccessDescription });
            router.push('/');
        } catch (error) {
            console.error("Account deletion failed:", error);
            toast({ title: t.deleteErrorToast, description: t.deleteErrorDescription, variant: 'destructive' });
        }
    }


    if (!isMounted) {
        return null;
    }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline tracking-tight">
          {t.pageTitle}
        </h1>
        <p className="text-muted-foreground">
          {t.pageDescription}
        </p>
      </div>
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="profile">{t.profileTab}</TabsTrigger>
          <TabsTrigger value="preferences">{t.preferencesTab}</TabsTrigger>
        </TabsList>
        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-2xl">{t.personalInfoTitle}</CardTitle>
              <CardDescription>
                {t.personalInfoDescription}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-wrap items-center gap-6">
                <Avatar className="h-24 w-24 shrink-0">
                  <AvatarImage src={profilePicture} alt="User avatar" />
                  <AvatarFallback>{name.substring(0,2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="space-y-2 w-full flex-grow">
                    <Label>{t.profilePictureLabel}</Label>
                    <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="w-full sm:w-auto h-auto whitespace-normal">
                        <Upload className="mr-2 h-4 w-4" />
                        {t.uploadButton}
                    </Button>
                    <Input id="picture" type="file" onChange={handlePictureUpload} accept="image/*" className="hidden" ref={fileInputRef}/>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">{t.nameLabel}</Label>
                <Input id="name" value={name} onChange={handleNameChange} onBlur={handleNameBlur}/>
              </div>
              {user && (
                <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" value={email} disabled />
                </div>
              )}
            </CardContent>
          </Card>

          <Separator className="my-6" />

           <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">{t.accountManagementTitle}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    {!user ? (
                        <div>
                            <h3 className="font-semibold text-lg">{t.cloudSaveTitle}</h3>
                            <p className="text-muted-foreground mt-1 mb-4">{t.cloudSaveDescription}</p>
                            <div className="flex flex-col sm:flex-row gap-2">
                                <Button asChild className="h-auto whitespace-normal">
                                    <Link href="/signup"><UserPlus className="mr-2 h-4 w-4"/>{t.createAccountButton}</Link>
                                </Button>
                                <Button variant="secondary" asChild className="h-auto whitespace-normal">
                                    <Link href="/login"><LogOut className="mr-2 h-4 w-4"/>{t.loginButton}</Link>
                                </Button>
                            </div>
                        </div>
                    ) : (
                         <div>
                            <h3 className="font-semibold text-lg">{t.cloudAccountTitle}</h3>
                            <p className="text-muted-foreground mt-1">{t.cloudAccountDescription}</p>
                            <div className="mt-4 rounded-lg border p-4 space-y-4">
                                <div>
                                    <h4 className="font-medium">{t.logoutLocalButton}</h4>
                                    <p className="text-sm text-muted-foreground mt-1">{t.logoutLocalDescription}</p>
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <Button variant="outline" className="mt-2 whitespace-normal h-auto"><LogOut className="mr-2 h-4 w-4"/>{t.logoutLocalButton.split(' and ')[0]}</Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader>
                                                <AlertDialogTitle>{t.deleteAlertTitle}</AlertDialogTitle>
                                                <AlertDialogDescription>{t.logoutAlertDescription}</AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction onClick={handleGoLocal}>Continue</AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </div>
                                <Separator/>
                                <div>
                                     <h4 className="font-medium">{t.deleteAccountButton}</h4>
                                    <p className="text-sm text-muted-foreground mt-1">{t.deleteAccountDescription}</p>
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <Button variant="destructive" className="mt-2 whitespace-normal h-auto"><Trash2 className="mr-2 h-4 w-4"/>{t.deleteAccountButton.split(' ')[0]}</Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader>
                                                <AlertDialogTitle>{t.deleteAlertTitle}</AlertDialogTitle>
                                                <AlertDialogDescription>{t.deleteAlertDescription}</AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction onClick={handleDeleteAccount} className={cn(buttonVariants({ variant: "destructive" }))}>Delete Account</AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </div>
                            </div>
                        </div>
                    )}
                </CardContent>
           </Card>


        </TabsContent>
        <TabsContent value="preferences">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-2xl">{t.preferencesTitle}</CardTitle>
              <CardDescription>
                {t.preferencesDescription}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                  <div>
                    <Label className="font-semibold">{t.darkModeLabel}</Label>
                    <p className="text-sm text-muted-foreground">{t.darkModeDescription}</p>
                  </div>
                  <ThemeToggle />
              </div>
               <Separator />
               <div className="flex items-center justify-between">
                  <div>
                    <Label className="font-semibold flex items-center gap-2"><Eye className="h-4 w-4" />{t.eyeSaverModeLabel}</Label>
                    <p className="text-sm text-muted-foreground">{t.eyeSaverModeDescription}</p>
                  </div>
                   <Switch
                        checked={preferences.isEyeSaverMode}
                        onCheckedChange={handleEyeSaverChange}
                    />
              </div>
               <Separator />
               <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <Label className="font-semibold">{t.colorThemeLabel}</Label>
                            <p className="text-sm text-muted-foreground">
                                {t.colorThemeDescription}
                            </p>
                        </div>
                    </div>
                    <div className="grid grid-cols-5 sm:grid-cols-7 md:grid-cols-10 gap-2">
                        {colorThemes.slice(0, 10).map((ct) => (
                            <div key={ct.class} className="space-y-2 flex flex-col items-center">
                                <button
                                    onClick={() => handleThemeChange(ct.class)}
                                    className={cn(
                                        "h-12 w-12 rounded-full border-2 flex items-center justify-center transition-all duration-200",
                                        preferences.colorTheme === ct.class ? "border-primary ring-2 ring-ring scale-110" : "border-transparent"
                                    )}
                                    style={{ backgroundColor: ct.primary }}
                                    aria-label={`Select ${ct.name} theme`}
                                >
                                    {preferences.colorTheme === ct.class && <Check className="h-6 w-6 text-primary-foreground" />}
                                </button>
                                <p className="text-xs font-medium text-center truncate w-full">{ct.name}</p>
                            </div>
                        ))}
                    </div>
                     <Button asChild variant="outline" className="h-auto whitespace-normal">
                        <Link href="/dashboard/colors">
                            <Palette className="mr-2 h-4 w-4" />
                            {t.manageColorsButton}
                        </Link>
                    </Button>
               </div>
              <Separator />
              <div className="space-y-2">
                <Label>{t.languageLabel}</Label>
                 <Select value={preferences.lang} onValueChange={(v) => handleLanguageChange(v as 'en' | 'es' | 'pt')}>
                    <SelectTrigger className="w-full sm:w-[180px]">
                        <SelectValue placeholder="Select language" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="en">English</SelectItem>
                        <SelectItem value="es">Español</SelectItem>
                        <SelectItem value="pt">Português</SelectItem>
                    </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground">{t.languageDescription}</p>
              </div>
              <Separator />
               <div>
                <Label className="text-base font-semibold">{t.motivationalQuotesLabel}</Label>
                <div className="space-y-4 mt-2">
                    <p className="text-sm text-muted-foreground">
                        {t.motivationalQuotesDescription}
                    </p>
                    <RadioGroup value={preferences.quoteFrequency} onValueChange={(value) => setPreferences({ quoteFrequency: value })}>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="daily" id="r1" />
                            <Label htmlFor="r1">{t.quoteFreqDaily}</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="parts-of-day" id="r2" />
                            <Label htmlFor="r2">{t.quoteFreqParts}</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="every-time" id="r3" />
                            <Label htmlFor="r3">{t.quoteFreqEvery}</Label>
                        </div>
                    </RadioGroup>
                </div>
                 <div className="space-y-4 mt-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <Label className="font-semibold">{t.showNewQuoteButtonLabel}</Label>
                            <p className="text-sm text-muted-foreground">
                                {t.showNewQuoteButtonDescription}
                            </p>
                        </div>
                        <Switch
                            checked={preferences.showNewQuoteButton}
                            onCheckedChange={(checked) => setPreferences({ showNewQuoteButton: checked })}
                        />
                    </div>
                </div>
                <div className="space-y-4 mt-6">
                    <Label className="font-semibold">{t.manageQuotesLabel}</Label>
                     <p className="text-sm text-muted-foreground">
                        {t.manageQuotesDescription}
                    </p>
                     <Button asChild variant="outline" className="h-auto whitespace-normal">
                        <Link href="/dashboard/quotes">
                            <BookMarked className="mr-2 h-4 w-4" />
                            {t.openQuoteVaultButton}
                        </Link>
                    </Button>
                </div>
               </div>
               <Separator />
                 <div>
                    <Label className="text-base font-semibold">{t.featurePreferences}</Label>
                     <div className="space-y-4 mt-2">
                        <div className="flex items-center justify-between">
                            <div>
                                <Label className="font-semibold flex items-center gap-2"><HeartHandshake className="h-4 w-4" />{t.showMenstrualCycleLabel}</Label>
                                <p className="text-sm text-muted-foreground mt-1">
                                    {t.showMenstrualCycleDescription}
                                </p>
                            </div>
                            <Switch
                                checked={preferences.showMenstrualCycle}
                                onCheckedChange={handleShowMenstrualCycleChange}
                            />
                        </div>
                    </div>
               </div>
               <Separator />
               <div>
                    <Label className="text-base font-semibold">{t.dataPreferences}</Label>
                     <div className="space-y-4 mt-2">
                        <div className="flex items-center justify-between">
                            <div>
                                <Label className="font-semibold flex items-center gap-2"><Database className="h-4 w-4" />{t.showMetadataEditorLabel}</Label>
                                <p className="text-sm text-muted-foreground mt-1">
                                    {t.showMetadataEditorDescription}
                                </p>
                            </div>
                            <Switch
                                checked={preferences.showMetadataEditor}
                                onCheckedChange={handleShowMetadataChange}
                            />
                        </div>
                    </div>
               </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
