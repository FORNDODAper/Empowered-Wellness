
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { StatCard } from '@/components/dashboard/stat-card';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Lightbulb, BarChart, Droplets, HeartPulse, RefreshCw, Bed, LineChart, HeartHandshake, BookOpen } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { onAuthStateChanged, type IUser } from '@/lib/firebase/auth-wrapper';
import { getCollectionData } from '@/lib/firebase/firestore';
import { useDashboardPage } from '@/hooks/use-dashboard-page';
import { ProgressChart } from '@/components/dashboard/progress-chart';
import { Calendar } from '@/components/ui/calendar';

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
    defaultUser: "User",
    greeting: "Hello",
    description: "Here's a summary of your health and wellness journey.",
    weight: "Weight",
    glucose: "Glucose",
    bloodPressure: "Blood Pressure",
    sleep: "Sleep",
    sleepUnit: "hours",
    menstrualCycle: "Menstrual Cycle",
    lastPeriod: "Last period start",
    noData: "N/A",
    noDataYet: "No data yet",
    onDate: "on",
    motivationTitle: "Daily Motivation",
    newQuoteButton: "New Quote",
    noQuotesMessage: "You've deleted all quotes.",
    noQuotesSuggestion: "You can restore the defaults in the Quote Vault.",
    limitToastTitle: "Limit Reached",
    limitToastDescription: "For your mental health, you cannot make so many changes. The counter will reset tomorrow at this same time.",
    recentActivityTitle: "Recent Activity",
    noRecentData: "No recent data to display.",
    last7days: "Last 7 days",
    legendPeriod: "Period Days",
    legendPredicted: "Predicted Period",
  },
  es: {
    defaultUser: "Usuario",
    greeting: "Hola",
    description: "Aquí tienes un resumen de tu viaje de salud y bienestar.",
    weight: "Peso",
    glucose: "Glucosa",
    bloodPressure: "Presión Arterial",
    sleep: "Sueño",
    sleepUnit: "horas",
    menstrualCycle: "Ciclo Menstrual",
    lastPeriod: "Inicio del último período",
    noData: "N/D",
    noDataYet: "Aún no hay datos",
    onDate: "el",
    motivationTitle: "Motivación Diaria",
    newQuoteButton: "Nueva Cita",
    noQuotesMessage: "Eliminaste todas las citas.",
    noQuotesSuggestion: "Puedes restaurar las predeterminadas en el Almacén de Citas.",
    limitToastTitle: "Límite Alcanzado",
    limitToastDescription: "Por tu salud mental, no puedes hacer tantos cambios. El contador se reiniciará mañana a esta misma hora.",
    recentActivityTitle: "Actividad Reciente",
    noRecentData: "No hay datos recientes para mostrar.",
    last7days: "Últimos 7 días",
    legendPeriod: "Días del Período",
    legendPredicted: "Período Previsto",
  },
  pt: {
    defaultUser: "Utilizador",
    greeting: "Olá",
    description: "Aqui está um resumo da sua jornada de saúde e bem-estar.",
    weight: "Peso",
    glucose: "Glicose",
    bloodPressure: "Pressão Arterial",
    sleep: "Sono",
    sleepUnit: "horas",
    menstrualCycle: "Ciclo Menstrual",
    lastPeriod: "Início do último período",
    noData: "N/A",
    noDataYet: "Nenhum dado ainda",
    onDate: "em",
    motivationTitle: "Motivação Diária",
    newQuoteButton: "Nova Citação",
    noQuotesMessage: "Você excluiu todas as citações.",
    noQuotesSuggestion: "Você pode restaurar as padrões no Cofre de Citações.",
    limitToastTitle: "Limite Atingido",
    limitToastDescription: "Para sua saúde mental, você não pode fazer tantas alterações. O contador será reiniciado amanhã a esta mesma hora.",
    recentActivityTitle: "Atividade Recente",
    noRecentData: "Nenhum dado recente para exibir.",
    last7days: "Últimos 7 dias",
    legendPeriod: "Dias do Período",
    legendPredicted: "Período Previsto",
  }
};

type QuoteLimitInfo = {
  count: number;
  resetTime: number | null;
};

type WeightEntry = { measurementTime: string; value: number; isDeleted?: boolean; createdAt: string; };
type GlucoseEntry = { measurementTime: string; value: number; isDeleted?: boolean; createdAt: string; };
type BpEntry = { measurementTime: string; systolic: number; diastolic: number; isDeleted?: boolean; createdAt: string; };
type SleepEntry = { startTime: string; endTime: string; value: number; isDeleted?: boolean; createdAt: string; };
type CycleEntry = { startDate: string; endDate: string; value: number; isDeleted?: boolean; createdAt: string; };

const LBS_TO_KG = 0.453592;
const MGDL_TO_MMOLL = 0.0555;
const DEFAULT_PERIOD_LENGTH = 5;
const DEFAULT_CYCLE_LENGTH = 28;

const getRecentActivityCharts = (
    t: typeof content.en, 
    weightData: WeightEntry[], 
    glucoseData: GlucoseEntry[], 
    bpData: BpEntry[], 
    sleepData: SleepEntry[], 
    weightUnit: 'lbs' | 'kg', 
    glucoseUnit: 'mg/dL' | 'mmol/L'
) => {
    const convertWeightFromLbs = (value: number, to: 'lbs' | 'kg'): number => {
        return to === 'kg' ? parseFloat((value * LBS_TO_KG).toFixed(1)) : parseFloat(value.toFixed(1));
    };
    const convertGlucoseFromMgDl = (value: number, to: 'mg/dL' | 'mmol/L'): number => {
        return to === 'mmol/L' ? parseFloat((value * MGDL_TO_MMOLL).toFixed(1)) : value;
    };
    const sleepValueFormatter = (value: number) => {
        const hours = Math.floor(value);
        const minutes = Math.round((value - hours) * 60);
        return `${hours}h ${minutes}m`;
    };

    return [
      { 
        title: t.weight, 
        href: '/dashboard/weight',
        data: weightData.map(d => ({ ...d, date: d.measurementTime, value: convertWeightFromLbs(d.value, weightUnit) })), 
        dataKey: 'value', 
        unit: ` ${weightUnit}` 
      },
      { 
        title: t.glucose, 
        href: '/dashboard/glucose',
        data: glucoseData.map(d => ({ ...d, date: d.measurementTime, value: convertGlucoseFromMgDl(d.value, glucoseUnit) })), 
        dataKey: 'value', 
        unit: ` ${glucoseUnit}` 
      },
      { 
        title: t.bloodPressure, 
        href: '/dashboard/blood-pressure',
        data: bpData.map(d => ({ ...d, date: d.measurementTime })), 
        dataKey: 'systolic', 
        dataKey2: 'diastolic', 
        unit: ` mmHg` 
      },
      { 
        title: t.sleep, 
        href: '/dashboard/sleep',
        data: sleepData.map(d => ({ ...d, date: d.endTime })), 
        dataKey: 'value', 
        unit: 'h', 
        valueFormatter: sleepValueFormatter 
      },
    ].filter(chart => chart.data.length > 0);
};

export default function DashboardPage() {
  const [user, setUser] = useState<IUser | null>(null);
  const [userName, setUserName] = useState("");
  const [motivationalQuote, setMotivationalQuote] = useState<{quote: string, nonce: number}>({quote: '', nonce: 0});
  const [allQuotes, setAllQuotes] = useState(defaultMotivationalQuotes.en);
  const [calendarMonth, setCalendarMonth] = useState(new Date());
  
  const [latestWeight, setLatestWeight] = useState<WeightEntry | null>(null);
  const [latestGlucose, setLatestGlucose] = useState<GlucoseEntry | null>(null);
  const [latestBp, setLatestBp] = useState<BpEntry | null>(null);
  const [latestSleep, setLatestSleep] = useState<SleepEntry | null>(null);
  const [latestCycle, setLatestCycle] = useState<CycleEntry | null>(null);

  const [weightData, setWeightData] = useState<WeightEntry[]>([]);
  const [glucoseData, setGlucoseData] = useState<GlucoseEntry[]>([]);
  const [bpData, setBpData] = useState<BpEntry[]>([]);
  const [sleepData, setSleepData] = useState<SleepEntry[]>([]);
  const [cycleData, setCycleData] = useState<CycleEntry[]>([]);


  const { toast } = useToast();
  const { preferences, isMounted } = useDashboardPage();
  const { lang, weightUnit, glucoseUnit, showMenstrualCycle, quoteFrequency, showNewQuoteButton } = preferences;
  const t = content[lang] || content['en'];

  const loadDataForUser = useCallback(async (currentUser: IUser) => {
      setUserName(currentUser.displayName?.split(' ')[0] || 'User');
      
      const weightData = (await getCollectionData<WeightEntry>('users', currentUser.uid, 'weightData'))?.filter(d => !d.isDeleted) || [];
      const glucoseData = (await getCollectionData<GlucoseEntry>('users', currentUser.uid, 'glucoseData'))?.filter(d => !d.isDeleted) || [];
      const bpData = (await getCollectionData<BpEntry>('users', currentUser.uid, 'bpData'))?.filter(d => !d.isDeleted) || [];
      const sleepData = (await getCollectionData<SleepEntry>('users', currentUser.uid, 'sleepData'))?.filter(d => !d.isDeleted) || [];
      const cycleData = (await getCollectionData<CycleEntry>('users', currentUser.uid, 'menstrualData'))?.filter(d => !d.isDeleted).sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()) || [];
      
      setWeightData(weightData);
      setGlucoseData(glucoseData);
      setBpData(bpData);
      setSleepData(sleepData);
      setCycleData(cycleData);

      if (weightData?.length) setLatestWeight(weightData[weightData.length - 1]);
      if (glucoseData?.length) setLatestGlucose(glucoseData[glucoseData.length - 1]);
      if (bpData?.length) setLatestBp(bpData[bpData.length - 1]);
      if (sleepData?.length) setLatestSleep(sleepData[sleepData.length - 1]);
      if (cycleData?.length) setLatestCycle(cycleData[0]);

      const userQuotes = preferences.userMotivationalQuotes?.[lang];
      setAllQuotes(userQuotes || defaultMotivationalQuotes[lang]);

  }, [lang, preferences.userMotivationalQuotes]);

  const loadDataForLocal = useCallback(() => {
      setUserName(localStorage.getItem('userName')?.split(' ')[0] || '');

      const weightData = JSON.parse(localStorage.getItem('weightData') || '[]').filter((d: WeightEntry) => !d.isDeleted);
      const glucoseData = JSON.parse(localStorage.getItem('glucoseData') || '[]').filter((d: GlucoseEntry) => !d.isDeleted);
      const bpData = JSON.parse(localStorage.getItem('bpData') || '[]').filter((d: BpEntry) => !d.isDeleted);
      const sleepData = JSON.parse(localStorage.getItem('sleepData') || '[]').filter((d: SleepEntry) => !d.isDeleted);
      const cycleData = JSON.parse(localStorage.getItem('menstrualData') || '[]').filter((d: CycleEntry) => !d.isDeleted).sort((a: CycleEntry, b: CycleEntry) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
      
      setWeightData(weightData);
      setGlucoseData(glucoseData);
      setBpData(bpData);
      setSleepData(sleepData);
      setCycleData(cycleData);

      if (weightData?.length) setLatestWeight(weightData[weightData.length - 1]);
      if (glucoseData?.length) setLatestGlucose(glucoseData[glucoseData.length - 1]);
      if (bpData?.length) setLatestBp(bpData[bpData.length - 1]);
      if (sleepData?.length) setLatestSleep(sleepData[sleepData.length - 1]);
      if (cycleData?.length) setLatestCycle(cycleData[0]);
      
      const storedQuotesRaw = localStorage.getItem('userMotivationalQuotes');
      const storedQuotes = storedQuotesRaw ? JSON.parse(storedQuotesRaw) : {};
      const langQuotes = storedQuotes[lang];
      setAllQuotes(langQuotes || defaultMotivationalQuotes[lang]);
  }, [lang]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged((currentUser) => {
        setUser(currentUser);
        if (currentUser) {
            loadDataForUser(currentUser);
        } else {
            loadDataForLocal();
        }
    });

    return () => unsubscribe();
  }, [loadDataForUser, loadDataForLocal]);

  const getRandomQuote = useCallback(() => {
    if (!allQuotes || allQuotes.length === 0) return "";
    if (allQuotes.length === 1) return allQuotes[0];

    let newQuote = motivationalQuote.quote;
    let attempts = 0;
    while (newQuote === motivationalQuote.quote && attempts < 50) {
        const randomIndex = Math.floor(Math.random() * allQuotes.length);
        newQuote = allQuotes[randomIndex];
        attempts++;
    }
    return newQuote;
  }, [allQuotes, motivationalQuote.quote]);

  const getDaySpecificQuote = useCallback((quotesList: string[]) => {
    if (quotesList.length === 0) return "";
    const dayIndex = new Date().getDay();
    return quotesList[dayIndex % quotesList.length];
  }, []);
  
  useEffect(() => {
    if (allQuotes.length > 0) {
        let newQuote = '';
        switch (quoteFrequency) {
            case 'daily':
                newQuote = getDaySpecificQuote(allQuotes);
                break;
            case 'every-time':
                newQuote = getRandomQuote();
                break;
            default:
                newQuote = getDaySpecificQuote(allQuotes);
                break;
        }
        setMotivationalQuote(prev => ({ quote: newQuote, nonce: prev.nonce }));
    } else {
      setMotivationalQuote({quote: '', nonce: 0});
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quoteFrequency, allQuotes, getDaySpecificQuote]);

  const handleNewQuote = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const now = Date.now();
    let limitInfo: QuoteLimitInfo = { count: 0, resetTime: null };
    const storedLimitInfo = localStorage.getItem('quoteLimitInfo');
    
    if (storedLimitInfo) {
      limitInfo = JSON.parse(storedLimitInfo);
      if (limitInfo.resetTime && now > limitInfo.resetTime) {
        limitInfo = { count: 0, resetTime: null };
      }
    }

    if (limitInfo.count >= 16) {
      toast({
        title: t.limitToastTitle,
        description: t.limitToastDescription,
        variant: "destructive",
      });
      if (!limitInfo.resetTime) {
          limitInfo.resetTime = now + 24 * 60 * 60 * 1000;
          localStorage.setItem('quoteLimitInfo', JSON.stringify(limitInfo));
      }
      return;
    }

    limitInfo.count += 1;
    localStorage.setItem('quoteLimitInfo', JSON.stringify(limitInfo));

    setMotivationalQuote(prev => ({
        quote: getRandomQuote(),
        nonce: prev.nonce + 1
    }));
  };
  
  const formattedWeight = useMemo(() => {
    if (!latestWeight) return t.noData;
    const value = weightUnit === 'kg' 
      ? (latestWeight.value * LBS_TO_KG).toFixed(1) 
      : latestWeight.value.toFixed(1);
    return `${value} ${weightUnit}`;
  }, [latestWeight, weightUnit, t.noData]);
  
  const formattedGlucose = useMemo(() => {
    if (!latestGlucose) return t.noData;
    const value = glucoseUnit === 'mmol/L' 
      ? (latestGlucose.value * MGDL_TO_MMOLL).toFixed(1) 
      : latestGlucose.value.toFixed(0);
    return `${value} ${glucoseUnit}`;
  }, [latestGlucose, glucoseUnit, t.noData]);

  const getPeriod = (entry: { measurementTime: string } | null) => {
    if (!entry) return t.noDataYet;
    return `${t.onDate} ${new Date(entry.measurementTime).toLocaleDateString()}`;
  }

  const recentTimeRange = { value: 7, unit: 'days' as const };

  const recentActivityCharts = useMemo(() => {
    return getRecentActivityCharts(t, weightData, glucoseData, bpData, sleepData, weightUnit, glucoseUnit);
  }, [t, weightData, glucoseData, bpData, sleepData, weightUnit, glucoseUnit]);

  const activeCycleData = useMemo(() => cycleData.filter(d => !d.isDeleted).sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()), [cycleData]);

  const cycleStats = useMemo(() => {
    const calculateAverage = (values: number[]) => {
      if (values.length === 0) return 0;
      const sum = values.reduce((a, b) => a + b, 0);
      return Math.round(sum / values.length);
    };

    const periodLengths = activeCycleData.map(d => d.value);
    const cycleLengths = [];
    if (activeCycleData.length > 1) {
      for (let i = 1; i < activeCycleData.length; i++) {
        const prevStart = new Date(activeCycleData[i - 1].startDate);
        const currentStart = new Date(activeCycleData[i].startDate);
        cycleLengths.push((currentStart.getTime() - prevStart.getTime()) / (1000 * 3600 * 24));
      }
    }
    
    const avgPeriodLength = calculateAverage(periodLengths);
    const avgCycleLength = calculateAverage(cycleLengths);

    return { 
      avgPeriodLength: avgPeriodLength > 0 ? avgPeriodLength : DEFAULT_PERIOD_LENGTH,
      avgCycleLength: avgCycleLength > 0 ? avgCycleLength : DEFAULT_CYCLE_LENGTH 
    };
  }, [activeCycleData]);

  const predictedPeriod = useMemo(() => {
    if (activeCycleData.length === 0) return null;
    const lastCycle = activeCycleData[activeCycleData.length - 1];
    const lastStartDate = new Date(lastCycle.startDate);
    const nextStartDate = new Date(lastStartDate);
    nextStartDate.setDate(lastStartDate.getDate() + cycleStats.avgCycleLength);
    const nextEndDate = new Date(nextStartDate);
    nextEndDate.setDate(nextStartDate.getDate() + cycleStats.avgPeriodLength - 1);
    return { startDate: nextStartDate, endDate: nextEndDate };
  }, [activeCycleData, cycleStats]);

   const calendarModifiers = useMemo(() => {
    const periodDays = activeCycleData.flatMap(cycle => {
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
}, [activeCycleData, predictedPeriod]);

  const calendarModifiersStyles = {
    period: {
      backgroundColor: 'hsl(var(--primary))',
      color: 'hsl(var(--primary-foreground))',
    },
    predicted: {
      backgroundColor: 'hsl(var(--primary) / 0.3)',
    }
  };


  if (!isMounted) {
    return null;
  }
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-headline tracking-tight">
          {t.greeting}, {userName || t.defaultUser}!
        </h1>
        <p className="text-muted-foreground">
          {t.description}
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <Link href="/dashboard/weight">
          <StatCard
            title={t.weight}
            value={formattedWeight}
            change=""
            changeType="neutral"
            icon={BarChart}
            period={getPeriod(latestWeight)}
          />
        </Link>
        <Link href="/dashboard/glucose">
          <StatCard
            title={t.glucose}
            value={formattedGlucose}
            change=""
            changeType="neutral"
            icon={Droplets}
            period={getPeriod(latestGlucose)}
          />
        </Link>
        <Link href="/dashboard/blood-pressure">
          <StatCard
            title={t.bloodPressure}
            value={latestBp ? `${latestBp.systolic}/${latestBp.diastolic}` : t.noData}
            change=""
            changeType="neutral"
            icon={HeartPulse}
            period={getPeriod(latestBp)}
          />
        </Link>
        <Link href="/dashboard/sleep">
          <StatCard
            title={t.sleep}
            value={latestSleep ? `${latestSleep.value.toFixed(1)} ${t.sleepUnit}` : t.noData}
            change=""
            changeType="neutral"
            icon={Bed}
            period={latestSleep ? `${t.onDate} ${new Date(latestSleep.endTime).toLocaleDateString()}` : t.noDataYet}
          />
        </Link>
        {showMenstrualCycle && (
            <Link href="/dashboard/menstrual-cycle">
                <StatCard
                    title={t.menstrualCycle}
                    value={latestCycle ? new Date(latestCycle.startDate).toLocaleDateString() : t.noData}
                    change=""
                    changeType="neutral"
                    icon={HeartHandshake}
                    period={latestCycle ? t.lastPeriod : t.noDataYet}
                />
            </Link>
        )}
      </div>
      <div className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                    {t.motivationTitle}
                </CardTitle>
                <Lightbulb className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {allQuotes.length > 0 ? (
                    <>
                      <p className="text-sm text-muted-foreground pt-2 h-16">
                          &quot;{motivationalQuote.quote}&quot;
                      </p>
                      {showNewQuoteButton && (
                        <Button variant="outline" size="sm" className="mt-2 w-full" onClick={handleNewQuote}>
                            <RefreshCw className="mr-2 h-3 w-3" />
                            {t.newQuoteButton}
                        </Button>
                      )}
                    </>
                  ) : (
                    <Link href="/dashboard/quotes" className="block h-full">
                      <div className="text-center text-muted-foreground pt-2 h-16 flex flex-col justify-center items-center group">
                        <p className="font-semibold">{t.noQuotesMessage}</p>
                        <p className="text-xs group-hover:underline">{t.noQuotesSuggestion}</p>
                      </div>
                    </Link>
                  )}
                </CardContent>
            </Card>
        </div>
        <div>
          <h2 className="text-xl font-bold font-headline tracking-tight">
            {t.recentActivityTitle}
          </h2>
           <div className="grid gap-6 mt-4 md:grid-cols-2">
            {recentActivityCharts.length > 0 ? (
              recentActivityCharts.map(chart => (
                 <Link href={chart.href} key={chart.title}>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg font-headline">{chart.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); }}>
                        <ProgressChart
                          data={chart.data}
                          dataKey={chart.dataKey}
                          dataKey2={chart.dataKey2}
                          unit={chart.unit}
                          timeRange={recentTimeRange}
                          valueFormatter={chart.valueFormatter}
                        />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))
            ) : (
                <Card className="md:col-span-2">
                  <CardContent className="pt-6 flex flex-col items-center justify-center h-full min-h-[200px]">
                      <LineChart className="h-12 w-12 text-muted-foreground" />
                      <p className="mt-4 text-muted-foreground">{t.noRecentData}</p>
                  </CardContent>
                </Card>
            )}

            {showMenstrualCycle && activeCycleData.length > 0 && (
                 <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-headline">{t.menstrualCycle}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center">
                        <Calendar
                            mode="range"
                            month={calendarMonth}
                            onMonthChange={setCalendarMonth}
                            modifiers={calendarModifiers}
                            modifiersStyles={calendarModifiersStyles}
                            className="p-0"
                            numberOfMonths={1}
                        />
                         <div className="flex gap-4 mt-4 text-sm">
                            <div className="flex items-center gap-2">
                            <div className="w-4 h-4 rounded-full" style={calendarModifiersStyles.period} />
                            <span>{t.legendPeriod}</span>
                            </div>
                            <div className="flex items-center gap-2">
                            <div className="w-4 h-4 rounded-full" style={calendarModifiersStyles.predicted} />
                            <span>{t.legendPredicted}</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
