
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useDashboardPage } from '@/hooks/use-dashboard-page';
import { getCurrentUser } from '@/lib/firebase/auth-wrapper';
import { getCollectionData, setCollectionData } from '@/lib/firebase/firestore';
import { Bug, Send, Copy } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';

const content = {
  en: {
    title: 'Report a Bug',
    description: 'Found something that isn\'t working as expected? Please let us know!',
    formTitle: 'Bug Report Details',
    errorLabel: 'What went wrong?',
    errorPlaceholder: 'Describe the bug or error you encountered.',
    stepsLabel: 'Steps to Reproduce',
    stepsPlaceholder: 'Please list the steps to reproduce the error...',
    followUpSectionTitle: 'Follow-up',
    wantsFollowUpLabel: 'I want to receive future follow-up on this bug report',
    emailLabel: 'Email Address',
    submitButton: 'Submit Report',
    submittingButton: 'Submitting...',
    localModeTitle: 'Local Mode - Manual Submission',
    localModeDescription: 'Since you are in local mode, please copy the text below and email it to:',
    copyButton: 'Copy to Clipboard',
    copiedToast: 'Copied to clipboard!',
    successToast: 'Bug report submitted!',
    successDescription: 'Thank you for helping us improve the app!',
    errorToast: 'Submission Failed',
    errorDescription: 'Could not submit your report. Please try again.',
    requiredField: 'This field is required',
    invalidEmail: 'Please enter a valid email address',
  },
  es: {
    title: 'Reportar un Error',
    description: '¿Encontraste algo que no funciona como se esperaba? ¡Por favor, avísanos!',
    formTitle: 'Detalles del Reporte de Error',
    errorLabel: '¿Qué salió mal?',
    errorPlaceholder: 'Describe el error o bug que encontraste.',
    stepsLabel: 'Pasos para Reproducir',
    stepsPlaceholder: 'Por favor, enumera los pasos para reproducir el error...',
    followUpSectionTitle: 'Seguimiento',
    wantsFollowUpLabel: 'Quiero recibir seguimiento futuro sobre este reporte de error',
    emailLabel: 'Dirección de Correo Electrónico',
    submitButton: 'Enviar Reporte',
    submittingButton: 'Enviando...',
    localModeTitle: 'Modo Local - Envío Manual',
    localModeDescription: 'Como estás en modo local, por favor copia el siguiente texto y envíalo por correo electrónico a:',
    copyButton: 'Copiar al Portapapeles',
    copiedToast: '¡Copiado al portapapeles!',
    successToast: '¡Reporte de error enviado!',
    successDescription: '¡Gracias por ayudarnos a mejorar la aplicación!',
    errorToast: 'Error al Enviar',
    errorDescription: 'No se pudo enviar tu reporte. Por favor, inténtalo de nuevo.',
    requiredField: 'Este campo es obligatorio',
    invalidEmail: 'Por favor, introduce una dirección de correo electrónico válida',
  },
  pt: {
    title: 'Reportar um Erro',
    description: 'Encontrou algo que não está a funcionar como esperado? Por favor, avise-nos!',
    formTitle: 'Detalhes do Relatório de Erro',
    errorLabel: 'O que correu mal?',
    errorPlaceholder: 'Descreva o bug ou erro que encontrou.',
    stepsLabel: 'Passos para Reproduzir',
    stepsPlaceholder: 'Por favor, liste os passos para reproduzir o erro...',
    followUpSectionTitle: 'Acompanhamento',
    wantsFollowUpLabel: 'Quero receber acompanhamento futuro sobre este relatório de erro',
    emailLabel: 'Endereço de E-mail',
    submitButton: 'Enviar Relatório',
    submittingButton: 'A enviar...',
    localModeTitle: 'Modo Local - Submissão Manual',
    localModeDescription: 'Como está em modo local, por favor, copie o texto abaixo e envie-o por e-mail para:',
    copyButton: 'Copiar para a Área de Transferência',
    copiedToast: 'Copiado para a área de transferência!',
    successToast: 'Relatório de erro enviado!',
    successDescription: 'Obrigado por nos ajudar a melhorar a aplicação!',
    errorToast: 'Falha no Envio',
    errorDescription: 'Não foi possível enviar o seu relatório. Por favor, tente novamente.',
    requiredField: 'Este campo é obrigatório',
    invalidEmail: 'Por favor, insira um endereço de e-mail válido',
  }
};

type BugReportData = {
    errorDescription: string;
    reproductionSteps: string;
    wantsFollowUp: boolean;
    email?: string;
    submittedAt: string;
    userId: string;
    appVersion: string;
    userAgent: string;
};

export default function ReportBugPage() {
  const { lang, isMounted } = useDashboardPage();
  const t = content[lang] || content['en'];
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [localSubmissionContent, setLocalSubmissionContent] = useState('');
  const user = getCurrentUser();

  const formSchema = z.object({
    errorDescription: z.string().min(1, t.requiredField),
    reproductionSteps: z.string().min(1, t.requiredField),
    wantsFollowUp: z.boolean().default(false),
    email: z.string().optional(),
  }).superRefine((data, ctx) => {
    if (data.wantsFollowUp) {
      if (!data.email) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: t.requiredField, path: ['email'] });
      } else {
        try {
          z.string().email().parse(data.email);
        } catch (e) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: t.invalidEmail, path: ['email'] });
        }
      }
    }
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      errorDescription: '',
      reproductionSteps: '',
      wantsFollowUp: false,
      email: '',
    },
  });

  useEffect(() => {
    if (user) {
      form.reset({
        ...form.getValues(),
        email: user.email || "",
      });
    }
  }, [user, form]);
  
  const wantsFollowUp = form.watch('wantsFollowUp');


  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);

    const bugReportData: BugReportData = {
      ...values,
      email: values.wantsFollowUp ? values.email : '',
      submittedAt: new Date().toISOString(),
      userId: user?.uid || 'local',
      appVersion: '1.0.0', // Example version
      userAgent: navigator.userAgent,
    };

    if (user) {
      try {
        const currentReports = (await getCollectionData<BugReportData>('users', user.uid, 'userBugReports')) || [];
        await setCollectionData('users', user.uid, 'userBugReports', [...currentReports, bugReportData]);
        toast({ title: t.successToast, description: t.successDescription });
        form.reset();
        if (user) {
            form.reset({
                errorDescription: '',
                reproductionSteps: '',
                wantsFollowUp: false,
                email: user.email || '',
            });
        }
      } catch (error) {
        toast({ title: t.errorToast, description: t.errorDescription, variant: 'destructive' });
      }
    } else {
      const content = `
        Bug Report:
        ${bugReportData.errorDescription}
        
        Steps to Reproduce:
        ${bugReportData.reproductionSteps}

        --------------------
        Follow-up requested: ${bugReportData.wantsFollowUp ? `Yes, at ${bugReportData.email}`: 'No'}
        Submission Type: Local User Bug Report
        User Agent: ${bugReportData.userAgent}
      `;
      setLocalSubmissionContent(content.trim());
    }

    setIsLoading(false);
  }

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(localSubmissionContent);
    toast({ title: t.copiedToast });
  }

  if (!isMounted) return null;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-3xl flex items-center gap-2">
            <Bug /> {t.title}
          </CardTitle>
          <CardDescription>{t.description}</CardDescription>
        </CardHeader>
      </Card>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card>
                <CardHeader>
                <CardTitle className="font-headline text-2xl">{t.formTitle}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <FormField
                        control={form.control}
                        name="errorDescription"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>{t.errorLabel}</FormLabel>
                                <FormControl>
                                    <Textarea placeholder={t.errorPlaceholder} rows={4} {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="reproductionSteps"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>{t.stepsLabel}</FormLabel>
                                <FormControl>
                                    <Textarea placeholder={t.stepsPlaceholder} rows={6} {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">{t.followUpSectionTitle}</CardTitle>
                </CardHeader>
                 <CardContent className="space-y-4">
                    <FormField
                        control={form.control}
                        name="wantsFollowUp"
                        render={({ field }) => (
                            <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                <FormControl>
                                    <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                                </FormControl>
                                <div className="space-y-1 leading-none">
                                    <FormLabel>{t.wantsFollowUpLabel}</FormLabel>
                                </div>
                            </FormItem>
                        )}
                    />
                    {wantsFollowUp && (
                        <div className="pt-2 pl-8">
                            <FormField
                                control={form.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>{t.emailLabel}</FormLabel>
                                        <FormControl>
                                            <Input type="email" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardContent className="pt-6">
                    {localSubmissionContent && (
                        <Alert>
                        <AlertTitle>{t.localModeTitle}</AlertTitle>
                        <AlertDescription>
                            {t.localModeDescription} <a href="mailto:errors@example.com" className="font-bold text-primary">errors@example.com</a>
                        </AlertDescription>
                        <Textarea value={localSubmissionContent} readOnly rows={10} className="mt-4 bg-muted" />
                        <Button onClick={handleCopyToClipboard} className="mt-2 whitespace-normal h-auto">
                            <Copy className="mr-2 h-4 w-4" /> {t.copyButton}
                        </Button>
                        </Alert>
                    )}
                </CardContent>
                <CardFooter>
                    <Button type="submit" disabled={isLoading} className="whitespace-normal h-auto">
                    {isLoading ? t.submittingButton : t.submitButton} <Send className="ml-2 h-4 w-4" />
                    </Button>
                </CardFooter>
            </Card>

        </form>
      </Form>
    </div>
  );
}
