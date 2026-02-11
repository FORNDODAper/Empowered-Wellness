
'use client';

import Link from "next/link"
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { signInWithEmailAndPassword } from "@/lib/firebase/auth-wrapper";
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Logo } from "@/components/shared/logo"
import { useToast } from "@/hooks/use-toast";
import { PublicPage } from "@/components/shared/public-page";
import { usePublicPage } from "@/hooks/use-public-page";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const content = {
  es: {
    title: "Iniciar Sesión",
    description: "Ingresa tu correo para acceder a tu cuenta",
    emailLabel: "Correo Electrónico",
    passwordLabel: "Contraseña",
    forgotPasswordLink: "¿Olvidaste tu contraseña?",
    loginButton: "Iniciar Sesión",
    loadingButton: "Iniciando Sesión...",
    googleButton: "Iniciar Sesión con Google",
    noAccount: "¿No tienes una cuenta?",
    signUpLink: "Regístrate",
    toastSuccessTitle: "¡Inicio de Sesión Exitoso!",
    toastSuccessDescription: "¡Bienvenido de nuevo! Redirigiendo...",
    toastErrorTitle: "Error al Iniciar Sesión",
    toastErrorUserNotFound: "No se encontró ninguna cuenta con esta dirección de correo electrónico.",
    toastErrorWrongPassword: "Contraseña incorrecta. Por favor, inténtalo de nuevo.",
    toastErrorInvalidEmail: "Por favor, introduce una dirección de correo electrónico válida.",
    toastErrorDefault: "No se pudo iniciar sesión. Por favor, comprueba tus credenciales.",
    backToWelcome: "Volver a Perfiles",
    requiredField: "Este campo es obligatorio",
  },
  en: {
    title: "Login",
    description: "Enter your email to login to your account",
    emailLabel: "Email",
    passwordLabel: "Password",
    forgotPasswordLink: "Forgot your password?",
    loginButton: "Login",
    loadingButton: "Logging in...",
    googleButton: "Login with Google",
    noAccount: "Don't have an account?",
    signUpLink: "Sign up",
    toastSuccessTitle: "Login Successful!",
    toastSuccessDescription: "Welcome back! Redirecting...",
    toastErrorTitle: "Login Failed",
    toastErrorUserNotFound: "No account found with this email address.",
    toastErrorWrongPassword: "Incorrect password. Please try again.",
    toastErrorInvalidEmail: "Please enter a valid email address.",
    toastErrorDefault: "Failed to login. Please check your credentials.",
    backToWelcome: "Back to Profiles",
    requiredField: "This field is required",
  },
  pt: {
    title: "Login",
    description: "Digite seu e-mail para fazer login na sua conta",
    emailLabel: "E-mail",
    passwordLabel: "Senha",
    forgotPasswordLink: "Esqueceu sua senha?",
    loginButton: "Entrar",
    loadingButton: "Entrando...",
    googleButton: "Entrar com o Google",
    noAccount: "Não tem uma conta?",
    signUpLink: "Cadastre-se",
    toastSuccessTitle: "Login bem-sucedido!",
    toastSuccessDescription: "Bem-vindo de volta! Redirecionando...",
    toastErrorTitle: "Falha no Login",
    toastErrorUserNotFound: "Nenhuma conta encontrada com este endereço de e-mail.",
    toastErrorWrongPassword: "Senha incorreta. Por favor, tente novamente.",
    toastErrorInvalidEmail: "Por favor, insira um endereço de e-mail válido.",
    toastErrorDefault: "Falha ao fazer login. Por favor, verifique suas credenciais.",
    backToWelcome: "Voltar aos Perfis",
    requiredField: "Este campo é obrigatório",
  }
};

const dataKeys = [
  'weightData', 'glucoseData', 'bpData', 'sleepData', 'menstrualData', 'foodAnalysisHistory', 'userMotivationalQuotes', 'preferences', 'lang', 'userName', 'userProfilePicture', 'colorTheme', 'colorThemes'
];


function LoginPageContent() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { setContent, t, lang, isMounted } = usePublicPage();

  useEffect(() => {
    setContent(content);
  }, [setContent]);

  const formSchema = z.object({
    email: z.string().email({ message: t?.toastErrorInvalidEmail || "Please enter a valid email address." }),
    password: z.string().min(1, { message: t?.requiredField || "This field is required" }),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: ""
    }
  })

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

  const handleLogin = async (values: z.infer<typeof formSchema>) => {
    setIsLoading(true);

    try {
      await signInWithEmailAndPassword(values.email, values.password);

      const localDataExists = dataKeys.some(key => localStorage.getItem(key) !== null);

      toast({
        title: t.toastSuccessTitle,
        description: t.toastSuccessDescription,
      });

      if (localDataExists) {
        router.push('/merge');
      } else {
        router.push('/dashboard');
      }

    } catch (error: any) {
      console.error(error);
      let errorMessage = t.toastErrorDefault;
      switch (error.code) {
        case 'auth/user-not-found':
        case 'auth/invalid-credential':
          errorMessage = t.toastErrorUserNotFound;
          break;
        case 'auth/wrong-password':
          errorMessage = t.toastErrorWrongPassword;
          break;
        case 'auth/invalid-email':
          errorMessage = t.toastErrorInvalidEmail;
          break;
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


  return (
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
            <form onSubmit={form.handleSubmit(handleLogin)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.emailLabel}</FormLabel>
                    <FormControl>
                      <Input placeholder="m@example.com" {...field} />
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
                    <div className="flex items-center">
                      <FormLabel>{t.passwordLabel}</FormLabel>
                      <Link
                        href="#"
                        className="ml-auto inline-block text-sm underline"
                      >
                        {t.forgotPasswordLink}
                      </Link>
                    </div>
                    <FormControl>
                      <Input type="password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full whitespace-normal h-auto" disabled={isLoading}>
                {isLoading ? t.loadingButton : t.loginButton}
              </Button>
              <Button variant="outline" className="w-full whitespace-normal h-auto" disabled>
                {t.googleButton}
              </Button>
            </form>
          </Form>
          <div className="mt-4 text-center text-sm">
            {t.noAccount}{" "}
            <Link href="/signup" className="underline">
              {t.signUpLink}
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function LoginPage() {
  return (
    <PublicPage>
      <LoginPageContent />
    </PublicPage>
  )
}
