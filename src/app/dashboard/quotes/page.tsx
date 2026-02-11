
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Trash2, PlusCircle, Quote, RotateCcw, ArrowLeft } from "lucide-react";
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
} from "@/components/ui/alert-dialog"
import { useDashboardPage } from '@/hooks/use-dashboard-page';
import { useRouter } from 'next/navigation';

const defaultMotivationalQuotes = {
  en: [
    "The greatest wealth is health. Keep up the great work!",
    "A healthy outside starts from the inside.",
    "Your body is your most priceless possession. Take care of it.",
    "The only bad workout is the one that didn't happen.",
    "Success is the sum of small efforts, repeated day in and out.",
    "Believe you can and you're halfway there.",
    "The journey of a thousand miles begins with a single step."
  ],
  es: [
    "La mayor riqueza es la salud. ¡Sigue con el gran trabajo!",
    "Un exterior saludable comienza desde el interior.",
    "Tu cuerpo es tu posesión más preciada. Cuídalo.",
    "El único entrenamiento malo es el que no se hizo.",
    "El éxito es la suma de pequeños esfuerzos, repetidos día tras día.",
    "Cree que puedes y ya estarás a medio camino.",
    "El viaje de mil millas comienza con un solo paso."
  ],
  pt: [
    "A maior riqueza é a saúde. Continue com o ótimo trabalho!",
    "Um exterior saudável começa por dentro.",
    "Seu corpo é sua posse mais valiosa. Cuide dele.",
    "O único treino ruim é aquele que não aconteceu.",
    "O sucesso é a soma de pequenos esforços, repetidos dia após dia.",
    "Acredite que você pode e você já está no meio do caminho.",
    "A jornada de mil milhas começa com um único passo."
  ]
};

const content = {
  en: {
    title: "Your Motivational Quote Vault",
    description: "Manage the collection of quotes that inspire you. Changes are saved automatically.",
    quotesCount: (count: number) => `Your Quotes (${count}/100)`,
    addNewQuoteButton: "Add New Quote",
    restoreDefaultsButton: "Restore Defaults",
    cardDescription: "Add, edit, or remove your personal motivational quotes.",
    placeholder: "Enter your motivational quote",
    deleteDialogTitle: "Are you sure?",
    deleteDialogDescription: "This action cannot be undone. This will permanently delete this motivational quote.",
    deleteDialogCancel: "Cancel",
    deleteDialogAction: "Delete",
    restoreDialogTitle: "Restore Default Quotes",
    restoreDialogDescription: "How would you like to restore the default quotes?",
    restoreOptionAdd: "Keep my edited quotes and add the missing default ones.",
    restoreOptionOverwrite: "Replace my entire list with the default factory quotes.",
    emptyState: "Your vault is empty.",
    addFirstQuote: "Add your first quote",
    loading: "Loading your quotes...",
    quoteSavedToast: "Quote saved automatically!",
    quoteLimitToast: "Quote limit reached",
    quoteLimitDescription: "You can have a maximum of 100 quotes.",
    quoteRemovedToast: "Quote removed!",
    quotesRestoredToast: "Default quotes restored!",
    deleteButtonAriaLabel: "Remove quote",
    backToPreferences: "Back to Preferences",
  },
  es: {
    title: "Tu Baúl de Citas Motivacionales",
    description: "Gestiona la colección de citas que te inspiran. Los cambios se guardan automáticamente.",
    quotesCount: (count: number) => `Tus Citas (${count}/100)`,
    addNewQuoteButton: "Añadir Nueva Cita",
    restoreDefaultsButton: "Restaurar Predeterminadas",
    cardDescription: "Añade, edita o elimina tus citas motivacionales personales.",
    placeholder: "Introduce tu cita motivacional",
    deleteDialogTitle: "¿Estás seguro?",
    deleteDialogDescription: "Esta acción no se puede deshacer. Esto eliminará permanentemente esta cita motivacional.",
    deleteDialogCancel: "Cancelar",
    deleteDialogAction: "Eliminar",
    restoreDialogTitle: "Restaurar Citas Predeterminadas",
    restoreDialogDescription: "¿Cómo te gustaría restaurar las citas predeterminadas?",
    restoreOptionAdd: "Mantener mis citas editadas y añadir las predeterminadas que falten.",
    restoreOptionOverwrite: "Reemplazar mi lista completa con las citas predeterminadas de fábrica.",
    emptyState: "Tu baúl está vacío.",
    addFirstQuote: "Añade tu primera cita",
    loading: "Cargando tus citas...",
    quoteSavedToast: "¡Cita guardada automáticamente!",
    quoteLimitToast: "Límite de citas alcanzado",
    quoteLimitDescription: "Puedes tener un máximo de 100 citas.",
    quoteRemovedToast: "¡Cita eliminada!",
    quotesRestoredToast: "¡Citas predeterminadas restauradas!",
    deleteButtonAriaLabel: "Eliminar cita",
    backToPreferences: "Volver a Preferencias",
  },
  pt: {
    title: "Seu Cofre de Citações Motivacionais",
    description: "Gerencie a coleção de citações que te inspiram. As alterações são salvas automaticamente.",
    quotesCount: (count: number) => `Suas Citações (${count}/100)`,
    addNewQuoteButton: "Adicionar Nova Citação",
    restoreDefaultsButton: "Restaurar Padrões",
    cardDescription: "Adicione, edite ou remova suas citações motivacionais pessoais.",
    placeholder: "Digite sua citação motivacional",
    deleteDialogTitle: "Você tem certeza?",
    deleteDialogDescription: "Esta ação não pode ser desfeita. Isso excluirá permanentemente esta citação motivacional.",
    deleteDialogCancel: "Cancelar",
    deleteDialogAction: "Excluir",
    restoreDialogTitle: "Restaurar Citações Padrão",
    restoreDialogDescription: "Como você gostaria de restaurar as citações padrão?",
    restoreOptionAdd: "Manter minhas citações editadas e adicionar as padrão que faltam.",
    restoreOptionOverwrite: "Substituir minha lista inteira pelas citações padrão de fábrica.",
    emptyState: "Seu cofre está vazio.",
    addFirstQuote: "Adicione sua primeira citação",
    loading: "Carregando suas citações...",
    quoteSavedToast: "Citação salva automaticamente!",
    quoteLimitToast: "Limite de citações atingido",
    quoteLimitDescription: "Você pode ter no máximo 100 citações.",
    quoteRemovedToast: "Citação removida!",
    quotesRestoredToast: "Citações padrão restauradas!",
    deleteButtonAriaLabel: "Remover citação",
    backToPreferences: "Voltar às Preferências",
  }
};

export default function QuoteVaultPage() {
    const [quotes, setQuotes] = useState<string[]>([]);
    const [isLoadingData, setIsLoadingData] = useState(true);
    const { toast } = useToast();
    const { preferences, setPreferences, isMounted } = useDashboardPage();
    const t = preferences.lang ? content[preferences.lang] : content['en'];
    const router = useRouter();

    useEffect(() => {
        setIsLoadingData(true);
        const langQuotes = preferences.userMotivationalQuotes?.[preferences.lang];
        setQuotes(langQuotes || defaultMotivationalQuotes[preferences.lang]);
        setIsLoadingData(false);
    }, [preferences.lang, preferences.userMotivationalQuotes]);

    const saveQuotes = useCallback(async (newQuotes: string[]) => {
        const cleanedQuotes = newQuotes.map(q => q.trim()).filter(q => q);
        setPreferences({ userMotivationalQuotes: { ...preferences.userMotivationalQuotes, [preferences.lang]: cleanedQuotes } });
    }, [preferences.lang, preferences.userMotivationalQuotes, setPreferences]);

    const handleQuoteChange = (index: number, value: string) => {
        const newQuotes = [...quotes];
        newQuotes[index] = value;
        setQuotes(newQuotes);
    };
    
    const handleQuoteBlur = async (index: number) => {
        const quoteToSave = quotes[index]?.trim();
        const newQuotes = [...quotes];
        if (!quoteToSave) {
            if (quotes.length > 1) {
                newQuotes.splice(index, 1);
            } else {
                newQuotes[index] = '';
            }
        } else {
             newQuotes[index] = quoteToSave;
        }
        await saveQuotes(newQuotes);
        toast({ title: t.quoteSavedToast });
    }

    const handleAddQuote = () => {
        if (quotes.length < 100) {
            const newQuotes = ["", ...quotes];
            setQuotes(newQuotes);
        } else {
            toast({
                title: t.quoteLimitToast,
                description: t.quoteLimitDescription,
                variant: "destructive"
            });
        }
    }

    const handleRemoveQuote = async (index: number) => {
        const newQuotes = quotes.filter((_, i) => i !== index);
        await saveQuotes(newQuotes);
        toast({ title: t.quoteRemovedToast });
    }

    const handleRestoreDefaults = async (mode: 'add' | 'overwrite') => {
      let restoredQuotes: string[];
      if(mode === 'overwrite') {
        restoredQuotes = defaultMotivationalQuotes[preferences.lang];
      } else {
        const currentQuotesSet = new Set(quotes);
        const missingQuotes = defaultMotivationalQuotes[preferences.lang].filter(q => !currentQuotesSet.has(q));
        restoredQuotes = [...quotes, ...missingQuotes];
      }
      await saveQuotes(restoredQuotes);
      toast({ title: t.quotesRestoredToast });
    }

    if (!isMounted) {
        return null;
    }

    if (isLoadingData) {
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold font-headline tracking-tight flex items-center gap-2">
                <Quote /> {t.title || 'Your Motivational Quote Vault'}
              </h1>
              <p className="text-muted-foreground">
                {t.loading || 'Loading your quotes...'}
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
      <div>
        <h1 className="text-3xl font-bold font-headline tracking-tight flex items-center gap-2">
          <Quote /> {t.title}
        </h1>
        <p className="text-muted-foreground">
          {t.description}
        </p>
      </div>

      <Card>
        <CardHeader>
            <div className="flex flex-wrap justify-between items-center gap-4">
                 <CardTitle className="font-headline text-2xl">{t.quotesCount(quotes.length)}</CardTitle>
                 <div className="flex flex-wrap items-center justify-end gap-2">
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                         <Button variant="outline">
                            <RotateCcw className="mr-2 h-4 w-4" />
                            {t.restoreDefaultsButton}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>{t.restoreDialogTitle}</AlertDialogTitle>
                          <AlertDialogDescription>
                            {t.restoreDialogDescription}
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter className="flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
                          <AlertDialogAction className="whitespace-normal h-auto" onClick={() => handleRestoreDefaults('add')}>{t.restoreOptionAdd}</AlertDialogAction>
                          <AlertDialogAction className="whitespace-normal h-auto" onClick={() => handleRestoreDefaults('overwrite')}>{t.restoreOptionOverwrite}</AlertDialogAction>
                          <AlertDialogCancel className="mt-2 sm:mt-0 whitespace-normal h-auto">{t.deleteDialogCancel}</AlertDialogCancel>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                    <Button onClick={handleAddQuote} disabled={quotes.length >= 100}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        {t.addNewQuoteButton}
                    </Button>
                 </div>
            </div>
        </CardHeader>
        <CardContent>
            {quotes.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {quotes.map((quote, index) => (
                         <Card key={index} className="flex flex-col">
                            <CardContent className="p-4 flex-grow">
                                <Textarea
                                    value={quote}
                                    onChange={(e) => handleQuoteChange(index, e.target.value)}
                                    onBlur={() => handleQuoteBlur(index)}
                                    placeholder={t.placeholder}
                                    className="bg-transparent border-0 resize-none focus-visible:ring-0 w-full min-h-[80px]"
                                />
                            </CardContent>
                            <CardFooter className="p-2 justify-end">
                                 <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-8 w-8" aria-label={t.deleteButtonAriaLabel} disabled={quotes.length === 1 && quote.trim() === ''}>
                                        <Trash2 className="h-4 w-4 text-destructive" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>{t.deleteDialogTitle}</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        {t.deleteDialogDescription}
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>{t.deleteDialogCancel}</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => handleRemoveQuote(index)}>{t.deleteDialogAction}</AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
             ) : (
                <div className="text-center text-muted-foreground py-12">
                    <p>{t.emptyState}</p>
                    <Button variant="link" onClick={handleAddQuote}>{t.addFirstQuote}</Button>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}

    