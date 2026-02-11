
'use client';

import Link from "next/link"
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createUserWithEmailAndPassword, updateProfile } from "@/lib/firebase/auth-wrapper";
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Logo } from "@/components/shared/logo"
import { useToast } from "@/hooks/use-toast";
import { PublicPage } from "@/components/shared/public-page";
import { usePublicPage } from "@/hooks/use-public-page";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogClose, DialogFooter } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ArrowLeft } from "lucide-react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";


const legalContent = {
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
    closeButton: 'Close',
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
    closeButton: 'Cerrar',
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
    closeButton: 'Fechar',
  }
};


const content = {
    es: {
        title: "Crea tu cuenta",
        description: "Ingresa tu información para comenzar",
        firstNameLabel: "Nombre",
        lastNameLabel: "Apellido",
        emailLabel: "Correo Electrónico",
        passwordLabel: "Contraseña",
        createButton: "Crear una cuenta",
        loadingButton: "Creando Cuenta...",
        googleButton: "Regístrate con Google",
        hasAccount: "¿Ya tienes una cuenta?",
        loginLink: "Iniciar Sesión",
        terms: "Acepto los ",
        termsLink: "Términos y Condiciones",
        and: " y la ",
        privacyLink: "Política de Privacidad",
        termsRequiredToast: "Por favor, acepta los Términos y Condiciones y la Política de Privacidad para continuar.",
        toastSuccessTitle: "¡Cuenta Creada!",
        toastSuccessDescription: "¡Bienvenido! Redirigiendo...",
        toastErrorTitle: "Error al Registrarse",
        toastErrorEmailInUse: "Este correo electrónico ya está en uso. Por favor, prueba con otro.",
        toastErrorWeakPassword: "La contraseña es demasiado débil. Debe tener al menos 6 caracteres.",
        toastErrorInvalidEmail: "Por favor, introduce una dirección de correo electrónico válida.",
        backToWelcome: "Volver a Perfiles",
        requiredField: "Este campo es obligatorio",
        passwordMinLength: "La contraseña debe tener al menos 6 caracteres",
    },
    en: {
        title: "Create your account",
        description: "Enter your information to get started",
        firstNameLabel: "First name",
        lastNameLabel: "Last name",
        emailLabel: "Email",
        passwordLabel: "Password",
        createButton: "Create an account",
        loadingButton: "Creating Account...",
        googleButton: "Sign up with Google",
        hasAccount: "Already have an account?",
        loginLink: "Login",
        terms: "I agree to the ",
        termsLink: "Terms & Conditions",
        and: " and the ",
        privacyLink: "Privacy Policy",
        termsRequiredToast: "Please agree to the Terms & Conditions and Privacy Policy to continue.",
        toastSuccessTitle: "Account Created!",
        toastSuccessDescription: "Welcome! Redirecting you...",
        toastErrorTitle: "Signup Failed",
        toastErrorEmailInUse: "This email is already in use. Please try another one.",
        toastErrorWeakPassword: "The password is too weak. It should be at least 6 characters long.",
        toastErrorInvalidEmail: "Please enter a valid email address.",
        backToWelcome: "Back to Profiles",
        requiredField: "This field is required",
        passwordMinLength: "Password must be at least 6 characters",
    },
    pt: {
        title: "Crie sua conta",
        description: "Insira suas informações para começar",
        firstNameLabel: "Nome",
        lastNameLabel: "Sobrenome",
        emailLabel: "E-mail",
        passwordLabel: "Senha",
        createButton: "Criar uma conta",
        loadingButton: "Criando Conta...",
        googleButton: "Cadastre-se com o Google",
        hasAccount: "Já tem uma conta?",
        loginLink: "Entrar",
        terms: "Eu concordo com os ",
        termsLink: "Termos e Condições",
        and: " e a ",
        privacyLink: "Política de Privacidade",
        termsRequiredToast: "Por favor, concorde com os Termos e Condições e a Política de Privacidade para continuar.",
        toastSuccessTitle: "Conta Criada!",
        toastSuccessDescription: "Bem-vindo! Redirecionando...",
        toastErrorTitle: "Falha no Cadastro",
        toastErrorEmailInUse: "Este e-mail já está em uso. Por favor, tente outro.",
        toastErrorWeakPassword: "A senha é muito fraca. Deve ter pelo menos 6 caracteres.",
        toastErrorInvalidEmail: "Por favor, insira um endereço de e-mail válido.",
        backToWelcome: "Voltar aos Perfis",
        requiredField: "Este campo é obrigatório",
        passwordMinLength: "A senha deve ter pelo menos 6 caracteres",
    }
};

const dataKeys = [
    'weightData', 'glucoseData', 'bpData', 'sleepData', 'menstrualData', 'foodAnalysisHistory'
];

function LegalContent({ lang }: { lang: 'en' | 'es' | 'pt' }) {
    const t = legalContent[lang] || legalContent['en'];
    return (
        <DialogContent className="max-w-3xl">
            <DialogHeader>
                <DialogTitle>{t.title}</DialogTitle>
                <DialogDescription>{t.description}</DialogDescription>
            </DialogHeader>
            <ScrollArea className="h-[60vh] pr-6">
                <div className="space-y-8 py-4">
                    <Separator />
                    <section>
                        <h2 className="text-xl font-semibold font-headline mb-4">{t.termsTitle}</h2>
                        <p className="text-muted-foreground whitespace-pre-line">{t.termsPlaceholder}</p>
                    </section>
                    <Separator />
                    <section>
                        <h2 className="text-xl font-semibold font-headline mb-4">{t.privacyTitle}</h2>
                        <p className="text-muted-foreground whitespace-pre-line">{t.privacyPlaceholder}</p>
                    </section>
                    <Separator />
                    <section>
                        <h2 className="text-xl font-semibold font-headline mb-4">{t.contactTitle}</h2>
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
                </div>
            </ScrollArea>
             <DialogFooter>
                <DialogClose asChild>
                    <Button variant="outline">{t.closeButton}</Button>
                </DialogClose>
            </DialogFooter>
        </DialogContent>
    );
}

function SignupPageContent() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { setContent, t, lang, isMounted } = usePublicPage();

  useEffect(() => {
    setContent(content);
  }, [setContent]);

  const formSchema = z.object({
    firstName: z.string().min(1, { message: t?.requiredField || "This field is required" }),
    lastName: z.string().min(1, { message: t?.requiredField || "This field is required" }),
    email: z.string().email({ message: t?.toastErrorInvalidEmail || "Please enter a valid email address." }),
    password: z.string().min(6, { message: t?.passwordMinLength || "Password must be at least 6 characters" }),
    agreedToTerms: z.boolean().refine((val) => val === true, {
        message: t?.termsRequiredToast || "Please agree to the Terms & Conditions and Privacy Policy to continue.",
    }),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      agreedToTerms: false,
    },
  });

  const handleSignUp = async (values: z.infer<typeof formSchema>) => {
    setIsLoading(true);

    try {
      await createUserWithEmailAndPassword(values.email, values.password);

      await updateProfile({
        displayName: `${values.firstName} ${values.lastName}`
      });

      toast({
        title: t.toastSuccessTitle,
        description: t.toastSuccessDescription,
      });

      const localDataExists = dataKeys.some(key => localStorage.getItem(key) !== null);
      if (localDataExists) {
        router.push('/merge');
      } else {
        router.push('/dashboard');
      }

    } catch (error: any) {
      let errorMessage = "An unknown error occurred.";
      switch (error.code) {
        case 'auth/email-already-in-use':
          errorMessage = t.toastErrorEmailInUse;
          break;
        case 'auth/weak-password':
          errorMessage = t.toastErrorWeakPassword;
          break;
        case 'auth/invalid-email':
          errorMessage = t.toastErrorInvalidEmail;
          break;
        default:
          errorMessage = error.message;
      }
      toast({
        title: t.toastErrorTitle,
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  if (!isMounted || !t) {
    return (
        <div className="flex items-center justify-center min-h-screen bg-background">
            <Card className="mx-auto max-w-sm w-full">
                <CardHeader>
                    <div className="flex justify-center mb-4">
                        <Skeleton className="h-12 w-12 rounded-full" />
                    </div>
                    <Skeleton className="h-6 w-3/4 mx-auto" />
                    <Skeleton className="h-4 w-full mt-2" />
                </CardHeader>
                <CardContent className="grid gap-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                           <Skeleton className="h-4 w-1/2" />
                           <Skeleton className="h-10 w-full" />
                        </div>
                        <div className="grid gap-2">
                            <Skeleton className="h-4 w-1/2" />
                            <Skeleton className="h-10 w-full" />
                        </div>
                    </div>
                    <div className="grid gap-2">
                        <Skeleton className="h-4 w-1/4" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                    <div className="grid gap-2">
                         <Skeleton className="h-4 w-1/4" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                </CardContent>
            </Card>
        </div>
    );
  }

  return (
    <Dialog>
      <div className="relative min-h-screen w-full flex items-center justify-center bg-background p-4">
        <Button variant="ghost" size="sm" className="absolute top-4 left-4 whitespace-normal h-auto" onClick={() => router.push('/welcome')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t.backToWelcome}
        </Button>
        <Card className="mx-auto max-w-sm">
            <CardHeader>
            <div className="flex justify-center mb-4 pt-2">
                <Logo className="h-12 w-12 text-primary" />
            </div>
            <CardTitle className="text-2xl font-headline text-center">{t.title}</CardTitle>
            <CardDescription className="text-center pt-1">
                {t.description}
            </CardDescription>
            </CardHeader>
            <CardContent>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(handleSignUp)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="firstName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t.firstNameLabel}</FormLabel>
                          <FormControl>
                            <Input placeholder="Max" {...field} />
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
                            <Input placeholder="Robinson" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                </div>
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t.emailLabel}</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="m@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t.passwordLabel}</FormLabel>
                      <FormControl>
                        <Input type="password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                    control={form.control}
                    name="agreedToTerms"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0 py-2">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                            <label
                                htmlFor="terms"
                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                                {t.terms}
                                <DialogTrigger asChild>
                                    <span className="underline cursor-pointer">{t.termsLink}</span>
                                </DialogTrigger>
                                {t.and}
                                <DialogTrigger asChild>
                                    <span className="underline cursor-pointer">{t.privacyLink}</span>
                                </DialogTrigger>
                                .
                            </label>
                            <FormMessage />
                        </div>
                      </FormItem>
                    )}
                  />

                <Button type="submit" className="w-full whitespace-normal h-auto" disabled={isLoading}>
                    {isLoading ? t.loadingButton : t.createButton}
                </Button>
                <Button variant="outline" className="w-full whitespace-normal h-auto" disabled>
                    {t.googleButton}
                </Button>
                </form>
            </Form>
            <div className="mt-4 text-center text-sm">
                {t.hasAccount}{" "}
                <Link href="/login" className="underline">
                {t.loginLink}
                </Link>
            </div>
            </CardContent>
        </Card>
      </div>
      <LegalContent lang={lang} />
    </Dialog>
  )
}

export default function SignupPage() {
    return (
        <PublicPage>
            <SignupPageContent />
        </PublicPage>
    )
}
