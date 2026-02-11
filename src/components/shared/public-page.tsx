
'use client';

import { PublicSettings } from "./public-settings";

type PublicPageProps = {
    children: React.ReactNode;
}

export function PublicPage({ children }: PublicPageProps) {
    return (
        <>
            <PublicSettings />
            {children}
        </>
    );
}
