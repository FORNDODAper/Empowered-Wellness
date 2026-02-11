
'use client';

import { useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { PublicPage } from '@/components/shared/public-page';
import { usePublicPage } from '@/hooks/use-public-page';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged } from '@/lib/firebase/auth-wrapper';

const content = {
  en: {
    title: 'Legal & Contact',
    description: 'Terms of Service, Privacy Policy, and contact information.',
    termsTitle: 'Terms and Conditions',
    termsPlaceholder: 'Last updated: [Date]. The full Terms and Conditions text will be available here. For now, this is a placeholder. By using this application, you agree to these terms.',
    privacyTitle: 'Privacy Policy',
    privacyPlaceholder: 'Last updated: [Date]. The full Privacy Policy text will be available here. For now, this is a placeholder. We are committed to protecting your privacy.',
    contactTitle: 'Contact Information',
    contactDescription: 'For any inquiries, please reach out to the appropriate department.',
    feedbackEmail: 'feedback@example.com',
    errorsEmail: 'errors@example.com',
    legalEmail: 'legal@example.com',
    feedbackLabel: 'Ideas & Feedback:',
    errorsLabel: 'Bug Reports:',
    legalLabel: 'Legal Inquiries:',
    backButton: 'Go Back',
  },
  es: {
    title: 'Legal y Contacto',
    description: 'Términos de Servicio, Política de Privacidad e información de contacto.',
    termsTitle: 'Términos y Condiciones',
    termsPlaceholder: 'Última actualización: [Fecha]. El texto completo de los Términos y Condiciones estará disponible aquí. Por ahora, esto es un marcador de posición. Al usar esta aplicación, aceptas estos términos.',
    privacyTitle: 'Política de Privacidad',
    privacyPlaceholder: 'Última actualización: [Fecha]. El texto completo de la Política de Privacidad estará disponible aquí. Por ahora, esto es un marcador de posición. Estamos comprometidos a proteger tu privacidad.',
    contactTitle: 'Información de Contacto',
    contactDescription: 'Para cualquier consulta, por favor contacta al departamento apropiado.',
    feedbackEmail: 'feedback@example.com',
    errorsEmail: 'errors@example.com',
    legalEmail: 'legal@example.com',
    feedbackLabel: 'Ideas y Comentarios:',
    errorsLabel: 'Reporte de Errores:',
    legalLabel: 'Consultas Legales:',
    backButton: 'Volver',
  },
  pt: {
    title: 'Legal e Contato',
    description: 'Termos de Serviço, Política de Privacidade e informações de contato.',
    termsTitle: 'Termos e Condições',
    termsPlaceholder: 'Última atualização: [Data]. O texto completo dos Termos e Condições estará disponível aqui. Por enquanto, isto é um espaço reservado. Ao usar esta aplicação, você concorda com estes termos.',
    privacyTitle: 'Política de Privacidade',
    privacyPlaceholder: 'Última atualização: [Data]. O texto completo da Política de Privacidade estará disponível aqui. Por enquanto, isto é um espaço reservado. Estamos empenhados em proteger a sua privacidade.',
    contactTitle: 'Informações de Contato',
    contactDescription: 'Para qualquer dúvida, por favor, entre em contato com o departamento apropriado.',
    feedbackEmail: 'feedback@example.com',
    errorsEmail: 'errors@example.com',
    legalEmail: 'legal@example.com',
    feedbackLabel: 'Ideias e Feedback:',
    errorsLabel: 'Relatórios de Erros:',
    legalLabel: 'Consultas Jurídicas:',
    backButton: 'Voltar',
  }
};

function LegalPageContent() {
  const { setContent, t, isMounted } = usePublicPage();
  const router = useRouter();

  useEffect(() => {
    setContent(content);
  }, [setContent]);

  if (!isMounted || !t) {
    return null; // Or a loading skeleton
  }

  return (
    <div className="flex flex-col min-h-screen items-center justify-center bg-background py-20 px-4">
      <Card className="w-full max-w-4xl">
        <CardHeader className="text-center">
          <CardTitle className="font-headline text-3xl font-bold">
            {t.title}
          </CardTitle>
          <CardDescription className="text-muted-foreground pt-2">
            {t.description}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <Separator />
          <section>
            <h2 className="text-2xl font-semibold font-headline mb-4">{t.termsTitle}</h2>
            <p className="text-muted-foreground whitespace-pre-line">{t.termsPlaceholder}</p>
          </section>
          <Separator />
          <section>
            <h2 className="text-2xl font-semibold font-headline mb-4">{t.privacyTitle}</h2>
            <p className="text-muted-foreground whitespace-pre-line">{t.privacyPlaceholder}</p>
          </section>
          <Separator />
          <section>
            <h2 className="text-2xl font-semibold font-headline mb-4">{t.contactTitle}</h2>
            <p className="text-muted-foreground mb-4">{t.contactDescription}</p>
            <div className="space-y-2">
              <div className="flex gap-2">
                <strong className="w-32">{t.feedbackLabel}</strong>
                <a href={`mailto:${t.feedbackEmail}`} className="text-primary hover:underline">{t.feedbackEmail}</a>
              </div>
              <div className="flex gap-2">
                <strong className="w-32">{t.errorsLabel}</strong>
                <a href={`mailto:${t.errorsEmail}`} className="text-primary hover:underline">{t.errorsEmail}</a>
              </div>
              <div className="flex gap-2">
                <strong className="w-32">{t.legalLabel}</strong>
                <a href={`mailto:${t.legalEmail}`} className="text-primary hover:underline">{t.legalEmail}</a>
              </div>
            </div>
          </section>
        </CardContent>
         <CardFooter>
            <Button variant="outline" onClick={() => router.back()} className="h-auto whitespace-normal">{t.backButton}</Button>
        </CardFooter>
      </Card>
    </div>
  );
}

export default function LegalPage() {
  return (
    <PublicPage>
      <LegalPageContent />
    </PublicPage>
  );
}
