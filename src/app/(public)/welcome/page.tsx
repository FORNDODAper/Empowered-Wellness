
'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser, onAuthStateChanged } from '@/lib/firebase/auth-wrapper';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { User, Server, UserPlus, LogIn, Cloud, ServerOff } from 'lucide-react';
import { usePublicPage } from '@/hooks/use-public-page';
import { PublicPage } from '@/components/shared/public-page';
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';

type UserProfile = {
    id: string;
    name: string;
    photoURL: string;
    isLocal: boolean;
};

const content = {
    en: {
        welcomeBack: "Welcome Back",
        chooseProfile: "Choose a profile to continue",
        localUser: "Local User",
        cloudAccount: "Cloud Account",
        localAccount: "Local Account",
        continueAs: "Continue as",
        useAnotherAccount: "Use another account",
        loadingProfiles: "Loading profiles...",
        getStarted: "Get Started",
        getStartedDescription: "Create a profile to begin your wellness journey.",
    },
    es: {
        welcomeBack: "Bienvenido de Nuevo",
        chooseProfile: "Elige un perfil para continuar",
        localUser: "Usuario Local",
        cloudAccount: "Cuenta en la Nube",
        localAccount: "Cuenta Local",
        continueAs: "Continuar como",
        useAnotherAccount: "Usar otra cuenta",
        loadingProfiles: "Cargando perfiles...",
        getStarted: "Comenzar",
        getStartedDescription: "Crea un perfil para comenzar tu viaje de bienestar.",
    },
    pt: {
        welcomeBack: "Bem-vindo de Volta",
        chooseProfile: "Escolha um perfil para continuar",
        localUser: "Usuário Local",
        cloudAccount: "Conta na Nuvem",
        localAccount: "Conta Local",
        continueAs: "Continuar como",
        useAnotherAccount: "Usar outra conta",
        loadingProfiles: "Carregando perfis...",
        getStarted: "Começar",
        getStartedDescription: "Crie um perfil para iniciar a sua jornada de bem-estar.",
    }
};

export default function WelcomePage() {
    const [profiles, setProfiles] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const { setContent, t, isMounted } = usePublicPage();

    useEffect(() => {
        setContent(content);
    }, [setContent]);
    
    useEffect(() => {
        const getProfiles = async () => {
            setLoading(true);
            const loadedProfiles: UserProfile[] = [];
            const profileIds = new Set<string>();

            const currentUser = getCurrentUser();
            if (currentUser && !profileIds.has(currentUser.uid)) {
                loadedProfiles.push({
                    id: currentUser.uid,
                    name: currentUser.displayName || 'Cloud User',
                    photoURL: currentUser.photoURL || '',
                    isLocal: false
                });
                profileIds.add(currentUser.uid);
            }
            
            const localUserRaw = localStorage.getItem('localUser');
            if (localUserRaw) {
                const localUser = JSON.parse(localUserRaw);
                 if (!profileIds.has(localUser.id)) {
                    loadedProfiles.push({
                        id: localUser.id,
                        name: localStorage.getItem('userName') || localUser.name,
                        photoURL: localStorage.getItem('userProfilePicture') || localUser.photoURL,
                        isLocal: true
                    });
                    profileIds.add(localUser.id);
                }
            }
            
            const otherUsersRaw = localStorage.getItem('savedCloudUsers');
            if (otherUsersRaw) {
                const otherUsers = JSON.parse(otherUsersRaw);
                otherUsers.forEach((user: UserProfile) => {
                    if (!profileIds.has(user.id)) {
                        loadedProfiles.push(user);
                        profileIds.add(user.id);
                    }
                });
            }

            setProfiles(loadedProfiles);
            setLoading(false);
        };

        const unsubscribe = onAuthStateChanged((user) => {
          getProfiles();
        });
        
        return () => unsubscribe();
    }, [router]);
    
    const handleProfileSelect = (profile: UserProfile) => {
      // If it's the currently logged-in user or a local user, just go to the dashboard
      const currentUser = getCurrentUser();
      if ((currentUser && currentUser.uid === profile.id) || profile.isLocal) {
        if(profile.isLocal) {
            localStorage.setItem('userName', profile.name);
        }
        router.push('/dashboard');
      } else {
        // If it's a saved cloud user that is not currently logged in, go to login page
        router.push('/login');
      }
    };

    if (loading || !isMounted || !t) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center bg-background py-16 px-4">
                <Card className="w-full max-w-md">
                    <CardHeader className="text-center">
                        <Skeleton className="h-8 w-48 mx-auto" />
                        <Skeleton className="h-4 w-64 mx-auto mt-2" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-4 rounded-lg border p-4">
                           <Skeleton className="h-16 w-16 rounded-full" />
                           <div className="flex-1 space-y-2">
                             <Skeleton className="h-6 w-3/4" />
                             <Skeleton className="h-4 w-1/2" />
                           </div>
                        </div>
                         <div className="flex items-center gap-4 rounded-lg border p-4">
                           <Skeleton className="h-16 w-16 rounded-full" />
                            <div className="flex-1 space-y-2">
                             <Skeleton className="h-6 w-3/4" />
                             <Skeleton className="h-4 w-1/2" />
                           </div>
                        </div>
                    </CardContent>
                    <CardFooter className='flex-col gap-2'>
                        <Skeleton className="h-10 w-full" />
                    </CardFooter>
                </Card>
            </div>
        );
    }
    
    return (
        <PublicPage>
            <div className="flex min-h-screen flex-col items-center justify-center bg-background py-16 px-4">
                <Card className="w-full max-w-md">
                    <CardHeader className="text-center">
                        <CardTitle className="text-3xl font-bold font-headline">{profiles.length > 0 ? t.welcomeBack : t.getStarted}</CardTitle>
                        <CardDescription>{profiles.length > 0 ? t.chooseProfile : t.getStartedDescription}</CardDescription>
                    </CardHeader>
                    {profiles.length > 0 && (
                        <CardContent className="space-y-4">
                            {profiles.map(profile => (
                                <button key={profile.id} onClick={() => handleProfileSelect(profile)} className="w-full text-left">
                                    <div className="flex items-center gap-4 rounded-lg border p-4 hover:bg-accent transition-colors">
                                        <Avatar className="h-16 w-16">
                                            <AvatarImage src={profile.photoURL} />
                                            <AvatarFallback>
                                            {profile.isLocal ? <Server /> : <User />}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1">
                                            <p className="font-semibold text-lg">{profile.name}</p>
                                            <Badge variant={profile.isLocal ? "secondary" : "default"} className="mt-1">
                                                {profile.isLocal ? <ServerOff className="mr-1.5 h-3 w-3" /> : <Cloud className="mr-1.5 h-3 w-3" />}
                                                {profile.isLocal ? t.localAccount : t.cloudAccount}
                                            </Badge>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </CardContent>
                    )}
                     <CardFooter className='flex-col gap-2'>
                        {profiles.length > 0 ? (
                           <>
                             <Separator className="mb-4" />
                             <Button variant="outline" className="w-full h-auto whitespace-normal" asChild>
                               <Link href="/start">
                                 <UserPlus className="mr-2 h-4 w-4" /> {t.useAnotherAccount}
                               </Link>
                             </Button>
                           </>
                        ) : (
                           <Button className="w-full h-auto whitespace-normal" asChild>
                               <Link href="/start">
                                 <UserPlus className="mr-2 h-4 w-4" /> {t.getStarted}
                               </Link>
                           </Button>
                        )}
                    </CardFooter>
                </Card>
            </div>
        </PublicPage>
    );
}
