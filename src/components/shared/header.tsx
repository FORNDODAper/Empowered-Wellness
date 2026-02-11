
'use client';

import React from 'react';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { ProfileMenu } from './profile-menu';


function HeaderComponent() {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-card px-4 sm:px-6">
      <SidebarTrigger className="md:hidden" />
      <div className="flex items-center gap-2 ml-auto">
        <ProfileMenu />
      </div>
    </header>
  );
}

export const Header = React.memo(HeaderComponent);
