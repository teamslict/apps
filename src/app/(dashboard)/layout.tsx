'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { useState, useCallback } from 'react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleMenuClose = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  const handleMenuOpen = useCallback(() => {
    setIsMobileMenuOpen(true);
  }, []);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar
        isMobileMenuOpen={isMobileMenuOpen}
        onClose={handleMenuClose}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onMenuClick={handleMenuOpen} />
        <main className="flex-1 overflow-auto px-4 md:px-6 pb-6">
          {children}
        </main>
      </div>
    </div>
  );
}
