
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarContent,
  SidebarFooter,
} from '@/components/ui/sidebar';
import {
  LayoutDashboard,
  BarChartBig,
  Droplets,
  HeartPulse,
  Camera,
  User,
  LogOut,
  Star,
  Bed,
  HeartHandshake,
  MessageSquarePlus,
  Bug,
  Shield,
} from 'lucide-react';
import { Logo } from '@/components/shared/logo';
import { Button } from '../ui/button';
import { useToast } from '@/hooks/use-toast';
import { getCurrentUser, signOut } from '@/lib/firebase/auth-wrapper';
import { useDashboardPage } from '@/hooks/use-dashboard-page';
import { Separator } from '../ui/separator';
import React, { useMemo } from 'react';

const content = {
  en: {
    appName: "Empowered Wellness",
    dashboard: "Dashboard",
    weight: "Weight",
    glucose: "Glucose",
    bloodPressure: "Blood Pressure",
    sleep: "Sleep",
    menstrualCycle: "Menstrual Cycle",
    foodAnalyzer: "AI Food Analyzer",
    suggestIdea: "Suggest an Idea",
    reportBug: "Report a Bug",
    premiumTitle: "Go Premium",
    premiumDescription: "Unlock all features and get unlimited access to our support team.",
    upgradeButton: "Upgrade",
    profile: "Profile & Settings",
    logout: "Logout",
    legalAndContact: "Legal & Contact",
    logoutSuccess: "Logged Out",
    logoutSuccessDescription: "You have been successfully logged out.",
    logoutError: "Logout Failed",
    logoutErrorDescription: "An error occurred while logging out. Please try again."
  },
  es: {
    appName: "Empowered Wellness",
    dashboard: "Panel",
    weight: "Peso",
    glucose: "Glucosa",
    bloodPressure: "Presión Arterial",
    sleep: "Sueño",
    menstrualCycle: "Ciclo Menstrual",
    foodAnalyzer: "Analizador de Alimentos IA",
    suggestIdea: "Sugerir una Idea",
    reportBug: "Reportar un Error",
    premiumTitle: "Hazte Premium",
    premiumDescription: "Desbloquea todas las funciones y obtén acceso ilimitado a nuestro equipo de soporte.",
    upgradeButton: "Actualizar",
    profile: "Perfil y Configuración",
    logout: "Cerrar Sesión",
    legalAndContact: "Legal y Contacto",
    logoutSuccess: "Sesión Cerrada",
    logoutSuccessDescription: "Has cerrado sesión correctamente.",
    logoutError: "Fallo al Cerrar Sesión",
    logoutErrorDescription: "Ocurrió un error al cerrar sesión. Por favor, inténtalo de nuevo."
  },
  pt: {
    appName: "Empowered Wellness",
    dashboard: "Painel",
    weight: "Peso",
    glucose: "Glicose",
    bloodPressure: "Pressão Arterial",
    sleep: "Sono",
    menstrualCycle: "Ciclo Menstrual",
    foodAnalyzer: "Analisador de Alimentos IA",
    suggestIdea: "Sugerir uma Ideia",
    reportBug: "Reportar um Erro",
    premiumTitle: "Seja Premium",
    premiumDescription: "Desbloqueie todos os recursos e tenha acesso ilimitado à nossa equipe de suporte.",
    upgradeButton: "Atualizar",
    profile: "Perfil e Configurações",
    logout: "Sair",
    legalAndContact: "Legal e Contato",
    logoutSuccess: "Sessão Encerrada",
    logoutSuccessDescription: "Você saiu com sucesso.",
    logoutError: "Falha ao Sair",
    logoutErrorDescription: "Ocorreu um erro ao sair. Por favor, tente novamente."
  }
};

const getMenuItems = (t: typeof content.en, showMenstrualCycle: boolean) => [
  { href: '/dashboard', label: t.dashboard, icon: LayoutDashboard },
  { href: '/dashboard/weight', label: t.weight, icon: BarChartBig },
  { href: '/dashboard/glucose', label: t.glucose, icon: Droplets },
  { href: '/dashboard/blood-pressure', label: t.bloodPressure, icon: HeartPulse },
  { href: '/dashboard/sleep', label: t.sleep, icon: Bed },
  ...(showMenstrualCycle ? [{ href: '/dashboard/menstrual-cycle', label: t.menstrualCycle, icon: HeartHandshake }] : []),
  { href: '/dashboard/food-analyzer', label: t.foodAnalyzer, icon: Camera },
];

const getFeedbackItems = (t: typeof content.en) => [
  { href: '/dashboard/feedback', label: t.suggestIdea, icon: MessageSquarePlus },
  { href: '/dashboard/report-bug', label: t.reportBug, icon: Bug },
];

type MenuItem = {
  href: string;
  label: string;
  icon: React.ElementType;
};

type SidebarNavContentProps = {
  pathname: string;
  menuItems: MenuItem[];
  feedbackItems: MenuItem[];
  t: typeof content.en;
  onLogout: () => void;
};

const SidebarNavContent = React.memo(({ pathname, menuItems, feedbackItems, t, onLogout }: SidebarNavContentProps) => {
  return (
    <>
      <SidebarHeader>
        <Link href="/dashboard" className="flex items-center gap-2">
          <Logo className="w-8 h-8 text-primary" />
          <span className="font-bold text-lg font-headline group-data-[collapsible=icon]:hidden">
            {t.appName}
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname.startsWith(item.href) && (item.href !== '/dashboard' || pathname === '/dashboard')}
                tooltip={{ children: item.label }}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
        <Separator />
         <SidebarMenu>
          {feedbackItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname.startsWith(item.href)}
                tooltip={{ children: item.label }}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <div className="rounded-lg bg-sidebar-accent p-4 group-data-[collapsible=icon]:p-2 group-data-[collapsible=icon]:bg-transparent text-center space-y-2">
            <h3 className="font-bold font-headline group-data-[collapsible=icon]:hidden">{t.premiumTitle}</h3>
            <p className="text-sm text-sidebar-accent-foreground group-data-[collapsible=icon]:hidden">{t.premiumDescription}</p>
            <Button size="sm" className="w-full group-data-[collapsible=icon]:aspect-square group-data-[collapsible=icon]:p-0" asChild>
                <Link href="/dashboard/pricing">
                    <Star className="group-data-[collapsible=icon]:size-4" />
                    <span className="group-data-[collapsible=icon]:hidden">{t.upgradeButton}</span>
                </Link>
            </Button>
        </div>
        <SidebarMenu>
           <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={pathname.endsWith('/legal')} tooltip={{ children: t.legalAndContact }}>
              <Link href="/legal">
                <Shield />
                <span>{t.legalAndContact}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={pathname === '/dashboard/profile'} tooltip={{ children: t.profile }}>
              <Link href="/dashboard/profile">
                <User />
                <span>{t.profile}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={onLogout} tooltip={{ children: t.logout }}>
              <LogOut />
              <span>{t.logout}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </>
  );
});
SidebarNavContent.displayName = 'SidebarNavContent';


export function SidebarNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const { preferences, isMounted } = useDashboardPage();
  const t = content[preferences.lang] || content['en'];

  const handleLogout = async () => {
    try {
      const currentUser = getCurrentUser();
      if (currentUser) {
        const savedUsersRaw = localStorage.getItem('savedCloudUsers');
        let savedUsers = savedUsersRaw ? JSON.parse(savedUsersRaw) : [];
        const userProfile = { id: currentUser.uid, name: currentUser.displayName || 'Cloud User', photoURL: currentUser.photoURL || '', isLocal: false };

        if (!savedUsers.find((u: any) => u.id === currentUser.uid)) {
            savedUsers.push(userProfile);
        }
        localStorage.setItem('savedCloudUsers', JSON.stringify(savedUsers));
      }
      await signOut();
      toast({
        title: t.logoutSuccess,
        description: t.logoutSuccessDescription,
      });
      router.push('/');
    } catch (error) {
      toast({
        title: t.logoutError,
        description: t.logoutErrorDescription,
        variant: "destructive",
      });
    }
  };

  const menuItems = useMemo(() => getMenuItems(t, preferences.showMenstrualCycle), [t, preferences.showMenstrualCycle]);
  const feedbackItems = useMemo(() => getFeedbackItems(t), [t]);

  if (!isMounted) {
    return null;
  }

  return (
    <SidebarNavContent
      pathname={pathname}
      menuItems={menuItems}
      feedbackItems={feedbackItems}
      t={t}
      onLogout={handleLogout}
    />
  );
}
