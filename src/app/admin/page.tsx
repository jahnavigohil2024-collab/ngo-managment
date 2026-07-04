'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { dbService } from '@/services/db';
import Alert, { AlertType } from '@/components/Alert';

export default function AdminLogin() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Alert State
  const [alert, setAlert] = useState<{ type: AlertType; message: string } | null>(null);

  // Auto-redirect if already logged in
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isLogged = localStorage.getItem('srs_admin_logged');
      if (isLogged === 'true') {
        router.push('/admin/dashboard');
      }
    }
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const isValid = await dbService.verifyAdminPassword(password);

    // Simulate database network delay
    setTimeout(() => {
      if (username.trim().toLowerCase() === 'admin' && isValid) {
        if (typeof window !== 'undefined') {
          localStorage.setItem('srs_admin_logged', 'true');
        }
        setAlert({ type: 'success', message: 'Login successful! Redirecting to dashboard...' });
        setTimeout(() => {
          router.push('/admin/dashboard');
        }, 1200);
      } else {
        setAlert({ type: 'error', message: 'Invalid username or password. Please try again.' });
        setLoading(false);
      }
    }, 800);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--light-bg)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        position: 'relative'
      }}
    >
      {alert && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      {/* Back button to public website */}
      <Link
        href="/"
        style={{
          position: 'absolute',
          top: '24px',
          left: '24px',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '14px',
          fontWeight: 600,
          color: 'var(--dark-light)',
          backgroundColor: '#ffffff',
          padding: '8px 16px',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        ← Back to Website
      </Link>

      <div
        className="card"
        style={{
          maxWidth: '400px',
          width: '100%',
          backgroundColor: '#ffffff',
          padding: '40px 32px',
          textAlign: 'center',
          boxShadow: 'var(--shadow-lg)'
        }}
      >
        {/* Brand Logo */}
        <div style={{ position: 'relative', width: '70px', height: '70px', margin: '0 auto 16px auto' }}>
          <Image
            src="/logo.jpg"
            alt="Sevashram Logo"
            fill
            sizes="70px"
            style={{ borderRadius: '50%', objectFit: 'cover' }}
            priority
          />
        </div>

        <h2
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '22px',
            fontWeight: 800,
            color: 'var(--dark)'
          }}
        >
          Admin Portal Login
        </h2>
        <p
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '13px',
            color: 'var(--dark-lighter)',
            marginBottom: '30px'
          }}
        >
          Shri Ramkrishna Sharda Sevashram, Anjar
        </p>

        <form onSubmit={handleLogin} style={{ textAlign: 'left' }}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <input
              type="text"
              required
              className="form-control"
              placeholder="e.g. admin"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
            />
          </div>

          <div className="form-group" style={{ marginBottom: '24px' }}>
            <label className="form-label">Password</label>
            <input
              type="password"
              required
              className="form-control"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{
              width: '100%',
              padding: '12px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px'
            }}
            disabled={loading}
          >
            {loading ? (
              <>
                <span
                  style={{
                    display: 'inline-block',
                    width: '16px',
                    height: '16px',
                    border: '2px solid #ffffff',
                    borderTop: '2px solid transparent',
                    borderRadius: '50%',
                    animation: 'pulseScale 1s linear infinite'
                  }}
                />
                Authenticating...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div style={{ marginTop: '24px', fontSize: '11px', color: 'var(--dark-lighter)' }}>
          For demo purposes: User = <b>admin</b> | Password = <b>admin123</b>
        </div>
      </div>
    </div>
  );
}
