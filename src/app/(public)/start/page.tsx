
'use client';
import Link from "next/link"
import { useEffect } from 'react';
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Cloud, ServerOff, ArrowLeft } from "lucide-react"
import { PublicPage } from "@/components/shared/public-page";
import { usePublicPage } from "@/hooks/use-public-page";
import { useRouter } from "next/navigation";


const content = {
    es: {
        title: '¿Cómo quieres guardar tus datos?',
        description: 'Puedes empezar a usar la app ahora mismo, con o sin una cuenta.',
        cloudTitle: 'Conectado a la Nube',
        cloudDescription: 'Recomendado para la mayoría de los usuarios.',
        cloudPoint1: 'Tus datos se asocian a tu e-mail y se guardan de forma segura en la nube.',
        cloudPoint2: 'Accede a tu información desde cualquier dispositivo.',
        cloudPoint3: 'Tus datos están a salvo incluso si pierdes o cambias tu teléfono o computadora.',
        cloudButton: 'Guardar mis datos en la nube (Gratis)',
        localTitle: 'Modo Local',
        localDescription: 'Para usar la app sin conexión a internet.',
        localPoint1: 'Tus datos se guardan únicamente en este dispositivo.',
        localPoint2: 'No necesitas una cuenta ni conexión a internet para usarla.',
        localPoint3: 'Advertencia: Si borras los datos de la app, formateas o pierdes tu dispositivo, tus datos se perderán para siempre.',
        localButton: 'Usar la app en modo local',
        backToWelcome: "Volver",
    },
    en: {
        title: 'How do you want to save your data?',
        description: 'You can start using the app right now, with or without an account.',
        cloudTitle: 'Connected to the Cloud',
        cloudDescription: 'Recommended for most users.',
        cloudPoint1: 'Your data is associated with your e-mail and stored securely in the cloud.',
        cloudPoint2: 'Access your information from any device.',
        cloudPoint3: 'Your data is safe even if you lose or change your phone or computer.',
        cloudButton: 'Save my data in the cloud (Free)',
        localTitle: 'Local Mode',
        localDescription: 'To use the app without an internet connection.',
        localPoint1: 'Your data is saved only on this device.',
        localPoint2: 'You don\'t need an account or internet connection to use it.',
        localPoint3: 'Warning: If you delete the app data, format or lose your device, your data will be lost forever.',
        localButton: 'Use the app in local mode',
        backToWelcome: "Back",
    },
    pt: {
        title: 'Como você quer salvar seus dados?',
        description: 'Você pode começar a usar o aplicativo agora mesmo, com ou sem uma conta.',
        cloudTitle: 'Conectado à Nuvem',
        cloudDescription: 'Recomendado para a maioria dos usuários.',
        cloudPoint1: 'Seus dados são associados ao seu e-mail e armazenados com segurança na nuvem.',
        cloudPoint2: 'Acesse suas informações de qualquer dispositivo.',
        cloudPoint3: 'Seus dados estão seguros mesmo se você perder ou trocar de celular ou computador.',
        cloudButton: 'Salvar meus dados na nuvem (Grátis)',
        localTitle: 'Modo Local',
        localDescription: 'Para usar o aplicativo sem conexão com a internet.',
        localPoint1: 'Seus dados são salvos apenas neste dispositivo.',
        localPoint2: 'Você não precisa de uma conta ou conexão com a internet para usá-lo.',
        localPoint3: 'Aviso: Se você apagar os dados do aplicativo, formatar ou perder seu dispositivo, seus dados serão perdidos para sempre.',
        localButton: 'Usar o aplicativo em modo local',
        backToWelcome: "Voltar",
    }
};

function StartPageContent() {
  const { setContent, t, lang, colorTheme, isEyeSaverMode } = usePublicPage();
  const router = useRouter();

  useEffect(() => {
    setContent(content);
  }, [setContent]);

  const handleLocalUserSetup = () => {
    const localUser = {
      id: 'local',
      name: 'Local User',
      photoURL: '',
    };
    localStorage.setItem('localUser', JSON.stringify(localUser));

    // Inject public preferences into what will become the local user's preferences
    localStorage.setItem('lang', lang);
    localStorage.setItem('colorTheme', colorTheme);
    localStorage.setItem('isEyeSaverMode', JSON.stringify(isEyeSaverMode));
    
    router.push('/dashboard');
  };


  if (!t) {
    return null;
  }

  return (
    <div className="relative min-h-screen w-full bg-background">
      <Button variant="ghost" size="sm" className="absolute top-4 left-4 whitespace-normal h-auto" onClick={() => router.push('/welcome')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t.backToWelcome}
      </Button>
      <div className="flex flex-col items-center justify-center min-h-screen py-20 px-4">
        <div className="mx-auto max-w-4xl text-center">
            <h1 className="text-3xl font-bold font-headline tracking-tight">
                {t.title}
            </h1>
            <p className="text-muted-foreground mt-2">
                {t.description}
            </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-10 w-full max-w-4xl">
            <Card className="flex flex-col">
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <Cloud className="h-8 w-8 text-primary" />
                        <CardTitle className="font-headline text-2xl">{t.cloudTitle}</CardTitle>
                    </div>
                    <CardDescription>{t.cloudDescription}</CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                    <ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground">
                        <li>{t.cloudPoint1}</li>
                        <li>{t.cloudPoint2}</li>
                        <li>{t.cloudPoint3}</li>
                    </ul>
                </CardContent>
                <CardFooter>
                    <Button className="w-full h-auto whitespace-normal" asChild>
                        <Link href="/signup">{t.cloudButton}</Link>
                    </Button>
                </CardFooter>
            </Card>
            <Card className="flex flex-col">
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <ServerOff className="h-8 w-8" />
                        <CardTitle className="font-headline text-2xl">{t.localTitle}</CardTitle>
                    </div>
                    <CardDescription>{t.localDescription}</CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                    <ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground">
                        <li>{t.localPoint1}</li>
                        <li>{t.localPoint2}</li>
                        {t.localPoint3 && (
                            <li className="font-semibold text-destructive/80">
                                <span className="font-bold">{t.localPoint3.split(':')[0]}:</span> {t.localPoint3.split(':')[1]}
                            </li>
                        )}
                    </ul>
                </CardContent>
                <CardFooter>
                    <Button variant="secondary" className="w-full h-auto whitespace-normal" onClick={handleLocalUserSetup}>
                        {t.localButton}
                    </Button>
                </CardFooter>
            </Card>
        </div>
      </div>
    </div>
  )
}

export default function StartPage() {
  return (
    <PublicPage>
      <StartPageContent />
    </PublicPage>
  )
}
