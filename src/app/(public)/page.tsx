
'use client';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/shared/logo';
import { usePublicPage } from '@/hooks/use-public-page';
import { useEffect } from 'react';
import { onAuthStateChanged } from '@/lib/firebase/auth-wrapper';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight } from 'lucide-react';
import { PublicPage } from '@/components/shared/public-page';

const content = {
  en: {
    title: 'Welcome to Empowered Wellness',
    description: 'Your holistic health partner. Track your progress, gain insights, and take control of your well-being.',
    getStarted: 'Get Started',
  },
  es: {
    title: 'Bienvenido a Empowered Wellness',
    description: 'Tu compañero de salud integral. Sigue tu progreso, obtén información y toma el control de tu bienestar.',
    getStarted: 'Comenzar',
  },
  pt: {
    title: 'Bem-vindo ao Empowered Wellness',
    description: 'Seu parceiro de saúde holística. Acompanhe seu progresso, obtenha insights e assuma o controle de seu bem-estar.',
    getStarted: 'Começar',
  },
};

function InitialLandingPageContent() {
  const router = useRouter();
  const { setContent, t, isMounted } = usePublicPage();

  useEffect(() => {
    setContent(content);
  }, [setContent]);
  
  const handleGetStarted = () => {
    const unsubscribe = onAuthStateChanged((firebaseUser) => {
      const localUserExists = !!localStorage.getItem('localUser');
      
      if (firebaseUser || localUserExists || (localStorage.getItem('savedCloudUsers') && JSON.parse(localStorage.getItem('savedCloudUsers')!).length > 0)) {
        // If there's any trace of a user, go to the selection page
        router.push('/welcome');
      } else {
        // If no users at all, go to the initial start page to choose local/cloud
        router.push('/start');
      }
      unsubscribe();
    });
  };

  if (!isMounted || !t) {
    return (
        <div className="flex flex-col min-h-screen items-center justify-center bg-background p-4"/>
    );
  }

  return (
    <div className="flex flex-col min-h-screen items-center justify-center bg-background px-4 py-20">
        <Card className="max-w-xl text-center shadow-2xl">
            <CardHeader className="p-8">
                <div className="flex justify-center mb-6">
                    <Logo className="h-20 w-20 text-primary" />
                </div>
                <CardTitle className="text-4xl font-bold font-headline tracking-tight">
                    {t.title}
                </CardTitle>
                <CardDescription className="text-muted-foreground text-lg mt-4">
                    {t.description}
                </CardDescription>
            </CardHeader>
            <CardFooter className="p-8">
                <Button size="lg" className="w-full text-lg" onClick={handleGetStarted}>
                    {t.getStarted} <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
            </CardFooter>
        </Card>
    </div>
  );
}

export default function InitialLandingPage() {
    return (
        <PublicPage>
            <InitialLandingPageContent />
        </PublicPage>
    )
}
