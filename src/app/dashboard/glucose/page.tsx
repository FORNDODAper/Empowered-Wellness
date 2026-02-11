
'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ProgressChart } from '@/components/dashboard/progress-chart';
import { Settings, History } from 'lucide-react';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { onAuthStateChanged, type IUser } from '@/lib/firebase/auth-wrapper';
import { getCollectionData, setCollectionData } from '@/lib/firebase/firestore';
import { useDashboardPage } from '@/hooks/use-dashboard-page';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { HistoryLog, type HistoryLogEntry } from '@/components/dashboard/history-log';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import React from 'react';

const content = {
  en: {
    title: "Glucose Progress",
    description: "Your glucose level trend.",
    settingsTitle: "Chart Settings",
    settingsDescription: "Customize the appearance of your glucose chart.",
    timeRangeLabel: "Time Range",
    days: "Days",
    weeks: "Weeks",
    months: "Months",
    years: "Years",
    referenceLineLabel: "Reference Line",
    applyButton: "Apply Settings",
    settingsAppliedToast: "Settings Applied!",
    settingsAppliedDescription: "Your chart settings have been updated.",
    loading: "Loading chart data...",
    logEntryTitle: "Log New Entry",
    logEntryDescription: "Add your current glucose level.",
    glucoseLabel: (unit: string) => `Glucose (${unit})`,
    measurementTimeLabel: "Measurement Time",
    saveButton: "Save Entry",
    invalidInputToast: "Invalid Input",
    invalidInputDescription: "Please enter a valid glucose level and date.",
    entrySavedToast: "Entry Saved!",
    entrySavedDescription: (glucose: number, unit: string, date: string) => `Glucose level of ${glucose} ${unit} saved for ${date}.`,
    timeRangeError: (unit: string, min: number, max: number) => `For ${unit}, please enter a number between ${min} and ${max}.`,
    timeRangeEmptyError: "Please enter a value.",
    noData: "No data yet.",
    noDataDescription: "Add your first entry to see your progress chart.",
    unitLabel: "Unit",
    createdAtLabel: "Record Creation Time (Metadata)",
    historyButton: "History",
    entryUpdatedToast: "Entry updated!",
    entryDeletedToast: "Entry deleted!",
    undoButton: "Undo",
    entryRestoredToast: "Entry restored!",
    entryPermanentlyDeletedToast: "Entry permanently deleted!",
  },
  es: {
    title: "Progreso de Glucosa",
    description: "Tu tendencia de nivel de glucosa.",
    settingsTitle: "Configuración del Gráfico",
    settingsDescription: "Personaliza la apariencia de tu gráfico de glucosa.",
    timeRangeLabel: "Rango de Tiempo",
    days: "Días",
    weeks: "Semanas",
    months: "Meses",
    years: "Años",
    referenceLineLabel: "Línea de Referencia",
    applyButton: "Aplicar Configuración",
    settingsAppliedToast: "¡Configuración Aplicada!",
    settingsAppliedDescription: "La configuración de tu gráfico ha sido actualizada.",
    loading: "Cargando datos del gráfico...",
    logEntryTitle: "Registrar Nueva Entrada",
    logEntryDescription: "Añade tu nivel de glucosa actual.",
    glucoseLabel: (unit: string) => `Glucosa (${unit})`,
    measurementTimeLabel: "Hora de la Medición",
    saveButton: "Guardar Entrada",
    invalidInputToast: "Entrada Inválida",
    invalidInputDescription: "Por favor, introduce un nivel de glucosa y fecha válidos.",
    entrySavedToast: "¡Entrada Guardada!",
    entrySavedDescription: (glucose: number, unit: string, date: string) => `Nivel de glucosa de ${glucose} ${unit} guardado para el ${date}.`,
    timeRangeError: (unit: string, min: number, max: number) => `Para ${unit}, por favor introduce un número entre ${min} y ${max}.`,
    timeRangeEmptyError: "Por favor, introduce un valor.",
    noData: "Aún no hay datos.",
    noDataDescription: "Añade tu primera entrada para ver tu gráfico de progreso.",
    unitLabel: "Unidad",
    createdAtLabel: "Hora de Creación del Registro (Metadatos)",
    historyButton: "Historial",
    entryUpdatedToast: "¡Entrada actualizada!",
    entryDeletedToast: "¡Entrada eliminada!",
    undoButton: "Deshacer",
    entryRestoredToast: "¡Entrada restaurada!",
    entryPermanentlyDeletedToast: "¡Entrada eliminada permanentemente!",
  },
  pt: {
    title: "Progresso de Glicose",
    description: "Sua tendência de nível de glicose.",
    settingsTitle: "Configurações do Gráfico",
    settingsDescription: "Personalize a aparência do seu gráfico de glicose.",
    timeRangeLabel: "Intervalo de Tempo",
    days: "Dias",
    weeks: "Semanas",
    months: "Meses",
    years: "Anos",
    referenceLineLabel: "Linha de Referência",
    applyButton: "Aplicar Configurações",
    settingsAppliedToast: "Configurações Aplicadas!",
    settingsAppliedDescription: "As configurações do seu gráfico foram atualizadas.",
    loading: "Carregando dados do gráfico...",
    logEntryTitle: "Registar Nova Entrada",
    logEntryDescription: "Adicione o seu nível de glicose atual.",
    glucoseLabel: (unit: string) => `Glicose (${unit})`,
    measurementTimeLabel: "Hora da Medição",
    saveButton: "Salvar Entrada",
    invalidInputToast: "Entrada Inválida",
    invalidInputDescription: "Por favor, introduza um nível de glicose e data válidos.",
    entrySavedToast: "Entrada Salva!",
    entrySavedDescription: (glucose: number, unit: string, date: string) => `Nível de glicose de ${glucose} ${unit} salvo para ${date}.`,
    timeRangeError: (unit: string, min: number, max: number) => `Para ${unit}, por favor introduza um número entre ${min} e ${max}.`,
    timeRangeEmptyError: "Por favor, introduza um valor.",
    noData: "Nenhum dado ainda.",
    noDataDescription: "Adicione sua primeira entrada para ver seu gráfico de progresso.",
    unitLabel: "Unidade",
    createdAtLabel: "Hora de Criação do Registo (Metadatos)",
    historyButton: "Histórico",
    entryUpdatedToast: "Entrada atualizada!",
    entryDeletedToast: "Entrada eliminada!",
    undoButton: "Desfazer",
    entryRestoredToast: "Entrada restaurada!",
    entryPermanentlyDeletedToast: "Entrada eliminada permanentemente!",
  }
};

type GlucoseEntry = { measurementTime: string; value: number; createdAt: string; isDeleted?: boolean; }; // Always in mg/dL
type TimeRangeUnit = 'days' | 'weeks' | 'months' | 'years';
type GlucoseUnit = 'mg/dL' | 'mmol/L';

const timeRangeValidation = {
    days: { min: 1, max: 36500 },
    weeks: { min: 1, max: 5214 },
    months: { min: 1, max: 1200 },
    years: { min: 1, max: 100 },
};

const MGDL_TO_MMOLL = 0.0555;
const MMOLL_TO_MGDL = 18.0182;

export default function GlucoseTrackingPage() {
  const [user, setUser] = useState<IUser | null>(null);
  const [allData, setAllData] = useState<GlucoseEntry[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const { toast } = useToast();
  
  // Settings panel state
  const [timeRangeInput, setTimeRangeInput] = useState<number | undefined>(1);
  const [timeRangeUnitInput, setTimeRangeUnitInput] = useState<TimeRangeUnit>('months');
  const [referenceLineInput, setReferenceLineInput] = useState<number | undefined>(100);
  const [timeRangeError, setTimeRangeError] = useState<string | null>(null);

  // Active chart state
  const [activeTimeRange, setActiveTimeRange] = useState({ value: 1, unit: 'months' as TimeRangeUnit });
  const [activeReferenceLine, setActiveReferenceLine] = useState<number | undefined>(100);

  const { preferences, setPreferences, isMounted } = useDashboardPage();
  const { lang, glucoseUnit, showMetadataEditor } = preferences;
  const t = content[lang] || content['en'];

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(async (currentUser) => {
      setUser(currentUser);
      setIsLoadingData(true);
      if (currentUser) {
        const data = await getCollectionData<GlucoseEntry>('users', currentUser.uid, 'glucoseData');
        setAllData(data || []);
      } else {
        try {
          const savedData = localStorage.getItem('glucoseData');
          setAllData(savedData ? JSON.parse(savedData) : []);
        } catch (error) {
          console.error("Failed to parse glucose data from localStorage", error);
          setAllData([]);
        }
      }
      setIsLoadingData(false);
    });

    return () => unsubscribe();
  }, []);

  const convertGlucoseToMgDl = (value: number, from: GlucoseUnit): number => {
    if (from === 'mmol/L') {
        return value * MMOLL_TO_MGDL;
    }
    return value;
  };

  const convertGlucoseFromMgDl = (value: number, to: GlucoseUnit): number => {
    if (to === 'mmol/L') {
        return parseFloat((value * MGDL_TO_MMOLL).toFixed(1));
    }
    return value; 
  };
  
  const chartData = useMemo(() => allData.filter(d => !d.isDeleted), [allData]);

  const displayedChartData = useMemo(() => {
      return chartData.map(entry => ({
          ...entry,
          date: entry.measurementTime,
          value: convertGlucoseFromMgDl(entry.value, glucoseUnit)
      }));
  }, [chartData, glucoseUnit]);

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
    if(referenceLineInput !== undefined) {
      setActiveReferenceLine(convertGlucoseToMgDl(referenceLineInput, glucoseUnit));
    } else {
      setActiveReferenceLine(undefined);
    }
    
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

  const saveAllData = useCallback(async (data: GlucoseEntry[]) => {
      const sortedData = data.sort((a, b) => new Date(a.measurementTime).getTime() - new Date(b.measurementTime).getTime());
      setAllData(sortedData);
      if (user) {
        await setCollectionData('users', user.uid, 'glucoseData', sortedData);
      } else {
        localStorage.setItem('glucoseData', JSON.stringify(sortedData));
      }
  }, [user]);

  const handleSaveEntry = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const form = e.currentTarget;
      const glucoseInput = form.elements.namedItem('glucose') as HTMLInputElement;
      const measurementTimeInput = form.elements.namedItem('measurementTime') as HTMLInputElement;
      const createdAtInput = form.elements.namedItem('createdAt') as HTMLInputElement | null;

      const newGlucoseInSelectedUnit = glucoseInput.valueAsNumber;
      const measurementTime = measurementTimeInput.value;

      if (isNaN(newGlucoseInSelectedUnit) || !measurementTime) {
          toast({
              title: t.invalidInputToast,
              description: t.invalidInputDescription,
              variant: "destructive"
          });
          return;
      }
      
      const newGlucoseInMgdl = convertGlucoseToMgDl(newGlucoseInSelectedUnit, glucoseUnit);

      const newEntry: GlucoseEntry = { 
        measurementTime: measurementTime, 
        value: newGlucoseInMgdl,
        createdAt: createdAtInput?.value ? new Date(createdAtInput.value).toISOString() : new Date().toISOString(),
        isDeleted: false,
      };

      const updatedData = [...allData, newEntry];
      await saveAllData(updatedData);

      toast({
          title: t.entrySavedToast
      });

      form.reset();
      (form.elements.namedItem('measurementTime') as HTMLInputElement).value = new Date().toISOString().substring(0, 16);
       if (showMetadataEditor) {
        (form.elements.namedItem('createdAt') as HTMLInputElement).value = new Date().toISOString().substring(0, 16);
      }
  }

  const handleUpdateEntry = useCallback(async (updatedEntry: HistoryLogEntry) => {
    const valueInMgDl = convertGlucoseToMgDl(updatedEntry.value as number, glucoseUnit);
    const updatedData = allData.map(entry => 
      entry.createdAt === updatedEntry.createdAt 
        ? { ...entry, ...updatedEntry, value: valueInMgDl } 
        : entry
    );
    await saveAllData(updatedData);
    toast({ title: t.entryUpdatedToast });
  }, [allData, glucoseUnit, saveAllData, t.entryUpdatedToast]);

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
  
  const historyData = useMemo(() => {
    return allData.map(d => ({...d, value: convertGlucoseFromMgDl(d.value, glucoseUnit) }));
  }, [allData, glucoseUnit]);

  const historyColumns = [
    { key: 'value', label: t.glucoseLabel(glucoseUnit), type: 'number' as const, step: glucoseUnit === 'mmol/L' ? '0.1' : '1' }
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
                                <div className="flex-1">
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
                            <Label>{t.referenceLineLabel} ({glucoseUnit})</Label>
                            <Input 
                              type="number" 
                              placeholder={glucoseUnit === 'mg/dL' ? '100' : '5.5'}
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
            ) : (
              <ProgressChart 
                data={displayedChartData} 
                dataKey="value" 
                unit={` ${glucoseUnit}`}
                refLine1={activeReferenceLine ? convertGlucoseFromMgDl(activeReferenceLine, glucoseUnit) : undefined}
                timeRange={activeTimeRange}
                noDataMessage={t.noData}
                noDataDescription={t.noDataDescription}
              />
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
                          data={historyData}
                          columns={historyColumns}
                          onUpdate={handleUpdateEntry}
                          onDelete={handleDeleteEntry}
                          onRestore={handleRestoreEntry}
                          onPermanentDelete={handlePermanentDeleteEntry}
                          displayTime={true}
                          showMetadataEditor={showMetadataEditor}
                          translations={{
                            title: t.historyButton,
                            measurementTime: t.measurementTimeLabel,
                            createdAt: t.createdAtLabel,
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
                <Label htmlFor="unit">{t.unitLabel}</Label>
                <RadioGroup 
                  value={glucoseUnit} 
                  onValueChange={(value) => setPreferences({ glucoseUnit: value as GlucoseUnit})}
                  className="flex gap-4"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="mg/dL" id="mgdL" />
                    <Label htmlFor="mgdL">mg/dL</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="mmol/L" id="mmolL" />
                    <Label htmlFor="mmolL">mmol/L</Label>
                  </div>
                </RadioGroup>
              </div>
              <div className="space-y-2">
                <Label htmlFor="glucose">{t.glucoseLabel(glucoseUnit)}</Label>
                <Input id="glucose" name="glucose" type="number" placeholder={glucoseUnit === 'mg/dL' ? '98' : '5.4'} required step={glucoseUnit === 'mmol/L' ? '0.1' : '1'} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="measurementTime">{t.measurementTimeLabel}</Label>
                <Input id="measurementTime" name="measurementTime" type="datetime-local" defaultValue={new Date().toISOString().substring(0, 16)} required />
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
