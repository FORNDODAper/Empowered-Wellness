
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { useDashboardPage } from '@/hooks/use-dashboard-page';
import { getCurrentUser } from '@/lib/firebase/auth-wrapper';
import { getCollectionData, setCollectionData } from '@/lib/firebase/firestore';
import { MessageSquarePlus, Send, Copy } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';

const content = {
  en: {
    title: 'Suggest an Idea',
    description: 'Have a feature request or an idea to improve the app? Let us know!',
    formTitle: 'Your Suggestion',
    ideaNameLabel: 'Name of your idea (Optional)',
    ideaNamePlaceholder: 'e.g., "Smart Meal Reminders"',
    ideaDescriptionLabel: 'Describe your idea',
    ideaDescriptionPlaceholder: 'Describe your idea in detail...',
    creditSectionTitle: 'Credit Information',
    creditSectionDescription: "If your idea is implemented, we'd love to give you credit. Uncheck the box if you wish to remain anonymous.",
    isCreditedLabel: 'I want to be credited for this idea',
    firstNameLabel: 'First Name',
    lastNameLabel: 'Last Name',
    followUpSectionTitle: 'Follow-up',
    wantsFollowUpLabel: 'I want to receive future follow-up on my suggestion',
    emailLabel: 'Email Address',
    copyrightNoticeTitle: "Intellectual Property Notice",
    copyrightNotice: 'By submitting your idea, you agree to transfer all intellectual property rights to the developer. This allows us to implement your great ideas into the app for everyone to enjoy.',
    submitButton: 'Submit Idea',
    submittingButton: 'Submitting...',
    localModeTitle: 'Local Mode - Manual Submission',
    localModeDescription: 'Since you are in local mode, please copy the text below and email it to:',
    copyButton: 'Copy to Clipboard',
    copiedToast: 'Copied to clipboard!',
    successToast: 'Feedback submitted!',
    successDescription: 'Thank you for your suggestion!',
    errorToast: 'Submission Failed',
    errorDescription: 'Could not submit your feedback. Please try again.',
    requiredField: 'This field is required',
    invalidEmail: 'Please enter a valid email address',
  },
  es: {
    title: 'Sugerir una Idea',
    description: '¿Tienes una solicitud de función o una idea para mejorar la aplicación? ¡Cuéntanos!',
    formTitle: 'Tu Sugerencia',
    ideaNameLabel: 'Nombre de tu idea (Opcional)',
    ideaNamePlaceholder: 'p. ej., "Recordatorios Inteligentes de Comida"',
    ideaDescriptionLabel: 'Describe tu idea',
    ideaDescriptionPlaceholder: 'Describe tu idea en detalle...',
    creditSectionTitle: "Información de Crédito",
    creditSectionDescription: "Si tu idea es implementada, nos encantaría darte crédito. Desmarca la casilla si deseas permanecer en el anonimato.",
    isCreditedLabel: "Quiero recibir crédito por esta idea",
    firstNameLabel: 'Nombre',
    lastNameLabel: 'Apellido',
    followUpSectionTitle: 'Seguimiento',
    wantsFollowUpLabel: 'Quiero recibir seguimiento futuro sobre mi sugerencia',
    emailLabel: 'Dirección de Correo Electrónico',
    copyrightNoticeTitle: "Aviso de Propiedad Intelectual",
    copyrightNotice: 'Al enviar tu idea, aceptas transferir todos los derechos de propiedad intelectual al desarrollador. Esto nos permite implementar tus grandes ideas en la aplicación para que todos las disfruten.',
    submitButton: 'Enviar Idea',
    submittingButton: 'Enviando...',
    localModeTitle: 'Modo Local - Envío Manual',
    localModeDescription: 'Como estás en modo local, por favor copia el siguiente texto y envíalo por correo electrónico a:',
    copyButton: 'Copiar al Portapapeles',
    copiedToast: '¡Copiado al portapapeles!',
    successToast: '¡Sugerencia enviada!',
    successDescription: '¡Gracias por tu sugerencia!',
    errorToast: 'Error al Enviar',
    errorDescription: 'No se pudo enviar tu sugerencia. Por favor, inténtalo de nuevo.',
    requiredField: 'Este campo es obligatorio',
    invalidEmail: 'Por favor, introduce una dirección de correo electrónico válida',
  },
  pt: {
    title: 'Sugerir uma Ideia',
    description: 'Tem um pedido de funcionalidade ou uma ideia para melhorar a aplicação? Diga-nos!',
    formTitle: 'A sua Sugestão',
    ideaNameLabel: 'Nome da sua ideia (Opcional)',
    ideaNamePlaceholder: 'ex., "Lembretes Inteligentes de Refeição"',
    ideaDescriptionLabel: 'Descreva a sua ideia',
    ideaDescriptionPlaceholder: 'Descreva a sua ideia em detalhe...',
    creditSectionTitle: "Informação de Crédito",
    creditSectionDescription: "Se a sua ideia for implementada, adoraríamos dar-lhe crédito. Desmarque a caixa se desejar permanecer anónimo.",
    isCreditedLabel: "Quero ser creditado por esta idea",
    firstNameLabel: 'Nome',
    lastNameLabel: 'Apelido',
    followUpSectionTitle: 'Acompanhamento',
    wantsFollowUpLabel: 'Quero receber acompanhamento futuro sobre a minha sugestão',
    emailLabel: 'Endereço de E-mail',
    copyrightNoticeTitle: "Aviso de Propriedade Intelectual",
    copyrightNotice: 'Ao submeter a sua ideia, concorda em transferir todos os direitos de propriedade intelectual para o desenvolvedor. Isto permite-nos implementar as suas grandes ideias na aplicação para que todos possam desfrutar.',
    submitButton: 'Enviar Ideia',
    submittingButton: 'A enviar...',
    localModeTitle: 'Modo Local - Submissão Manual',
    localModeDescription: 'Como está em modo local, por favor, copie o texto abaixo e envie-o por e-mail para:',
    copyButton: 'Copiar para a Área de Transferência',
    copiedToast: 'Copiado para a área de transferência!',
    successToast: 'Sugestão enviada!',
    successDescription: 'Obrigado pela sua sugestão!',
    errorToast: 'Falha no Envio',
    errorDescription: 'Não foi possível enviar a sua sugestão. Por favor, tente novamente.',
    requiredField: 'Este campo é obrigatório',
    invalidEmail: 'Por favor, insira um endereço de e-mail válido',
  }
};

type FeedbackData = {
    ideaName?: string;
    ideaDescription: string;
    isCredited: boolean;
    firstName?: string;
    lastName?: string;
    wantsFollowUp: boolean;
    email?: string;
    submittedAt: string;
    userId: string;
}

export default function FeedbackPage() {
  const { lang, isMounted } = useDashboardPage();
  const t = content[lang] || content['en'];
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [localSubmissionContent, setLocalSubmissionContent] = useState('');
  const user = getCurrentUser();

  const formSchema = z.object({
    ideaName: z.string().optional(),
    ideaDescription: z.string().min(1, t.requiredField),
    isCredited: z.boolean().default(true),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    wantsFollowUp: z.boolean().default(false),
    email: z.string().optional(),
  }).superRefine((data, ctx) => {
    if (data.isCredited) {
      if (!data.firstName) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: t.requiredField, path: ['firstName'] });
      }
      if (!data.lastName) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: t.requiredField, path: ['lastName'] });
      }
    }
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
      ideaName: "",
      ideaDescription: "",
      isCredited: true,
      firstName: "",
      lastName: "",
      wantsFollowUp: false,
      email: ""
    },
  });

  useEffect(() => {
    if (user) {
      const [firstName, ...lastNameParts] = (user.displayName || "").split(" ");
      form.reset({
        ...form.getValues(),
        firstName: firstName || "",
        lastName: lastNameParts.join(" ") || "",
        email: user.email || "",
      });
    }
  }, [user, form]);
  
  const wantsFollowUp = form.watch('wantsFollowUp');
  const isCredited = form.watch('isCredited');


  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);

    const feedbackData: FeedbackData = {
        ...values,
        isCredited: values.isCredited,
        firstName: values.isCredited ? values.firstName : undefined,
        lastName: values.isCredited ? values.lastName : undefined,
        wantsFollowUp: values.wantsFollowUp,
        email: values.wantsFollowUp ? values.email : undefined,
        submittedAt: new Date().toISOString(),
        userId: user?.uid || 'local',
    };

    if (user) {
      try {
        const currentFeedback = (await getCollectionData<FeedbackData>('users', user.uid, 'userFeedback')) || [];
        await setCollectionData('users', user.uid, 'userFeedback', [...currentFeedback, feedbackData]);
        toast({ title: t.successToast, description: t.successDescription });
        form.reset();
         if (user) {
          const [firstName, ...lastNameParts] = (user.displayName || "").split(" ");
          form.reset({
            ideaName: "",
            ideaDescription: "",
            isCredited: true,
            firstName: firstName || "",
            lastName: lastNameParts.join(" ") || "",
            wantsFollowUp: false,
            email: user.email || "",
          });
        }

      } catch (error) {
        console.error("Error submitting feedback:", error);
        toast({ title: t.errorToast, description: error instanceof Error ? error.message : t.errorDescription, variant: 'destructive' });
      }
    } else {
      const content = `
        Suggestion Name: ${feedbackData.ideaName || 'N/A'}
        Suggestion Description: ${feedbackData.ideaDescription}
        --------------------
        Credit: ${feedbackData.isCredited ? `${feedbackData.firstName} ${feedbackData.lastName}` : 'Anonymous'}
        Follow-up requested: ${feedbackData.wantsFollowUp ? `Yes, at ${feedbackData.email}`: 'No'}
        Submission Type: Local User Feedback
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
          <CardTitle className="font-headline flex items-center gap-2">
            <MessageSquarePlus /> {t.title}
          </CardTitle>
          <CardDescription>{t.description}</CardDescription>
        </CardHeader>
      </Card>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle>{t.formTitle}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <FormField
                        control={form.control}
                        name="ideaName"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>{t.ideaNameLabel}</FormLabel>
                                <FormControl>
                                    <Input placeholder={t.ideaNamePlaceholder} {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="ideaDescription"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>{t.ideaDescriptionLabel}</FormLabel>
                                <FormControl>
                                    <Textarea placeholder={t.ideaDescriptionPlaceholder} rows={5} {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>{t.creditSectionTitle}</CardTitle>
                    <CardDescription>{t.creditSectionDescription}</CardDescription>
                </CardHeader>
                 <CardContent className="space-y-4">
                    <FormField
                        control={form.control}
                        name="isCredited"
                        render={({ field }) => (
                            <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                <FormControl>
                                    <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                                </FormControl>
                                <div className="space-y-1 leading-none">
                                    <FormLabel>{t.isCreditedLabel}</FormLabel>
                                </div>
                            </FormItem>
                        )}
                    />
                    {isCredited && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 pl-8">
                          <FormField
                              control={form.control}
                              name="firstName"
                              render={({ field }) => (
                                  <FormItem>
                                      <FormLabel>{t.firstNameLabel}</FormLabel>
                                      <FormControl>
                                          <Input {...field} />
                                      </FormControl>
                                      <FormMessage />
                                  </FormItem>
                              )}
                          />
                          <FormField
                              control={form.control}
                              name="lastName"
                              render={({ field }) => (
                                  <FormItem>
                                      <FormLabel>{t.lastNameLabel}</FormLabel>
                                      <FormControl>
                                          <Input {...field} />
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
                <CardHeader>
                    <CardTitle>{t.followUpSectionTitle}</CardTitle>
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
                <CardHeader>
                    <CardTitle>{t.copyrightNoticeTitle}</CardTitle>
                    <CardDescription>{t.copyrightNotice}</CardDescription>
                </CardHeader>
                <CardContent>
                     {localSubmissionContent && (
                        <Alert className="mt-6">
                            <AlertTitle>{t.localModeTitle}</AlertTitle>
                            <AlertDescription>
                            {t.localModeDescription} <a href="mailto:feedback@example.com" className="font-bold text-primary">feedback@example.com</a>
                            </AlertDescription>
                            <Textarea value={localSubmissionContent} readOnly rows={8} className="mt-4 bg-muted" />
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
