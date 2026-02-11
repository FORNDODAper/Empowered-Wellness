
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, PlusCircle, Palette, Check, Wand2, Pencil, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { onAuthStateChanged, type IUser } from '@/lib/firebase/auth-wrapper';
import { cn } from '@/lib/utils';
import { useDashboardPage } from '@/hooks/use-dashboard-page';
import { useRouter } from 'next/navigation';

const content = {
  en: {
    title: "Your Color Vault",
    description: "Select, create, and manage your color themes. Changes are saved automatically.",
    themesCount: (count: number) => `Your Themes (${count}/100)`,
    addCustomTheme: "Add Custom Theme",
    createDialogTitle: "Create a New Theme",
    createDialogDescription: "Give your new theme a name and pick a primary HSL color. We'll generate the rest.",
    editDialogTitle: "Edit Theme",
    editDialogDescription: "Update the name or primary HSL color for this theme.",
    themeNameLabel: "Theme Name",
    themeNamePlaceholder: "e.g. Ocean Blue",
    primaryColorLabel: "Primary Color (HSL)",
    primaryColorPlaceholder: "hsl(258, 90%, 77%)",
    createThemeButton: "Create Theme",
    updateThemeButton: "Save Changes",
    cardDescription: "Click a theme to activate it. Add, edit, or remove themes as you like.",
    deleteDialogTitle: "Are you sure?",
    deleteDialogDescription: (name: string) => `This will permanently delete the \"${name}\" theme. This action cannot be undone.`,
    deleteDialogCancel: "Cancel",
    deleteDialogAction: "Delete",
    loading: "Loading your color themes...",
    themeNameEmptyToast: "Theme name cannot be empty.",
    themeLimitToast: "Color vault is full",
    themeLimitDescription: "You can have a maximum of 100 themes.",
    customThemeAddedToast: "Custom theme added!",
    cannotDeleteLastThemeToast: "Cannot delete the last theme.",
    themeRemovedToast: "Theme removed!",
    themeUpdatedToast: "Theme updated!",
    backToPreferences: "Back to Preferences",
  },
  es: {
    title: "Tu Baúl de Colores",
    description: "Selecciona, crea y gestiona tus temas de color. Los cambios se guardan automáticamente.",
    themesCount: (count: number) => `Tus Temas (${count}/100)`,
    addCustomTheme: "Añadir Tema Personalizado",
    createDialogTitle: "Crear un Nuevo Tema",
    createDialogDescription: "Dale un nombre a tu nuevo tema y elige un color HSL primario. Nosotros generaremos el resto.",
    editDialogTitle: "Editar Tema",
    editDialogDescription: "Actualiza el nombre o el color HSL primario para este tema.",
    themeNameLabel: "Nombre del Tema",
    themeNamePlaceholder: "p. ej. Azul Océano",
    primaryColorLabel: "Color Primario (HSL)",
    primaryColorPlaceholder: "hsl(258, 90%, 77%)",
    createThemeButton: "Crear Tema",
    updateThemeButton: "Guardar Cambios",
    cardDescription: "Haz clic en un tema para activarlo. Añade, edita o elimina temas como desees.",
    deleteDialogTitle: "¿Estás seguro?",
    deleteDialogDescription: (name: string) => `Esto eliminará permanentemente el tema \"${name}\". Esta acción no se puede deshacer.`,
    deleteDialogCancel: "Cancelar",
    deleteDialogAction: "Eliminar",
    loading: "Cargando tus temas de color...",
    themeNameEmptyToast: "El nombre del tema no puede estar vacío.",
    themeLimitToast: "El baúl de colores está lleno",
    themeLimitDescription: "Puedes tener un máximo de 100 temas.",
    customThemeAddedToast: "¡Tema personalizado añadido!",
    cannotDeleteLastThemeToast: "No se puede eliminar el último tema.",
    themeRemovedToast: "¡Tema eliminado!",
    themeUpdatedToast: "¡Tema actualizado!",
    backToPreferences: "Volver a Preferencias",
  },
  pt: {
    title: "Seu Cofre de Cores",
    description: "Selecione, crie e gerencie seus temas de cores. As alterações são salvas automaticamente.",
    themesCount: (count: number) => `Seus Temas (${count}/100)`,
    addCustomTheme: "Adicionar Tema Personalizado",
    createDialogTitle: "Criar um Novo Tema",
    createDialogDescription: "Dê um nome ao seu novo tema e escolha uma cor HSL primária. Nós geraremos o resto.",
    editDialogTitle: "Editar Tema",
    editDialogDescription: "Atualize o nome ou a cor HSL primária para este tema.",
    themeNameLabel: "Nome do Tema",
    themeNamePlaceholder: "ex. Azul Oceano",
    primaryColorLabel: "Cor Primária (HSL)",
    primaryColorPlaceholder: "hsl(258, 90%, 77%)",
    createThemeButton: "Criar Tema",
    updateThemeButton: "Salvar Alterações",
    cardDescription: "Clique em um tema para ativá-lo. Adicione ou remova temas como desejar.",
    deleteDialogTitle: "Você tem certeza?",
    deleteDialogDescription: (name: string) => `Isso excluirá permanentemente o tema \"${name}\". Esta ação não pode ser desfeita.`,
    deleteDialogCancel: "Cancelar",
    deleteDialogAction: "Excluir",
    loading: "Carregando seus temas de cores...",
    themeNameEmptyToast: "O nome do tema não pode estar vazio.",
    themeLimitToast: "O cofre de cores está cheio",
    themeLimitDescription: "Você pode ter no máximo 100 temas.",
    customThemeAddedToast: "Tema personalizado adicionado!",
    cannotDeleteLastThemeToast: "Não é possível excluir o último tema.",
    themeRemovedToast: "Tema removido!",
    themeUpdatedToast: "Tema atualizado!",
    backToPreferences: "Voltar às Preferências",
  }
};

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

function parseHsl(hslString: string): { h: number; s: number; l: number } | null {
  const hslRegex = /hsl\(\s*(\d+)\s*,\s*(\d+)%\s*,\s*(\d+)%\s*\)/;
  const match = hslString.match(hslRegex);
  if (match) {
    return {
      h: parseInt(match[1]),
      s: parseInt(match[2]),
      l: parseInt(match[3]),
    };
  }
  return null;
}

function generateThemeClass(primaryHsl: string, name: string): { class: string; css: string } {
    const hsl = parseHsl(primaryHsl);
    if (!hsl) {
        return { class: '', css: '' };
    }

    const className = `theme-custom-${name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`;
    
    const primaryLight = `${hsl.h} ${hsl.s}% ${hsl.l}%`;
    const primaryDark = `${hsl.h} ${hsl.s}% ${Math.min(100, hsl.l + 3)}%`;

    const backgroundLight = `${hsl.h} ${Math.max(0, hsl.s - 40)}% 98%`;
    const accentLight = `${hsl.h} ${Math.max(0, hsl.s - 30)}% 95%`;
    const foregroundLight = `${hsl.h} 90% 5%`;
    const ringLight = `${hsl.h} ${hsl.s}% ${hsl.l}%`;
    
    const backgroundDark = `${hsl.h} 10% 8%`;
    const accentDark = `${hsl.h} 10% 15%`;
    const foregroundDark = `0 0% 98%`;
    const primaryForegroundDark = `${hsl.h} 10% 15%`;
    const ringDark = `${hsl.h} ${hsl.s}% ${Math.min(100, hsl.l + 10)}%`;

    const css = `
      .${className} {
        --background: ${backgroundLight};
        --foreground: ${foregroundLight};
        --primary: ${primaryLight};
        --primary-foreground: ${foregroundLight};
        --accent: ${accentLight};
        --card: hsl(0 0% 100%);
        --ring: ${ringLight};
      }
      .dark .${className} {
        --background: ${backgroundDark};
        --foreground: ${foregroundDark};
        --primary: ${primaryDark};
        --primary-foreground: ${primaryForegroundDark};
        --accent: ${accentDark};
        --card: ${backgroundDark};
        --ring: ${ringDark};
      }
    `;

    return { class: className, css };
}

export default function ColorVaultPage() {
    const [themes, setThemes] = useState<ColorTheme[]>(defaultColorThemes);
    const [user, setUser] = useState<IUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isDialogOpen, setDialogOpen] = useState(false);
    const [editingTheme, setEditingTheme] = useState<ColorTheme | null>(null);
    const [themeName, setThemeName] = useState('');
    const [themeColor, setThemeColor] = useState('hsl(258, 90%, 77%)');
    const router = useRouter();

    const { toast } = useToast();
    const { preferences, setPreferences, isMounted } = useDashboardPage();
    const t = preferences.lang ? content[preferences.lang] : content['en'];

    useEffect(() => {
      const unsubscribe = onAuthStateChanged((currentUser) => {
        setUser(currentUser);
        if (currentUser && preferences.colorThemes) {
          const allThemes = [...defaultColorThemes, ...preferences.colorThemes];
          // Filter out duplicate default themes if user has old data that saved them
          const uniqueThemes = allThemes.filter((theme, index, self) => 
              index === self.findIndex((t) => (t.name === theme.name && t.class === theme.class))
          );
          setThemes(uniqueThemes);
        }
        setIsLoading(false);
      });
      return () => unsubscribe();
    }, [preferences.colorThemes]);
    
    const saveThemes = useCallback(async (newThemes: ColorTheme[], newActiveThemeClass?: string) => {
        const customThemes = newThemes.filter(t => t.isCustom);
        const finalActiveTheme = newActiveThemeClass || preferences.colorTheme;
        
        setThemes(newThemes);
        setPreferences({ colorThemes: customThemes, colorTheme: finalActiveTheme });
    }, [preferences.colorTheme, setPreferences]);

    const resetDialog = () => {
        setDialogOpen(false);
        setEditingTheme(null);
        setThemeName('');
        setThemeColor('hsl(258, 90%, 77%)');
    }

    const handleOpenCreateDialog = () => {
        resetDialog();
        setDialogOpen(true);
    };

    const handleOpenEditDialog = (theme: ColorTheme) => {
        setEditingTheme(theme);
        setThemeName(theme.name);
        setThemeColor(theme.primary);
        setDialogOpen(true);
    };

    const handleSaveTheme = async () => {
        if (editingTheme) {
            handleUpdateTheme();
        } else {
            handleAddTheme();
        }
    }

    const handleAddTheme = async () => {
        if (!themeName.trim()) {
            toast({ title: t.themeNameEmptyToast, variant: "destructive" });
            return;
        }
        if (themes.filter(t => t.isCustom).length >= 100) {
            toast({ title: t.themeLimitToast, description: t.themeLimitDescription, variant: "destructive" });
            return;
        }

        const { class: themeClass, css } = generateThemeClass(themeColor, themeName);
        
        const styleElement = document.createElement('style');
        styleElement.id = `style-${themeClass}`;
        styleElement.innerHTML = css;
        document.head.appendChild(styleElement);

        const newTheme: ColorTheme = {
          name: themeName,
          class: themeClass,
          primary: themeColor,
          isCustom: true,
        };
        const newThemes = [...themes, newTheme];
        await saveThemes(newThemes, themeClass);

        toast({ title: t.customThemeAddedToast });
        resetDialog();
    };
    
    const handleUpdateTheme = async () => {
        if (!editingTheme) return;

        if (!themeName.trim()) {
            toast({ title: t.themeNameEmptyToast, variant: "destructive" });
            return;
        }
        
        const isDefaultTheme = !editingTheme.isCustom;
        const colorChanged = editingTheme.primary !== themeColor;
        const nameChanged = editingTheme.name !== themeName;

        if (!colorChanged && !nameChanged) {
            resetDialog();
            return;
        }
        
        let newActiveThemeClass = preferences.colorTheme;
        
        const updatedThemes = themes.map(t => {
            if (t.class === editingTheme.class) {
                // If it's a default theme or the color changed, we must generate a new class and CSS
                if (isDefaultTheme || colorChanged) {
                    const { class: newThemeClass, css } = generateThemeClass(themeColor, themeName);

                    const styleElement = document.createElement('style');
                    styleElement.id = `style-${newThemeClass}`;
                    styleElement.innerHTML = css;
                    document.head.appendChild(styleElement);
                    
                    if (editingTheme.isCustom) {
                        const oldStyleElement = document.getElementById(`style-${editingTheme.class}`);
                        if (oldStyleElement) oldStyleElement.remove();
                    }

                    if (preferences.colorTheme === editingTheme.class) {
                        newActiveThemeClass = newThemeClass;
                    }
                    
                    return { ...t, name: themeName, primary: themeColor, class: newThemeClass, isCustom: true };
                }
                
                // Only name changed on a custom theme, no need for new class/CSS
                return { ...t, name: themeName };
            }
            return t;
        });

        await saveThemes(updatedThemes, newActiveThemeClass);

        toast({ title: t.themeUpdatedToast });
        resetDialog();
    }

    const handleRemoveTheme = async (themeToRemove: ColorTheme) => {
        if (themes.length <= 1) {
            toast({ title: t.cannotDeleteLastThemeToast, variant: "destructive" });
            return;
        }
        
        const newThemes = themes.filter(t => t.class !== themeToRemove.class);
        
        let newActiveTheme = preferences.colorTheme;
        if (preferences.colorTheme === themeToRemove.class) {
            newActiveTheme = newThemes[0].class;
        }
        
        await saveThemes(newThemes, newActiveTheme);

        if (themeToRemove.isCustom) {
            const styleElement = document.getElementById(`style-${themeToRemove.class}`);
            if (styleElement) {
                styleElement.remove();
            }
        }

        toast({ title: t.themeRemovedToast });
    };

    const handleSelectTheme = (themeClass: string) => {
        setPreferences({ colorTheme: themeClass });
    }

    if (!isMounted) {
      return null;
    }
    
    if (isLoading) {
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold font-headline tracking-tight flex items-center gap-2">
                <Palette /> {t.title || "Your Color Vault"}
              </h1>
              <p className="text-muted-foreground">
                {t.loading || "Loading your color themes..."}
              </p>
            </div>
          </div>
        );
    }

  return (
    <div className="space-y-6">
       <Button variant="outline" onClick={() => router.push('/dashboard/profile?tab=preferences')} className="h-auto whitespace-normal">
        <ArrowLeft className="mr-2 h-4 w-4" />
        {t.backToPreferences}
      </Button>
      <style>
        {themes.filter(t => t.isCustom).map(theme => {
          const { css } = generateThemeClass(theme.primary, theme.name);
          return css;
        }).join('\n')}
      </style>
      <div>
        <h1 className="text-2xl font-bold font-headline tracking-tight flex items-center gap-2">
          <Palette /> {t.title}
        </h1>
        <p className="text-muted-foreground">
          {t.description}
        </p>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
        <Card>
            <CardHeader>
                <div className="flex flex-wrap justify-between items-center gap-4">
                    <CardTitle>{t.themesCount(themes.length)}</CardTitle>
                    <Button onClick={handleOpenCreateDialog} disabled={themes.filter(t => t.isCustom).length >= 100}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        {t.addCustomTheme}
                    </Button>
                </div>
                <CardDescription>{t.cardDescription}</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-[repeat(auto-fill,minmax(theme(spacing.24),1fr))] gap-4">
                {themes.map((theme) => (
                    <div key={theme.class} className="space-y-2 flex flex-col items-center group relative">
                        <button
                            onClick={() => handleSelectTheme(theme.class)}
                            className={cn(
                                "h-20 w-20 rounded-full border-4 flex items-center justify-center transition-all duration-200",
                                preferences.colorTheme === theme.class ? "border-primary ring-4 ring-ring scale-110" : "border-transparent"
                            )}
                            style={{ backgroundColor: theme.primary }}
                            aria-label={`Select ${theme.name} theme`}
                        >
                            {preferences.colorTheme === theme.class && <Check className="h-8 w-8 text-primary-foreground" />}
                        </button>
                        <p className="text-sm font-medium text-center truncate w-full">{theme.name}</p>

                        <div className="absolute top-0 right-0 flex gap-1">
                            <Button 
                                variant="outline" 
                                size="icon" 
                                className="h-7 w-7 rounded-full bg-background"
                                onClick={() => handleOpenEditDialog(theme)}
                                aria-label={`Edit ${theme.name} theme`}
                            >
                                <Pencil className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button 
                                    variant="destructive" 
                                    size="icon" 
                                    className="h-6 w-6 rounded-full"
                                    disabled={themes.length <= 1}
                                    aria-label={`Remove ${theme.name} theme`}
                                >
                                    <Trash2 className="h-3 w-3" />
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                <AlertDialogTitle>{t.deleteDialogTitle}</AlertDialogTitle>
                                <AlertDialogDescription>
                                    {t.deleteDialogDescription(theme.name)}
                                </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                <AlertDialogCancel>{t.deleteDialogCancel}</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleRemoveTheme(theme)}>{t.deleteDialogAction}</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                            </AlertDialog>
                        </div>
                    </div>
                ))}
            </CardContent>
        </Card>

        <DialogContent onInteractOutside={resetDialog} onEscapeKeyDown={resetDialog}>
            <DialogHeader>
                <DialogTitle>{editingTheme ? t.editDialogTitle : t.createDialogTitle}</DialogTitle>
                <DialogDescription>
                    {editingTheme ? t.editDialogDescription : t.createDialogDescription}
                </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
                <div className="space-y-2">
                    <Label htmlFor="theme-name">{t.themeNameLabel}</Label>
                    <Input 
                        id="theme-name"
                        value={themeName}
                        onChange={(e) => setThemeName(e.target.value)}
                        placeholder={t.themeNamePlaceholder}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="theme-color">{t.primaryColorLabel}</Label>
                    <div className="flex items-center gap-2">
                        <Input
                            value={themeColor}
                            onChange={(e) => setThemeColor(e.target.value)}
                            placeholder={t.primaryColorPlaceholder}
                        />
                        <div className="h-10 w-16 rounded-md border" style={{ backgroundColor: themeColor }} />
                    </div>
                </div>
            </div>
            <DialogFooter>
                <Button onClick={handleSaveTheme}>
                    <Wand2 className="mr-2 h-4 w-4" />
                    {editingTheme ? t.updateThemeButton : t.createThemeButton}
                </Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
