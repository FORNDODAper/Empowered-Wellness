
'use client';

import { useEffect } from 'react';
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Check, Star } from "lucide-react"
import { useDashboardPage } from '@/hooks/use-dashboard-page';

const content = {
    en: {
        title: "Choose Your Plan",
        description: "Start for free and upgrade to unlock powerful features that will accelerate your wellness journey.",
        freeTitle: "Free",
        freeDescription: "For getting started on your wellness journey.",
        freeFeatures: [
            "Track Weight, Glucose, and Blood Pressure",
            "View progress charts",
            "5 AI Food Analyses per month",
            "Light & Dark themes",
        ],
        currentPlanButton: "Your Current Plan",
        premiumTitle: "Premium",
        mostPopularBadge: "Most Popular",
        premiumDescription: "For those committed to achieving their best self.",
        premiumFeatures: [
            "All features from the Free plan",
            "Unlimited AI Food Analyses",
            "Advanced data export options",
            "Priority customer support",
            "Access to new features first",
        ],
        upgradeButton: "Upgrade to Premium"
    },
    es: {
        title: "Elige Tu Plan",
        description: "Comienza gratis y actualiza para desbloquear potentes funciones que acelerarán tu viaje hacia el bienestar.",
        freeTitle: "Gratis",
        freeDescription: "Para empezar tu viaje de bienestar.",
        freeFeatures: [
            "Seguimiento de Peso, Glucosa y Presión Arterial",
            "Ver gráficos de progreso",
            "5 Análisis de Alimentos con IA al mes",
            "Temas Claro y Oscuro",
        ],
        currentPlanButton: "Tu Plan Actual",
        premiumTitle: "Premium",
        mostPopularBadge: "Más Popular",
        premiumDescription: "Para aquellos comprometidos en alcanzar su mejor versión.",
        premiumFeatures: [
            "Todas las funciones del plan Gratis",
            "Análisis de Alimentos con IA ilimitados",
            "Opciones avanzadas de exportación de datos",
            "Soporte al cliente prioritario",
            "Acceso anticipado a nuevas funciones",
        ],
        upgradeButton: "Actualizar a Premium"
    },
    pt: {
        title: "Escolha Seu Plano",
        description: "Comece gratuitamente e atualize para desbloquear recursos poderosos que acelerarão sua jornada de bem-estar.",
        freeTitle: "Grátis",
        freeDescription: "Para começar sua jornada de bem-estar.",
        freeFeatures: [
            "Acompanhe Peso, Glicose e Pressão Arterial",
            "Veja gráficos de progresso",
            "5 Análises de Alimentos com IA por mês",
            "Temas Claro e Escuro",
        ],
        currentPlanButton: "Seu Plano Atual",
        premiumTitle: "Premium",
        mostPopularBadge: "Mais Popular",
        premiumDescription: "Para aqueles comprometidos em alcançar o seu melhor.",
        premiumFeatures: [
            "Todos os recursos do plano Gratuito",
            "Análises de Alimentos com IA ilimitadas",
            "Opções avançadas de exportação de dados",
            "Suporte ao cliente prioritário",
            "Acesso a novos recursos primeiro",
        ],
        upgradeButton: "Atualizar para Premium"
    }
};

export default function PricingPage() {
    const { lang, isMounted } = useDashboardPage();
    const t = content[lang] || content['en'];

    if (!isMounted) {
        return null;
    }

    return (
        <div className="space-y-6">
             <div>
                <h1 className="text-3xl font-bold font-headline tracking-tight text-center">
                    {t.title}
                </h1>
                <p className="text-muted-foreground text-center mt-2 max-w-xl mx-auto">
                    {t.description}
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-4xl mx-auto pt-8">
                <Card>
                    <CardHeader className="pb-4">
                        <CardTitle className="font-headline text-2xl">{t.freeTitle}</CardTitle>
                        <CardDescription>{t.freeDescription}</CardDescription>
                        <div className="text-4xl font-bold pt-4">$0<span className="text-lg font-normal text-muted-foreground">/month</span></div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <ul className="space-y-2 text-sm text-muted-foreground">
                            {t.freeFeatures.map((feature: string) => (
                                <li key={feature} className="flex items-center gap-2">
                                    <Check className="h-4 w-4 text-green-500" />
                                    <span>{feature}</span>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                    <CardFooter>
                        <Button variant="outline" className="w-full" disabled>{t.currentPlanButton}</Button>
                    </CardFooter>
                </Card>
                 <Card className="border-primary shadow-lg shadow-primary/20">
                    <CardHeader className="pb-4">
                        <div className="flex justify-between items-center">
                            <CardTitle className="font-headline text-2xl">{t.premiumTitle}</CardTitle>
                            <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold bg-primary/10 text-primary">{t.mostPopularBadge}</div>
                        </div>
                        <CardDescription>{t.premiumDescription}</CardDescription>
                        <div className="text-4xl font-bold pt-4">$9.99<span className="text-lg font-normal text-muted-foreground">/month</span></div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                         <ul className="space-y-2 text-sm text-muted-foreground">
                            {t.premiumFeatures.map((feature: string) => (
                                <li key={feature} className="flex items-center gap-2">
                                    <Check className="h-4 w-4 text-primary" />
                                    <span>{feature}</span>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                    <CardFooter>
                        <Button className="w-full">
                            <Star className="mr-2 h-4 w-4" />
                            {t.upgradeButton}
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        </div>
    )
}
