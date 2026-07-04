'use client';

import React, { useEffect } from 'react';
import { CheckIcon, InfoIcon, CrossIcon } from '@/components/Icons';

export type AlertType = 'success' | 'warning' | 'error' | 'info';

interface AlertProps {
  type: AlertType;
  message: string;
  onClose: () => void;
  duration?: number;
}

export default function Alert({ type, message, onClose, duration = 4000 }: AlertProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [onClose, duration]);

  const getColors = () => {
    switch (type) {
      case 'success':
        return {
          bg: 'var(--success-light)',
          border: 'var(--success-border)',
          color: 'var(--success)',
          icon: <CheckIcon size={18} />
        };
      case 'warning':
        return {
          bg: 'var(--warning-light)',
          border: 'var(--warning-border)',
          color: 'var(--warning)',
          icon: <InfoIcon size={18} />
        };
      case 'error':
        return {
          bg: 'var(--danger-light)',
          border: 'var(--danger-border)',
          color: 'var(--danger)',
          icon: <CrossIcon size={18} />
        };
      case 'info':
      default:
        return {
          bg: 'var(--info-light)',
          border: 'var(--info-border)',
          color: 'var(--info)',
          icon: <InfoIcon size={18} />
        };
    }
  };

  const colors = getColors();

  return (
    <div
      style={{
        position: 'fixed',
        top: '24px',
        right: '24px',
        zIndex: 10000,
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '16px 20px',
        backgroundColor: colors.bg,
        border: `1px solid ${colors.border}`,
        borderRadius: 'var(--radius-md)',
        color: colors.color,
        boxShadow: 'var(--shadow-lg)',
        fontFamily: 'var(--font-heading)',
        fontWeight: 600,
        fontSize: '14px',
        animation: 'slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        maxWidth: '380px',
      }}
    >
      <span style={{ fontSize: '18px', display: 'flex', alignItems: 'center' }}>
        {colors.icon}
      </span>
      <div style={{ flex: 1, fontFamily: 'var(--font-body)', fontWeight: 500 }}>{message}</div>
      <button
        onClick={onClose}
        style={{
          background: 'none',
          border: 'none',
          color: 'inherit',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          opacity: 0.6,
          transition: 'opacity 0.2s',
          padding: '2px',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
        onMouseLeave={(e) => (e.currentTarget.style.opacity = '0.6')}
      >
        <CrossIcon size={12} />
      </button>
    </div>
  );
}
