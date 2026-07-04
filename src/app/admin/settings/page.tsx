'use client';

import {
  UsersIcon,
  CheckIcon,
  CrossIcon,
  GraduationIcon,
  BookIcon,
  PencilIcon,
  ScrollIcon,
  ImageIcon,
  MapPinIcon,
  PhoneIcon,
  MailIcon,
  SearchIcon,
  SettingsIcon,
  LockIcon,
  TrashIcon,
  RefreshIcon,
  PrinterIcon,
  PlusIcon,
  EyeIcon,
  LightningIcon,
  CalendarIcon,
  InfoIcon,
  ActiveIcon
} from '@/components/Icons';


import React, { useState } from 'react';
import Header from '@/components/Header';
import Alert, { AlertType } from '@/components/Alert';
import { dbService } from '@/services/db';

export default function SecuritySettings() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Alert State
  const [alert, setAlert] = useState<{ type: AlertType; message: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword.length < 6) {
      setAlert({ type: 'warning', message: 'New password must be at least 6 characters long.' });
      return;
    }

    if (newPassword !== confirmPassword) {
      setAlert({ type: 'error', message: 'New passwords do not match.' });
      return;
    }

    const isValid = await dbService.verifyAdminPassword(currentPassword);
    if (!isValid) {
      setAlert({ type: 'error', message: 'Verification failed. Current password is incorrect.' });
      return;
    }

    setLoading(true);
    setTimeout(async () => {
      await dbService.changeAdminPassword(newPassword);
      setAlert({ type: 'success', message: 'Success! Admin password has been updated.' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setLoading(false);
    }, 800);
  };

  const handleDbReset = async () => {
    if (confirm("WARNING: This will reset all students, exams, attendance, and events back to default demo seeds. Are you sure?")) {
      await dbService.resetToDefaultSeed();
      setAlert({ type: 'success', message: 'System database has been reset to default values successfully!' });
    }
  };

  return (
    <div>
      <Header
        title="Security Settings"
        subtitle="Manage administrator access credentials and database resets"
      />

      {alert && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      <div style={{ padding: '32px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '32px' }}>
        
        {/* Change Password Card */}
        <div className="card" style={{ height: 'fit-content' }}>
          <h3
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '18px',
              fontWeight: 700,
              marginBottom: '20px',
              color: 'var(--dark)',
              borderBottom: '1px solid var(--border-light)',
              paddingBottom: '12px'
            }}
          >
            <LockIcon size={18} style={{marginRight: '8px'}} /> Change Admin Password
          </h3>

          <form onSubmit={handlePasswordChange}>
            <div className="form-group">
              <label className="form-label">Current Password</label>
              <input
                type="password"
                required
                className="form-control"
                placeholder="Enter current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">New Password</label>
              <input
                type="password"
                required
                className="form-control"
                placeholder="Enter new password (min. 6 chars)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: '24px' }}>
              <label className="form-label">Confirm New Password</label>
              <input
                type="password"
                required
                className="form-control"
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Updating Credentials...' : 'Save New Password'}
            </button>
          </form>
        </div>

        {/* Database Maintenance Card */}
        <div className="card" style={{ height: 'fit-content' }}>
          <h3
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '18px',
              fontWeight: 700,
              marginBottom: '20px',
              color: 'var(--dark)',
              borderBottom: '1px solid var(--border-light)',
              paddingBottom: '12px'
            }}
          >
            <SettingsIcon size={18} style={{marginRight: '8px'}} /> System Maintenance
          </h3>

          <p style={{ fontSize: '14px', color: 'var(--dark-light)', lineHeight: '1.6', marginBottom: '24px' }}>
            Restoring default seeds will clear all custom additions and load the pre-populated students, events, 
            attendance marks, and exam score sheets. This is highly useful for testing and demonstrations.
          </p>

          <button
            onClick={handleDbReset}
            className="btn btn-secondary"
            style={{
              width: '100%',
              borderColor: 'rgba(217, 95, 2, 0.4)',
              color: 'var(--primary)',
              fontWeight: 700,
              padding: '12px'
            }}
          >
            <RefreshIcon size={14} /> Reset Database to Default Seeds
          </button>
        </div>

      </div>
    </div>
  );
}
