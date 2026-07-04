'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Sidebar from '@/components/Sidebar';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Monitor path changes to auto-close sidebar on mobile navigation
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 992); // Breakpoint for admin sidebar scaling
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    // If we are at the login page /admin, skip check
    if (pathname === '/admin') {
      setAuthorized(true);
      setChecking(false);
      return;
    }

    if (typeof window !== 'undefined') {
      const isLogged = localStorage.getItem('srs_admin_logged');
      if (isLogged === 'true') {
        setAuthorized(true);
      } else {
        router.push('/admin');
      }
      setChecking(false);
    }
  }, [pathname, router]);

  if (checking) {
    return (
      <div
        style={{
          height: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'var(--light-bg)',
          fontFamily: 'var(--font-heading)',
          color: 'var(--primary)',
          fontWeight: 600
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              border: '3px solid var(--primary-light)',
              borderTop: '3px solid var(--primary)',
              borderRadius: '50%',
              animation: 'pulseScale 1s linear infinite',
              margin: '0 auto 12px auto'
            }}
          />
          Verifying security authorization...
        </div>
      </div>
    );
  }

  // If we are on the login page, just render the child login component directly without Sidebar
  if (pathname === '/admin') {
    return <>{children}</>;
  }

  // If authorized, show layout with Sidebar and content area
  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--light-bg)' }}>
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} isMobile={isMobile} />
      <main
        style={{
          marginLeft: isMobile ? 0 : 'var(--sidebar-width)',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0 // Prevents flex child from overflowing
        }}
      >
        {isMobile && (
          <header
            className="no-print"
            style={{
              height: '56px',
              backgroundColor: '#ffffff',
              borderBottom: '1px solid var(--border-color)',
              display: 'flex',
              alignItems: 'center',
              padding: '0 16px',
              gap: '12px',
              position: 'sticky',
              top: 0,
              zIndex: 90,
              boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
            }}
          >
            <button
              onClick={() => setIsSidebarOpen(true)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '8px',
                color: 'var(--dark)'
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="3" y1="12" x2="21" y2="12" strokeLinecap="round" />
                <line x1="3" y1="6" x2="21" y2="6" strokeLinecap="round" />
                <line x1="3" y1="18" x2="21" y2="18" strokeLinecap="round" />
              </svg>
            </button>
            <span style={{ fontWeight: 800, color: 'var(--primary)', fontFamily: 'var(--font-heading)', fontSize: '15px' }}>
              Sharda Sevashram Admin
            </span>
          </header>
        )}
        {children}
      </main>
    </div>
  );
}
