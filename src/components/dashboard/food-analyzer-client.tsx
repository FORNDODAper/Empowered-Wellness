
'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { analyzeFoodPhoto, translateFoodAnalysis } from '@/ai/actions';
import { type AnalyzeFoodPhotoOutput } from '@/ai/schemas';
import { Upload, X, Bot, Sparkles, AlertTriangle, Languages, Trash2, History } from 'lucide-react';
import { Skeleton } from '../ui/skeleton';
import { useDashboardPage } from '@/hooks/use-dashboard-page';
import { onAuthStateChanged, type IUser } from '@/lib/firebase/auth-wrapper';
import { getCollectionData, setCollectionData } from '@/lib/firebase/firestore';

const content = {
  en: {
    cardTitle: "Your Meal",
    cardDescription: "Upload a clear picture of your food.",
    uploadHint: "Click to upload or drag & drop",
    analyzeButton: "Analyze Meal",
    analyzingButton: "Analyzing...",
    noPhotoToastTitle: "No photo selected",
    noPhotoToastDescription: "Please upload a photo of your meal first.",
    analysisFailedToastTitle: "Analysis Failed",
    analysisFailedToastDescription: "There was a problem analyzing your photo. Please try again.",
    analysisTitle: "Nutritional Analysis",
    analysisDescription: "AI-powered estimation of your meal's contents.",
    analysisErrorTitle: "Analysis Error",
    foodItems: "Identified Food Items",
    estimatedCalories: "Estimated Calories",
    glycemicIndex: "Estimated Glycemic Index",
    disclaimer: "*Disclaimer: This is an AI-generated estimate and may not be 100% accurate. Consult a professional for precise nutritional information.",
    placeholder: "Analysis results will appear here.",
    historyTitle: "Analysis History",
    noHistory: "No analyses yet. Your past analyses will appear here.",
    translateButton: "Translate to English",
    translatingButton: "Translating...",
    translationFailed: "Translation failed. Please try again.",
    photoRemoved: "Photo not saved to history to avoid exceeding database limits.",
    fileTooLargeTitle: "File Too Large",
    fileTooLargeDescription: "Please upload an image smaller than 10MB."
  },
  es: {
    cardTitle: "Tu Comida",
    cardDescription: "Sube una foto clara de tu comida.",
    uploadHint: "Haz clic para subir o arrastra y suelta",
    analyzeButton: "Analizar Comida",
    analyzingButton: "Analizando...",
    noPhotoToastTitle: "No se seleccionó ninguna foto",
    noPhotoToastDescription: "Por favor, sube primero una foto de tu comida.",
    analysisFailedToastTitle: "Análisis Fallido",
    analysisFailedToastDescription: "Hubo un problema al analizar tu foto. Por favor, inténtalo de nuevo.",
    analysisTitle: "Análisis Nutricional",
    analysisDescription: "Estimación del contenido de tu comida impulsada por IA.",
    analysisErrorTitle: "Error en el Análisis",
    foodItems: "Alimentos Identificados",
    estimatedCalories: "Calorías Estimadas",
    glycemicIndex: "Índice Glucémico Estimado",
    disclaimer: "*Descargo de responsabilidad: Esta es una estimación generada por IA y puede no ser 100% precisa. Consulta a un profesional para obtener información nutricional precisa.",
    placeholder: "Los resultados del análisis aparecerán aquí.",
    historyTitle: "Historial de Análisis",
    noHistory: "Aún no hay análisis. Tus análisis anteriores aparecerán aquí.",
    translateButton: "Traducir al Español",
    translatingButton: "Traduciendo...",
    translationFailed: "La traducción falló. Por favor, inténtalo de nuevo.",
    photoRemoved: "La foto no se guarda en el historial para no exceder los límites de la base de datos.",
    fileTooLargeTitle: "Archivo demasiado grande",
    fileTooLargeDescription: "Por favor, sube una imagen de menos de 10MB."
  },
  pt: {
    cardTitle: "Sua Refeição",
    cardDescription: "Carregue uma imagem nítida da sua comida.",
    uploadHint: "Clique para carregar ou arraste e solte",
    analyzeButton: "Analisar Refeição",
    analyzingButton: "Analisando...",
    noPhotoToastTitle: "Nenhuma foto selecionada",
    noPhotoToastDescription: "Por favor, carregue primeiro uma foto da sua refeição.",
    analysisFailedToastTitle: "Falha na Análise",
    analysisFailedToastDescription: "Ocorreu um problema ao analisar a sua foto. Por favor, tente novamente.",
    analysisTitle: "Análise Nutricional",
    analysisDescription: "Estimativa do conteúdo da sua refeição com tecnologia de IA.",
    analysisErrorTitle: "Erro na Análise",
    foodItems: "Alimentos Identificados",
    estimatedCalories: "Calorias Estimadas",
    glycemicIndex: "Índice Glicêmico Estimado",
    disclaimer: "*Aviso: Esta é uma estimativa gerada por IA e pode não ser 100% precisa. Consulte um profissional para obter informações nutricionais precisas.",
    placeholder: "Os resultados da análise aparecerão aqui.",
    historyTitle: "Histórico de Análise",
    noHistory: "Nenhuma análise ainda. Suas análises anteriores aparecerão aqui.",
    translateButton: "Traduzir para o Português",
    translatingButton: "Traduzindo...",
    translationFailed: "A tradução falhou. Por favor, tente novamente.",
    photoRemoved: "A foto não é salva no histórico para evitar exceder os limites do banco de dados.",
    fileTooLargeTitle: "Arquivo muito grande",
    fileTooLargeDescription: "Por favor, carregue uma imagem com menos de 10MB."
  }
};

type AnalysisHistoryEntry = AnalyzeFoodPhotoOutput & {
  id: string;
  photoDataUri?: string; // Made optional
  createdAt: string;
};

export function FoodAnalyzerClient() {
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalyzeFoodPhotoOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<IUser | null>(null);
  const [analysisHistory, setAnalysisHistory] = useState<AnalysisHistoryEntry[]>([]);
  const [isTranslating, setIsTranslating] = useState<string | null>(null);

  const { toast } = useToast();
  const { preferences, isMounted } = useDashboardPage();
  const t = content[preferences.lang] || content['en'];

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const data = await getCollectionData<AnalysisHistoryEntry>('users', currentUser.uid, 'foodAnalysisHistory');
        setAnalysisHistory(data || []);
      } else {
        try {
          const savedData = localStorage.getItem('foodAnalysisHistory');
          setAnalysisHistory(savedData ? JSON.parse(savedData) : []);
        } catch (e) {
          setAnalysisHistory([]);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const saveHistory = useCallback(async (entry: AnalysisHistoryEntry) => {
    const updatedHistory = [entry, ...analysisHistory].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    setAnalysisHistory(updatedHistory);
    if (user) {
      await setCollectionData('users', user.uid, 'foodAnalysisHistory', updatedHistory);
    } else {
      localStorage.setItem('foodAnalysisHistory', JSON.stringify(updatedHistory));
    }
  }, [user, analysisHistory]);
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
      if (file.size > MAX_FILE_SIZE) {
        toast({ title: t.fileTooLargeTitle, description: t.fileTooLargeDescription, variant: 'destructive' });
        event.target.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
        setAnalysis(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!photoPreview) {
      toast({ title: t.noPhotoToastTitle, description: t.noPhotoToastDescription, variant: 'destructive' });
      return;
    }
    setIsLoading(true);
    setError(null);
    setAnalysis(null);
    try {
      const result = await analyzeFoodPhoto({ photoDataUri: photoPreview, language: preferences.lang });
      const newEntry: AnalysisHistoryEntry = {
        ...result,
        id: `analysis-${Date.now()}`,
        createdAt: new Date().toISOString(),
        // photoDataUri is intentionally omitted to avoid hitting Firestore size limits
      }
      
      await saveHistory(newEntry);
      setAnalysis(result);

    } catch (e) {
      console.error(e);
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      setError(`Failed to analyze photo. ${errorMessage}`);
      toast({ title: t.analysisFailedToastTitle, description: t.analysisFailedToastDescription, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const clearPhoto = () => {
    setPhotoPreview(null);
    setAnalysis(null);
    setError(null);
  };
  
  const handleDeleteHistoryItem = async (id: string) => {
    const updatedHistory = analysisHistory.filter(item => item.id !== id);
    setAnalysisHistory(updatedHistory);
    if (user) {
      await setCollectionData('users', user.uid, 'foodAnalysisHistory', updatedHistory);
    } else {
      localStorage.setItem('foodAnalysisHistory', JSON.stringify(updatedHistory));
    }
  }

  const handleTranslate = async (item: AnalysisHistoryEntry) => {
    setIsTranslating(item.id);
    try {
      const textToTranslate = `Food: ${item.foodItems}, GI Category: ${item.glycemicIndex.category}`;
      const translated = await translateFoodAnalysis({ text: textToTranslate, targetLanguage: preferences.lang });

      const updatedEntry = {
        ...item,
        foodItems: translated.foodItems,
        glycemicIndex: { ...item.glycemicIndex, category: translated.glycemicIndexCategory },
        language: preferences.lang
      };

      const updatedHistory = analysisHistory.map(h =>
        h.id === item.id ? updatedEntry : h
      );
      setAnalysisHistory(updatedHistory);
      if (user) {
        await setCollectionData('users', user.uid, 'foodAnalysisHistory', updatedHistory);
      } else {
        localStorage.setItem('foodAnalysisHistory', JSON.stringify(updatedHistory));
      }

    } catch (error) {
      console.error(error);
      toast({ title: t.translationFailed, description: error instanceof Error ? error.message : String(error), variant: 'destructive' });
    } finally {
      setIsTranslating(null);
    }
  }
  
  if (!isMounted) return null;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">{t.cardTitle}</CardTitle>
            <CardDescription>{t.cardDescription}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="relative aspect-video w-full border-2 border-dashed rounded-lg flex items-center justify-center overflow-hidden bg-muted/50">
                {photoPreview ? (
                  <>
                    <Image src={photoPreview} alt="Meal preview" layout="fill" objectFit="contain" />
                    <Button variant="destructive" size="icon" className="absolute top-2 right-2 z-10" onClick={clearPhoto}>
                      <X className="h-4 w-4" />
                    </Button>
                  </>
                ) : (
                  <div className="text-center text-muted-foreground">
                    <Upload className="mx-auto h-12 w-12" />
                    <p className="mt-2">{t.uploadHint}</p>
                  </div>
                )}
                <Input id="picture" type="file" accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleFileChange} />
              </div>
              <Button onClick={handleAnalyze} disabled={isLoading || !photoPreview} className="w-full">
                {isLoading ? t.analyzingButton : t.analyzeButton}
                <Sparkles className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
              <Bot /> {t.analysisTitle}
            </CardTitle>
            <CardDescription>{t.analysisDescription}</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading && (
              <div className="space-y-4">
                <Skeleton className="h-8 w-3/4" />
                <Skeleton className="h-6 w-1/2" />
                <Skeleton className="h-6 w-1/2" />
                <Skeleton className="h-6 w-1/2" />
              </div>
            )}
            {error && (
              <div className="flex flex-col items-center justify-center text-center text-destructive p-4 bg-destructive/10 rounded-lg">
                  <AlertTriangle className="h-8 w-8 mb-2" />
                  <p className="font-semibold">{t.analysisErrorTitle}</p>
                  <p className="text-sm">{error}</p>
              </div>
            )}
            {analysis && !isLoading && (
              <div className="space-y-4 text-sm">
                  <div>
                      <h4 className="font-semibold">{t.foodItems}</h4>
                      <p className="text-muted-foreground">{analysis.foodItems}</p>
                  </div>
                  <div>
                      <h4 className="font-semibold">{t.estimatedCalories}</h4>
                      <p className="text-muted-foreground">{analysis.calories} kcal</p>
                  </div>
                  <div>
                      <h4 className="font-semibold">{t.glycemicIndex}</h4>
                      <p className="text-muted-foreground">{analysis.glycemicIndex.category} ({analysis.glycemicIndex.value})</p>
                  </div>
                  <p className="text-xs text-muted-foreground/80 pt-4 italic">{t.disclaimer}</p>
              </div>
            )}
            {!analysis && !isLoading && !error && (
              <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full min-h-[200px]">
                  <p>{t.placeholder}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <History /> {t.historyTitle}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {analysisHistory.length > 0 ? (
            <div className="space-y-4">
              {analysisHistory.map(item => (
                <Card key={item.id} className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
                  <div className="aspect-video relative overflow-hidden rounded-md bg-muted/50 flex items-center justify-center">
                    {item.photoDataUri ? (
                      <Image src={item.photoDataUri} alt="Analyzed meal" layout="fill" objectFit="cover" />
                    ) : (
                      <div className='text-center text-muted-foreground text-xs p-2'>{t.photoRemoved}</div>
                    )}
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between items-start">
                        <p className="text-xs text-muted-foreground">{new Date(item.createdAt).toLocaleString()}</p>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDeleteHistoryItem(item.id)}>
                            <Trash2 className="h-4 w-4 text-destructive"/>
                        </Button>
                    </div>
                    <div>
                        <h4 className="font-semibold">{t.foodItems}</h4>
                        <p className="text-muted-foreground">{item.foodItems}</p>
                    </div>
                    <div>
                        <h4 className="font-semibold">{t.estimatedCalories}</h4>
                        <p className="text-muted-foreground">{item.calories} kcal</p>
                    </div>
                    <div>
                        <h4 className="font-semibold">{t.glycemicIndex}</h4>
                        <p className="text-muted-foreground">{item.glycemicIndex.category} ({item.glycemicIndex.value})</p>
                    </div>
                     {item.language !== preferences.lang && (
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="w-full mt-2" 
                          onClick={() => handleTranslate(item)}
                          disabled={isTranslating === item.id}
                        >
                            {isTranslating === item.id ? (
                                <>
                                    <Sparkles className="mr-2 h-4 w-4 animate-spin"/>
                                    {t.translatingButton}
                                </>
                            ) : (
                                <>
                                    <Languages className="mr-2 h-4 w-4"/>
                                    {content[preferences.lang]?.translateButton || content['en'].translateButton}
                                </>
                            )}
                        </Button>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center text-muted-foreground py-12">
              <p>{t.noHistory}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
