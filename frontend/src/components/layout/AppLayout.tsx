'use client';

import { ReactNode } from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import { NetworkChecker } from '../NetworkChecker';
import { NotificationContainer } from '../NotificationContainer';

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <NetworkChecker />
      <Header />
      
      <main className="flex-1">
        {children}
      </main>
      
      <Footer />
      <NotificationContainer />
    </div>
  );
}