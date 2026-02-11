
'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ProgressChart } from '@/components/dashboard/progress-chart';
import { Settings, LineChart, History } from 'lucide-react';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { onAuthStateChanged, type IUser } from '@/lib/firebase/auth-wrapper';
import { getCollectionData, setCollectionData } from '@/lib/firebase/firestore';
import { useDashboardPage } from '@/hooks/use-dashboard-page';
import { HistoryLog, type HistoryLogEntry } from '@/components/dashboard/history-log';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import React from 'react';

const content = {
  en: {
    title: "Sleep Progress",
    description: "Your sleep duration trend.",
    settingsTitle: "Chart Settings",
    settingsDescription: "Customize the appearance of your sleep chart.",
    timeRangeLabel: "Time Range",
    days: "Days",
    weeks: "Weeks",
    months: "Months",
    years: "Years",
    referenceLineLabel: "Reference Line (hours)",
    applyButton: "Apply Settings",
    settingsAppliedToast: "Settings Applied!",
    settingsAppliedDescription: "Your chart settings have been updated.",
    loading: "Loading chart data...",
    logEntryTitle: "Log New Entry",
    logEntryDescription: "Add your sleep duration.",
    startTimeLabel: "Start Time",
    endTimeLabel: "End Time",
    saveButton: "Save Entry",
    invalidInputToast: "Invalid Input",
    invalidInputDescription: "Please enter a valid sleep duration.",
    endTimeAfterStartTimeError: "End time must be after start time.",
    entrySavedToast: "Entry Saved!",
    entrySavedDescription: (hours: number, minutes: number, date: string) => `Sleep duration of ${hours}h ${minutes}m saved for ${date}.`,
    timeRangeError: (unit: string, min: number, max: number) => `For ${unit}, please enter a number between ${min} and ${max}.`,
    timeRangeEmptyError: "Please enter a value.",
    noData: "No data yet.",
    noDataDescription: "Add your first entry to see your progress chart.",
    measurementTimeLabel: "Sleep Time",
    createdAtLabel: "Record Creation Time (Metadata)",
    historyButton: "History",
    entryUpdatedToast: "Entry updated!",
    entryDeletedToast: "Entry deleted!",
    undoButton: "Undo",
    entryRestoredToast: "Entry restored!",
    entryPermanentlyDeletedToast: "Entry permanently deleted!",
  },
  es: {
    title: "Progreso del Sueño",
    description: "Tu tendencia de duración del sueño.",
    settingsTitle: "Configuración del Gráfico",
    settingsDescription: "Personaliza la apariencia de tu gráfico de sueño.",
    timeRangeLabel: "Rango de Tiempo",
    days: "Días",
    weeks: "Semanas",
    months: "Meses",
    years: "Años",
    referenceLineLabel: "Línea de Referencia (horas)",
    applyButton: "Aplicar Configuración",
    settingsAppliedToast: "¡Configuración Aplicada!",
    settingsAppliedDescription: "La configuración de tu gráfico ha sido actualizada.",
    loading: "Cargando datos del gráfico...",
    logEntryTitle: "Registrar Nueva Entrada",
    logEntryDescription: "Añade la duración de tu sueño.",
    startTimeLabel: "Hora de Inicio",
    endTimeLabel: "Hora de Fin",
    saveButton: "Guardar Entrada",
    invalidInputToast: "Entrada Inválida",
    invalidInputDescription: "Por favor, introduce una duración de sueño válida.",
    endTimeAfterStartTimeError: "La hora de fin debe ser posterior a la hora de inicio.",
    entrySavedToast: "¡Entrada Guardada!",
    entrySavedDescription: (hours: number, minutes: number, date: string) => `Duración de sueño de ${hours}h ${minutes}m guardada para el ${date}.`,
    timeRangeError: (unit: string, min: number, max: number) => `Para ${unit}, por favor introduce un número entre ${min} y ${max}.`,
    timeRangeEmptyError: "Por favor, introduce un valor.",
    noData: "Aún no hay datos.",
    noDataDescription: "Añade tu primera entrada para ver tu gráfico de progreso.",
    measurementTimeLabel: "Hora del Sueño",
    createdAtLabel: "Hora de Creación del Registro (Metadatos)",
    historyButton: "Historial",
    entryUpdatedToast: "¡Entrada actualizada!",
    entryDeletedToast: "¡Entrada eliminada!",
    undoButton: "Deshacer",
    entryRestoredToast: "¡Entrada restaurada!",
    entryPermanentlyDeletedToast: "¡Entrada eliminada permanentemente!",
  },
  pt: {
    title: "Progresso do Sono",
    description: "Sua tendência de duração do sono.",
    settingsTitle: "Configurações do Gráfico",
    settingsDescription: "Personalize a aparência do seu gráfico de sono.",
    timeRangeLabel: "Intervalo de Tempo",
    days: "Dias",
    weeks: "Semanas",
    months: "Meses",
    years: "Anos",
    referenceLineLabel: "Linha de Referência (horas)",
    applyButton: "Aplicar Configurações",
    settingsAppliedToast: "Configurações Aplicadas!",
    settingsAppliedDescription: "As configurações do seu gráfico foram atualizadas.",
    loading: "Carregando dados do gráfico...",
    logEntryTitle: "Registar Nova Entrada",
    logEntryDescription: "Adicione a duração do seu sono.",
    startTimeLabel: "Hora de Início",
    endTimeLabel: "Hora de Fim",
    saveButton: "Salvar Entrada",
    invalidInputToast: "Entrada Inválida",
    invalidInputDescription: "Por favor, introduza uma duração de sono válida.",
    endTimeAfterStartTimeError: "A hora de fim deve ser posterior à hora de início.",
    entrySavedToast: "Entrada Salva!",
    entrySavedDescription: (hours: number, minutes: number, date: string) => `Duração de sono de ${hours}h ${minutes}m salva para ${date}.`,
    timeRangeError: (unit: string, min: number, max: number) => `Para ${unit}, por favor introduza um número entre ${min} e ${max}.`,
    timeRangeEmptyError: "Por favor, introduza um valor.",
    noData: "Nenhum dado ainda.",
    noDataDescription: "Adicione sua primeira entrada para ver seu gráfico de progresso.",
    measurementTimeLabel: "Hora do Sono",
    createdAtLabel: "Hora de Criação do Registo (Metadatos)",
    historyButton: "Histórico",
    entryUpdatedToast: "Entrada atualizada!",
    entryDeletedToast: "Entrada eliminada!",
    undoButton: "Desfazer",
    entryRestoredToast: "Entrada restaurada!",
    entryPermanentlyDeletedToast: "Entrada eliminada permanentemente!",
  }
};

type SleepEntry = { startTime: string; endTime: string; value: number; createdAt: string; isDeleted?: boolean; };
type TimeRangeUnit = 'days' | 'weeks' | 'months' | 'years';

const timeRangeValidation = {
    days: { min: 1, max: 36500 },
    weeks: { min: 1, max: 5214 },
    months: { min: 1, max: 1200 },
    years: { min: 1, max: 100 },
};

export default function SleepTrackingPage() {
  const [user, setUser] = useState<IUser | null>(null);
  const [allData, setAllData] = useState<SleepEntry[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const { toast } = useToast();

  // Settings panel state
  const [timeRangeInput, setTimeRangeInput] = useState<number | undefined>(7);
  const [timeRangeUnitInput, setTimeRangeUnitInput] = useState<TimeRangeUnit>('days');
  const [referenceLineInput, setReferenceLineInput] = useState<number | undefined>(8);
  const [timeRangeError, setTimeRangeError] = useState<string | null>(null);
  
  // Active chart state
  const [activeTimeRange, setActiveTimeRange] = useState({ value: 7, unit: 'days' as TimeRangeUnit });
  const [activeReferenceLine, setActiveReferenceLine] = useState<number | undefined>(8);
  
  const { lang, isMounted, showMetadataEditor } = useDashboardPage();
  const t = content[lang] || content['en'];
  
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(async (currentUser) => {
      setUser(currentUser);
      setIsLoadingData(true);
      if (currentUser) {
        const data = await getCollectionData<SleepEntry>('users', currentUser.uid, 'sleepData');
        setAllData(data || []);
      } else {
        try {
          const savedData = localStorage.getItem('sleepData');
          setAllData(savedData ? JSON.parse(savedData) : []);
        } catch (error) {
          console.error("Failed to parse sleep data from localStorage", error);
          setAllData([]);
        }
      }
      setIsLoadingData(false);
    });

    return () => unsubscribe();
  }, []);
  
  const chartData = useMemo(() => allData.filter(d => !d.isDeleted), [allData]);

  const displayedChartData = useMemo(() => {
    return chartData.map(entry => ({
      ...entry,
      date: entry.endTime,
    }));
  }, [chartData]);


  const handleApplySettings = () => {
    if (timeRangeInput === undefined) {
        setTimeRangeError(t.timeRangeEmptyError);
        return;
    }

    const unitLimits = timeRangeValidation[timeRangeUnitInput];
    if (timeRangeInput < unitLimits.min || timeRangeInput > unitLimits.max) {
      setTimeRangeError(t.timeRangeError(timeRangeUnitInput, unitLimits.min, unitLimits.max));
      return;
    }
    
    setTimeRangeError(null);
    setActiveTimeRange({ value: timeRangeInput, unit: timeRangeUnitInput });
    setActiveReferenceLine(referenceLineInput);
    toast({
        title: t.settingsAppliedToast,
        description: t.settingsAppliedDescription,
    });
  };
  
  const handleTimeValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.valueAsNumber;
      if (isNaN(value)) {
        setTimeRangeInput(undefined);
        setTimeRangeError(null);
        return;
      }
      setTimeRangeInput(value);
      const unitLimits = timeRangeValidation[timeRangeUnitInput];
       if (value < unitLimits.min || value > unitLimits.max) {
        setTimeRangeError(t.timeRangeError(timeRangeUnitInput, unitLimits.min, unitLimits.max));
      } else {
        setTimeRangeError(null);
      }
  }

  const handleTimeUnitsChange = (value: string) => {
      const newUnit = value as TimeRangeUnit;
      setTimeRangeUnitInput(newUnit);
      if (timeRangeInput === undefined) {
          setTimeRangeError(null);
          return;
      }
      const unitLimits = timeRangeValidation[newUnit];
       if (timeRangeInput < unitLimits.min || timeRangeInput > unitLimits.max) {
        setTimeRangeError(t.timeRangeError(newUnit, unitLimits.min, unitLimits.max));
      } else {
        setTimeRangeError(null);
      }
  }
  
  const saveAllData = useCallback(async (data: SleepEntry[]) => {
      const sortedData = data.sort((a, b) => new Date(a.endTime).getTime() - new Date(b.endTime).getTime());
      setAllData(sortedData);
      if (user) {
        await setCollectionData('users', user.uid, 'sleepData', sortedData);
      } else {
        localStorage.setItem('sleepData', JSON.stringify(sortedData));
      }
  }, [user]);

  const handleSaveEntry = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const form = e.currentTarget;
      const startTimeInput = form.elements.namedItem('start-time') as HTMLInputElement;
      const endTimeInput = form.elements.namedItem('end-time') as HTMLInputElement;
      const createdAtInput = form.elements.namedItem('createdAt') as HTMLInputElement | null;

      const startTime = startTimeInput.value;
      const endTime = endTimeInput.value;

      if (!startTime || !endTime) {
          toast({
              title: t.invalidInputToast,
              description: t.invalidInputDescription,
              variant: "destructive"
          });
          return;
      }

      const start = new Date(startTime).getTime();
      const end = new Date(endTime).getTime();
      
      if(end <= start) {
        toast({
          title: t.invalidInputToast,
          description: t.endTimeAfterStartTimeError,
          variant: "destructive"
        });
        return;
      }

      const durationMs = end - start;
      const durationHours = durationMs / (1000 * 60 * 60);
      
      const newEntry: SleepEntry = { 
        startTime: startTime, 
        endTime: endTime,
        value: durationHours,
        createdAt: createdAtInput?.value ? new Date(createdAtInput.value).toISOString() : new Date().toISOString(),
        isDeleted: false,
      };

      const updatedData = [...allData, newEntry];
      await saveAllData(updatedData);

      toast({
          title: t.entrySavedToast
      });

      form.reset();
      const now = new Date().toISOString().substring(0, 16);
      (form.elements.namedItem('start-time') as HTMLInputElement).value = now;
      (form.elements.namedItem('end-time') as HTMLInputElement).value = now;
      if (showMetadataEditor && form.elements.namedItem('createdAt')) {
        (form.elements.namedItem('createdAt') as HTMLInputElement).value = now;
      }
  }

  const handleUpdateEntry = useCallback(async (updatedEntry: HistoryLogEntry) => {
    const start = new Date(updatedEntry.startTime as string).getTime();
    const end = new Date(updatedEntry.endTime as string).getTime();
    if(end <= start) {
      toast({ title: t.invalidInputToast, description: t.endTimeAfterStartTimeError, variant: "destructive" });
      return;
    }
    const durationMs = end - start;
    const durationHours = durationMs / (1000 * 60 * 60);

    const updatedData = allData.map(entry => 
      entry.createdAt === updatedEntry.createdAt ? { ...entry, ...updatedEntry, value: durationHours } as SleepEntry : entry
    );
    await saveAllData(updatedData);
    toast({ title: t.entryUpdatedToast });
  }, [allData, saveAllData, t.entryUpdatedToast, t.invalidInputToast, t.endTimeAfterStartTimeError, toast]);
  
  const handleRestoreEntry = useCallback(async (entryToRestore: HistoryLogEntry) => {
      const updatedData = allData.map(entry =>
          entry.createdAt === entryToRestore.createdAt ? { ...entry, isDeleted: false } : entry
      );
      await saveAllData(updatedData);
      toast({ title: t.entryRestoredToast });
  }, [allData, saveAllData, t.entryRestoredToast]);

  const handleDeleteEntry = useCallback(async (entryToDelete: HistoryLogEntry) => {
    const updatedData = allData.map(entry =>
      entry.createdAt === entryToDelete.createdAt ? { ...entry, isDeleted: true } : entry
    );
    await saveAllData(updatedData);
    toast({
      title: t.entryDeletedToast,
      action: <Button variant="secondary" onClick={() => handleRestoreEntry(entryToDelete)}>{t.undoButton}</Button>
    });
  }, [allData, saveAllData, t.entryDeletedToast, t.undoButton, handleRestoreEntry]);

  const handlePermanentDeleteEntry = useCallback(async (entryToDelete: HistoryLogEntry) => {
      const updatedData = allData.filter(entry => entry.createdAt !== entryToDelete.createdAt);
      await saveAllData(updatedData);
      toast({ title: t.entryPermanentlyDeletedToast, variant: "destructive" });
  }, [allData, saveAllData, t.entryPermanentlyDeletedToast]);

  const chartValueFormatter = useMemo(() => {
    return (value: number) => {
        const hours = Math.floor(value);
        const minutes = Math.round((value - hours) * 60);
        return `${hours}h ${minutes}m`;
    }
  }, []);
  
  const historyColumns = [
    { key: 'startTime', label: t.startTimeLabel, type: 'datetime-local' as const },
    { key: 'endTime', label: t.endTimeLabel, type: 'datetime-local' as const },
  ];

  if (!isMounted) {
    return null;
  }

  return (
    <div className="space-y-6">
    <div className="grid gap-6 md:grid-cols-3">
      <div className="md:col-span-2 space-y-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle className="font-headline">{t.title}</CardTitle>
                <CardDescription>{t.description}</CardDescription>
            </div>
            <Sheet>
                <SheetTrigger asChild>
                    <Button variant="outline" size="icon">
                        <Settings className="h-4 w-4" />
                    </Button>
                </SheetTrigger>
                <SheetContent>
                    <SheetHeader>
                        <SheetTitle>{t.settingsTitle}</SheetTitle>
                        <SheetDescription>{t.settingsDescription}</SheetDescription>
                    </SheetHeader>
                    <div className="grid gap-6 py-6">
                        <div className="space-y-2">
                            <Label>{t.timeRangeLabel}</Label>
                             <div className="flex items-start gap-2">
                                <div className='flex-1'>
                                    <Input 
                                      type="number" 
                                      value={timeRangeInput ?? ''}
                                      onChange={handleTimeValueChange}
                                      placeholder="e.g. 7"
                                      className={timeRangeError ? 'border-destructive' : ''}
                                    />
                                    {timeRangeError && <p className="text-xs text-destructive mt-1">{timeRangeError}</p>}
                                </div>
                                <Select value={timeRangeUnitInput} onValueChange={handleTimeUnitsChange}>
                                    <SelectTrigger className="w-32">
                                        <SelectValue placeholder="Select unit" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="days">{t.days}</SelectItem>
                                        <SelectItem value="weeks">{t.weeks}</SelectItem>
                                        <SelectItem value="months">{t.months}</SelectItem>
                                        <SelectItem value="years">{t.years}</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                         <div className="space-y-2">
                            <Label>{t.referenceLineLabel}</Label>
                            <Input 
                              type="number" 
                              placeholder="e.g. 8" 
                              value={referenceLineInput ?? ''} 
                              onChange={(e) => setReferenceLineInput(isNaN(e.target.valueAsNumber) ? undefined : e.target.valueAsNumber)}
                            />
                        </div>
                        <Button onClick={handleApplySettings}>{t.applyButton}</Button>
                    </div>
                </SheetContent>
            </Sheet>
          </CardHeader>
          <CardContent>
             {isLoadingData ? (
                <div className="flex items-center justify-center h-[300px]">
                    <p className="text-muted-foreground">{t.loading}</p>
                </div>
            ) : chartData.length > 0 ? (
              <ProgressChart 
                data={displayedChartData} 
                dataKey="value" 
                timeRange={activeTimeRange}
                refLine1={activeReferenceLine}
                unit="h"
                valueFormatter={chartValueFormatter}
              />
            ) : (
                <div className="flex flex-col items-center justify-center h-[300px] text-center">
                    <LineChart className="h-12 w-12 text-muted-foreground" />
                    <p className="mt-4 font-semibold">{t.noData}</p>
                    <p className="text-sm text-muted-foreground">{t.noDataDescription}</p>
                </div>
            )}
          </CardContent>
        </Card>
        {allData.length > 0 && (
            <Collapsible>
              <CollapsibleTrigger asChild>
                <Button variant="outline" className="w-full">
                  <History className="mr-2 h-4 w-4" />
                  {t.historyButton}
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <Card className="mt-4">
                  <div className="overflow-x-auto">
                    <HistoryLog
                      data={allData}
                      columns={historyColumns}
                      onUpdate={handleUpdateEntry}
                      onDelete={handleDeleteEntry}
                      onRestore={handleRestoreEntry}
                      onPermanentDelete={handlePermanentDeleteEntry}
                      displayTime={false}
                      valueFormatter={(value) => `${chartValueFormatter(value as number)}`}
                      showMetadataEditor={showMetadataEditor}
                      translations={{
                        title: t.historyButton,
                        measurementTime: t.measurementTimeLabel,
                        createdAt: t.createdAtLabel,
                        value: "Duration",
                        edit: "Edit",
                        delete: "Delete",
                        restore: "Restore",
                        permanentDelete: "Delete permanently",
                        cancel: "Cancel",
                        save: "Save",
                        confirmDeleteTitle: "Are you sure?",
                        confirmDeleteDescription: "This will move the entry to the trash. You can restore it later.",
                        confirmPermanentDeleteDescription: "This action cannot be undone and the entry will be lost forever.",
                      }}
                    />
                  </div>
                </Card>
              </CollapsibleContent>
            </Collapsible>
        )}
      </div>
      <div>
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">{t.logEntryTitle}</CardTitle>
            <CardDescription>{t.logEntryDescription}</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={handleSaveEntry}>
               <div className="space-y-2">
                <Label htmlFor="start-time">{t.startTimeLabel}</Label>
                <Input id="start-time" name="start-time" type="datetime-local" defaultValue={new Date().toISOString().substring(0, 16)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end-time">{t.endTimeLabel}</Label>
                <Input id="end-time" name="end-time" type="datetime-local" defaultValue={new Date().toISOString().substring(0, 16)} required />
              </div>
              {showMetadataEditor && (
                <div className="space-y-2">
                  <Label htmlFor="createdAt">{t.createdAtLabel}</Label>
                  <Input id="createdAt" name="createdAt" type="datetime-local" defaultValue={new Date().toISOString().substring(0, 16)} />
                </div>
              )}
              <Button type="submit" className="w-full">{t.saveButton}</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  </div>
  );
}
