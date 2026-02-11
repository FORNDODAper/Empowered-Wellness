
'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { onAuthStateChanged, type IUser } from '@/lib/firebase/auth-wrapper';
import { getCollectionData, setCollectionData } from '@/lib/firebase/firestore';
import { useDashboardPage } from '@/hooks/use-dashboard-page';
import { HistoryLog, type HistoryLogEntry, type HistoryLogColumn } from '@/components/dashboard/history-log';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import React from 'react';
import { Calendar } from '@/components/ui/calendar';
import { History, Info } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

type CycleEntry = {
  id: string;
  startDate: string;
  endDate: string;
  value: number; // Period duration
  createdAt: string;
  isDeleted?: boolean;
};

const content = {
  en: {
    title: "Menstrual Cycle",
    description: "Track your cycle and understand your patterns.",
    logEntryTitle: "Log New Period",
    logEntryDescription: "Enter the start and (optional) end date of your period.",
    startDateLabel: "Start Date",
    endDateLabel: "End Date (Optional)",
    saveButton: "Save Entry",
    entrySavedToast: "Entry Saved!",
    invalidInputToast: "Invalid Input",
    invalidInputDescription: "Please select a valid start date.",
    historyButton: "History",
    entryUpdatedToast: "Entry updated!",
    entryDeletedToast: "Entry deleted!",
    undoButton: "Undo",
    entryRestoredToast: "Entry restored!",
    entryPermanentlyDeletedToast: "Entry permanently deleted!",
    createdAtLabel: "Record Creation Time (Metadata)",
    calendarTitle: "Your Cycle Calendar",
    legendPeriod: "Period Days",
    legendPredicted: "Predicted Period",
    cycleInfoTitle: "Cycle Insights",
    avgCycleLength: "Average Cycle Length",
    avgPeriodLength: "Average Period Length",
    nextPredictedPeriod: "Next Predicted Period",
    days: "days",
  },
  es: {
    title: "Ciclo Menstrual",
    description: "Sigue tu ciclo y entiende tus patrones.",
    logEntryTitle: "Registrar Nuevo Período",
    logEntryDescription: "Introduce la fecha de inicio y (opcional) de fin de tu período.",
    startDateLabel: "Fecha de Inicio",
    endDateLabel: "Fecha de Fin (Opcional)",
    saveButton: "Guardar Entrada",
    entrySavedToast: "¡Entrada Guardada!",
    invalidInputToast: "Entrada Inválida",
    invalidInputDescription: "Por favor, selecciona una fecha de inicio válida.",
    historyButton: "Historial",
    entryUpdatedToast: "¡Entrada actualizada!",
    entryDeletedToast: "¡Entrada eliminada!",
    undoButton: "Deshacer",
    entryRestoredToast: "¡Entrada restaurada!",
    entryPermanentlyDeletedToast: "¡Entrada eliminada permanentemente!",
    createdAtLabel: "Hora de Creación del Registro (Metadatos)",
    calendarTitle: "Calendario de tu Ciclo",
    legendPeriod: "Días del Período",
    legendPredicted: "Período Previsto",
    cycleInfoTitle: "Información del Ciclo",
    avgCycleLength: "Duración Promedio del Ciclo",
    avgPeriodLength: "Duración Promedio del Período",
    nextPredictedPeriod: "Próximo Período Previsto",
    days: "días",
  },
  pt: {
    title: "Ciclo Menstrual",
    description: "Acompanhe seu ciclo e entenda seus padrões.",
    logEntryTitle: "Registar Novo Período",
    logEntryDescription: "Introduza a data de início e (opcional) de fim do seu período.",
    startDateLabel: "Data de Início",
    endDateLabel: "Data de Fim (Opcional)",
    saveButton: "Salvar Entrada",
    entrySavedToast: "Entrada Salva!",
    invalidInputToast: "Entrada Inválida",
    invalidInputDescription: "Por favor, selecione uma data de início válida.",
    historyButton: "Histórico",
    entryUpdatedToast: "Entrada atualizada!",
    entryDeletedToast: "Entrada eliminada!",
    undoButton: "Desfazer",
    entryRestoredToast: "Entrada restaurada!",
    entryPermanentlyDeletedToast: "Entrada eliminada permanentemente!",
    createdAtLabel: "Hora de Criação do Registo (Metadatos)",
    calendarTitle: "Calendário do seu Ciclo",
    legendPeriod: "Dias do Período",
    legendPredicted: "Período Previsto",
    cycleInfoTitle: "Informações do Ciclo",
    avgCycleLength: "Duração Média do Ciclo",
    avgPeriodLength: "Duração Média do Período",
    nextPredictedPeriod: "Próximo Período Previsto",
    days: "dias",
  }
};

const DEFAULT_PERIOD_LENGTH = 5;
const DEFAULT_CYCLE_LENGTH = 28;

const calculateDuration = (start: string | Date, end: string | Date) => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    // Add 1 because the difference between two dates doesn't include the start day.
    return (endDate.getTime() - startDate.getTime()) / (1000 * 3600 * 24) + 1;
}

export default function MenstrualCyclePage() {
  const { lang, isMounted, showMetadataEditor } = useDashboardPage();
  const [user, setUser] = useState<IUser | null>(null);
  const [allData, setAllData] = useState<CycleEntry[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const { toast } = useToast();
  const t = content[lang] || content['en'];
  const [month, setMonth] = useState(new Date());

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(async (currentUser) => {
      setUser(currentUser);
      setIsLoadingData(true);
      if (currentUser) {
        const data = await getCollectionData<CycleEntry>('users', currentUser.uid, 'menstrualData');
        setAllData(data || []);
      } else {
        try {
          const savedData = localStorage.getItem('menstrualData');
          setAllData(savedData ? JSON.parse(savedData) : []);
        } catch (error) {
          console.error("Failed to parse menstrual data from localStorage", error);
          setAllData([]);
        }
      }
      setIsLoadingData(false);
    });
    return () => unsubscribe();
  }, []);

  const activeData = useMemo(() => allData.filter(d => !d.isDeleted).sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()), [allData]);

  const cycleStats = useMemo(() => {
    const calculateAverage = (values: number[]) => {
      if (values.length === 0) return 0;
      const sum = values.reduce((a, b) => a + b, 0);
      return Math.round(sum / values.length);
    };

    const periodLengths = activeData.map(d => d.value);
    const cycleLengths = [];
    if (activeData.length > 1) {
      for (let i = 1; i < activeData.length; i++) {
        const prevStart = new Date(activeData[i - 1].startDate);
        const currentStart = new Date(activeData[i].startDate);
        cycleLengths.push((currentStart.getTime() - prevStart.getTime()) / (1000 * 3600 * 24));
      }
    }
    
    const avgPeriodLength = calculateAverage(periodLengths);
    const avgCycleLength = calculateAverage(cycleLengths);

    return { 
      avgPeriodLength: avgPeriodLength > 0 ? avgPeriodLength : DEFAULT_PERIOD_LENGTH,
      avgCycleLength: avgCycleLength > 0 ? avgCycleLength : DEFAULT_CYCLE_LENGTH 
    };
  }, [activeData]);

  const predictedPeriod = useMemo(() => {
    if (activeData.length === 0) return null;
    const lastCycle = activeData[activeData.length - 1];
    const lastStartDate = new Date(lastCycle.startDate);
    const nextStartDate = new Date(lastStartDate);
    nextStartDate.setDate(lastStartDate.getDate() + cycleStats.avgCycleLength);
    const nextEndDate = new Date(nextStartDate);
    nextEndDate.setDate(nextStartDate.getDate() + cycleStats.avgPeriodLength - 1);
    return { startDate: nextStartDate, endDate: nextEndDate };
  }, [activeData, cycleStats]);

  const saveAllData = useCallback(async (data: CycleEntry[]) => {
    const sortedData = data.sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
    setAllData(sortedData);
    if (user) {
      await setCollectionData('users', user.uid, 'menstrualData', sortedData);
    } else {
      localStorage.setItem('menstrualData', JSON.stringify(sortedData));
    }
  }, [user]);

  const handleSaveEntry = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const startDateInput = form.elements.namedItem('start-date') as HTMLInputElement;
    const endDateInput = form.elements.namedItem('end-date') as HTMLInputElement;
    const createdAtInput = form.elements.namedItem('createdAt') as HTMLInputElement | null;

    const startDateValue = startDateInput.value;
    if (!startDateValue) {
      toast({ title: t.invalidInputToast, description: t.invalidInputDescription, variant: "destructive" });
      return;
    }

    const startDate = new Date(startDateValue);
    let endDate;
    if(endDateInput.value) {
        endDate = new Date(endDateInput.value);
    } else {
        endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + cycleStats.avgPeriodLength - 1);
    }

    const newEntry: CycleEntry = {
      id: `cycle_${new Date().getTime()}`,
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
      value: calculateDuration(startDate, endDate),
      createdAt: createdAtInput?.value ? new Date(createdAtInput.value).toISOString() : new Date().toISOString(),
      isDeleted: false,
    };

    const updatedData = [...allData, newEntry];
    await saveAllData(updatedData);
    toast({ title: t.entrySavedToast });
    form.reset();
  };
  
  const handleRestoreEntry = useCallback(async (entryToRestore: HistoryLogEntry) => {
    const updatedData = allData.map(entry =>
      entry.id === entryToRestore.id ? { ...entry, isDeleted: false } : entry
    );
    await saveAllData(updatedData);
    toast({ title: t.entryRestoredToast });
  }, [allData, saveAllData, t.entryRestoredToast]);

  const handleUpdateEntry = useCallback(async (updatedEntry: HistoryLogEntry) => {
    const updatedData = allData.map(entry =>
      entry.id === updatedEntry.id ? { ...entry, ...updatedEntry, value: calculateDuration(updatedEntry.startDate as string, updatedEntry.endDate as string) } as CycleEntry : entry
    );
    await saveAllData(updatedData);
    toast({ title: t.entryUpdatedToast });
  }, [allData, saveAllData, t.entryUpdatedToast]);

  const handleDeleteEntry = useCallback(async (entryToDelete: HistoryLogEntry) => {
    const updatedData = allData.map(entry =>
      entry.id === entryToDelete.id ? { ...entry, isDeleted: true } : entry
    );
    await saveAllData(updatedData);
    toast({
      title: t.entryDeletedToast,
      action: <Button variant="secondary" onClick={() => handleRestoreEntry(entryToDelete)}>{t.undoButton}</Button>
    });
  }, [allData, saveAllData, t.entryDeletedToast, t.undoButton, handleRestoreEntry]);

  const handlePermanentDeleteEntry = useCallback(async (entryToDelete: HistoryLogEntry) => {
    const updatedData = allData.filter(entry => entry.id !== entryToDelete.id);
    await saveAllData(updatedData);
    toast({ title: t.entryPermanentlyDeletedToast, variant: "destructive" });
  }, [allData, saveAllData, t.entryPermanentlyDeletedToast]);

  const historyColumns: HistoryLogColumn[] = [
    { key: 'startDate', label: "Start Date", type: 'date' },
    { key: 'endDate', label: "End Date", type: 'date' },
    { key: 'value', label: "Period Length (days)", type: "number-text", text: "days" },
  ];
  
  const formatDateForInput = (dateStr: string) => dateStr.split('T')[0];

  const historyData: HistoryLogEntry[] = useMemo(() => {
    return allData.map(d => ({
        id: d.id,
        value: d.value,
        measurementTime: d.startDate, // Use start date for sorting/display
        isDeleted: d.isDeleted,
        createdAt: d.createdAt,
        startDate: formatDateForInput(d.startDate),
        endDate: formatDateForInput(d.endDate)
    }));
  }, [allData]);

  const modifiers = useMemo(() => {
    const periodDays = activeData.flatMap(cycle => {
        const dates = [];
        let current = new Date(new Date(cycle.startDate).toISOString().slice(0, 10));
        const end = new Date(new Date(cycle.endDate).toISOString().slice(0, 10));
        while(current <= end) {
            dates.push(new Date(current));
            current.setDate(current.getDate() + 1);
        }
        return dates;
    });

    const predictedDays: Date[] = [];
    if (predictedPeriod) {
        let current = new Date(predictedPeriod.startDate);
        const end = new Date(predictedPeriod.endDate);
        while (current <= end) {
            predictedDays.push(new Date(current));
            current.setDate(current.getDate() + 1);
        }
    }

    return { period: periodDays, predicted: predictedDays };
}, [activeData, predictedPeriod]);

  const modifiersStyles = {
    period: {
      backgroundColor: 'hsl(var(--primary))',
      color: 'hsl(var(--primary-foreground))',
    },
    predicted: {
      backgroundColor: 'hsl(var(--primary) / 0.3)',
    }
  };


  if (!isMounted) return null;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">{t.calendarTitle}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center">
              <Calendar
                mode="range"
                month={month}
                onMonthChange={setMonth}
                modifiers={modifiers}
                modifiersStyles={modifiersStyles}
                className="p-0"
              />
              <div className="flex gap-4 mt-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full" style={modifiersStyles.period} />
                  <span>{t.legendPeriod}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full" style={modifiersStyles.predicted} />
                  <span>{t.legendPredicted}</span>
                </div>
              </div>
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
                           <HistoryLog
                              data={historyData}
                              columns={historyColumns}
                              onUpdate={handleUpdateEntry}
                              onDelete={handleDeleteEntry}
                              onRestore={handleRestoreEntry}
                              onPermanentDelete={handlePermanentDeleteEntry}
                              showMetadataEditor={showMetadataEditor}
                              translations={{
                                title: t.historyButton,
                                measurementTime: t.startDateLabel,
                                value: "Period Length",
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
                      </Card>
                  </CollapsibleContent>
              </Collapsible>
          )}
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">{t.logEntryTitle}</CardTitle>
              <CardDescription>{t.logEntryDescription}</CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={handleSaveEntry}>
                <div className="space-y-2">
                  <Label htmlFor="start-date">{t.startDateLabel}</Label>
                  <Input id="start-date" name="start-date" type="date" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end-date">{t.endDateLabel}</Label>
                  <Input id="end-date" name="end-date" type="date" />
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
           <Card>
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <Info className="h-5 w-5" />
                {t.cycleInfoTitle}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>{t.avgPeriodLength}:</span>
                <span className="font-medium">{cycleStats.avgPeriodLength} {t.days}</span>
              </div>
              <div className="flex justify-between">
                <span>{t.avgCycleLength}:</span>
                <span className="font-medium">{cycleStats.avgCycleLength} {t.days}</span>
              </div>
               {predictedPeriod && (
                <div className="flex justify-between pt-2">
                  <span>{t.nextPredictedPeriod}:</span>
                  <span className="font-medium">{predictedPeriod.startDate.toLocaleDateString()}</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
