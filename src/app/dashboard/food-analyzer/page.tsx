
'use client';

import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { FoodAnalyzerClient } from "@/components/dashboard/food-analyzer-client";
import { useDashboardPage } from '@/hooks/use-dashboard-page';

const content = {
  en: {
    title: "AI Food Analyzer",
    description: "Upload a photo of your meal to get an AI-powered nutritional analysis.",
  },
  es: {
    title: "Analizador de Alimentos con IA",
    description: "Sube una foto de tu comida para obtener un análisis nutricional impulsado por IA.",
  },
  pt: {
    title: "Analisador de Alimentos com IA",
    description: "Carregue uma foto da sua refeição para obter uma análise nutricional com tecnologia de IA.",
  }
}

export default function FoodAnalyzerPage() {
  const { lang, isMounted } = useDashboardPage();
  const t = content[lang] || content['en'];

  if (!isMounted) return null;

  return (
    <div className="space-y-6">
       <Card>
        <CardHeader>
          <CardTitle className="font-headline">{t.title}</CardTitle>
          <CardDescription>{t.description}</CardDescription>
        </CardHeader>
      </Card>
      <FoodAnalyzerClient />
    </div>
  )
}
