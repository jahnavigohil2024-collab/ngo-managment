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


import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import Alert, { AlertType } from '@/components/Alert';
import { dbService } from '@/services/db';
import { Student, AttendanceRecord, COURSES } from '@/types';

export default function AttendanceManagement() {
  const [selectedCourse, setSelectedCourse] = useState<string>(COURSES[0]);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [activeStudents, setActiveStudents] = useState<Student[]>([]);
  const [attendanceStates, setAttendanceStates] = useState<{ [studentId: string]: 'Present' | 'Absent' }>({});
  const [attendanceRates, setAttendanceRates] = useState<{ [studentId: string]: { total: number; present: number; absent: number; percentage: number } }>({});
  
  // Alert State
  const [alert, setAlert] = useState<{ type: AlertType; message: string } | null>(null);
  const [isUpdateMode, setIsUpdateMode] = useState<boolean>(false);

  // Load active students and existing attendance records for the selected course + date
  useEffect(() => {
    async function loadData() {
      const allStudents = await dbService.getStudents();
      // Filter active students for selected course
      const courseActives = allStudents.filter(s => s.status === 'Active' && s.course === selectedCourse);
      setActiveStudents(courseActives);

      // Pre-load attendance rates
      const rates: { [studentId: string]: { total: number; present: number; absent: number; percentage: number } } = {};
      for (const s of courseActives) {
        const stats = await dbService.getStudentAttendanceStats(s.id);
        rates[s.id] = stats;
      }
      setAttendanceRates(rates);

      // Fetch existing attendance records
      const allAttendance = await dbService.getAttendance();
      const existingDayRecs = allAttendance.filter(a => a.date === selectedDate && a.course === selectedCourse);

      const initialStates: { [studentId: string]: 'Present' | 'Absent' } = {};
      if (existingDayRecs.length > 0) {
        existingDayRecs.forEach(r => {
          initialStates[r.studentId] = r.status;
        });
        setIsUpdateMode(true);
        setAlert({ type: 'info', message: `Note: Attendance records for this date and course already exist. Submitting again will update the records.` });
      } else {
        // Default all to Present
        courseActives.forEach(s => {
          initialStates[s.id] = 'Present';
        });
        setIsUpdateMode(false);
      }
      setAttendanceStates(initialStates);
    }

    loadData();
  }, [selectedCourse, selectedDate]);

  const toggleAttendance = (studentId: string) => {
    setAttendanceStates(prev => ({
      ...prev,
      [studentId]: prev[studentId] === 'Present' ? 'Absent' : 'Present'
    }));
  };

  const handleSelectAll = (status: 'Present' | 'Absent') => {
    const updated: { [studentId: string]: 'Present' | 'Absent' } = {};
    activeStudents.forEach(s => {
      updated[s.id] = status;
    });
    setAttendanceStates(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (activeStudents.length === 0) {
      setAlert({ type: 'warning', message: 'No active students enrolled in this course to log attendance.' });
      return;
    }

    const recordsToSave: AttendanceRecord[] = activeStudents.map(s => ({
      id: `${selectedCourse}-${selectedDate}-${s.id}`,
      studentId: s.id,
      course: selectedCourse,
      date: selectedDate,
      status: attendanceStates[s.id] || 'Present'
    }));

    await dbService.saveAttendance(recordsToSave);
    setAlert({
      type: 'success',
      message: isUpdateMode 
        ? `Attendance records updated successfully for ${selectedCourse} on ${selectedDate}.`
        : `Attendance logs saved successfully for ${selectedCourse} on ${selectedDate}.`
    });

    setIsUpdateMode(true); // Now marked as existing
  };

  return (
    <div style={{ paddingBottom: '40px' }}>
      <Header
        title="Attendance Roster Log"
        subtitle="Manage present/absent schedules, view individual metrics and prevent duplications"
      />

      {alert && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      <div style={{ padding: '32px' }}>
        
        {/* FILTER BAR & SETTINGS */}
        <form onSubmit={handleSubmit} className="card" style={{ padding: '24px', backgroundColor: '#ffffff', marginBottom: '24px' }}>
          <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '16px', fontWeight: 700, color: 'var(--dark)', marginBottom: '16px' }}>
            <CalendarIcon size={18} style={{marginRight: '8px'}} /> Course & Date Selection
          </h4>

          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'flex-end', marginBottom: '20px' }}>
            
            <div className="form-group" style={{ margin: 0, flex: 1, minWidth: '220px' }}>
              <label className="form-label">Select Course</label>
              <select
                className="form-control"
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
              >
                {COURSES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="form-group" style={{ margin: 0, flex: 1, minWidth: '220px' }}>
              <label className="form-label">Attendance Date</label>
              <input
                type="date"
                required
                className="form-control"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => handleSelectAll('Present')}
                style={{ height: '42px', fontSize: '13px' }}
                disabled={activeStudents.length === 0}
              >
                <CheckIcon size={14} /> All Present
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => handleSelectAll('Absent')}
                style={{ height: '42px', fontSize: '13px' }}
                disabled={activeStudents.length === 0}
              >
                <CrossIcon size={14} /> All Absent
              </button>
            </div>
          </div>

          {/* ACTIVE STUDENTS ATTENDANCE CHECKLIST TABLE */}
          {activeStudents.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', backgroundColor: 'var(--light-bg)', borderRadius: 'var(--radius-md)', border: '1px dashed var(--border-color)', color: 'var(--dark-lighter)' }}>
              No active student profiles currently enrolled in <b>{selectedCourse}</b>.
            </div>
          ) : (
            <div>
              <div className="table-container" style={{ maxHeight: '450px', overflowY: 'auto' }}>
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th style={{ width: '120px' }}>Student ID</th>
                      <th style={{ width: '80px' }}>Photo</th>
                      <th>Full Name</th>
                      <th>Current Rate</th>
                      <th style={{ textAlign: 'center', width: '150px' }}>Status Toggle</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeStudents.map(student => {
                      const stats = attendanceRates[student.id] || { total: 0, present: 0, absent: 0, percentage: 100 };
                      const isPresent = attendanceStates[student.id] === 'Present';
                      return (
                        <tr key={student.id}>
                          <td style={{ fontWeight: 700, color: 'var(--dark-light)', fontSize: '13px' }}>{student.id}</td>
                          <td>
                            <div style={{ position: 'relative', width: '34px', height: '34px', borderRadius: '50%', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                              <img
                                src={student.photo}
                                alt={student.name}
                                style={{ width: '34px', height: '34px', objectFit: 'cover' }}
                              />
                            </div>
                          </td>
                          <td style={{ fontWeight: 600 }}>{student.name}</td>
                          <td>
                            <span style={{
                              fontWeight: 700,
                              color: stats.percentage >= 75 ? 'var(--success)' : 'var(--danger)'
                            }}>
                              {stats.percentage}%
                            </span>
                            <span style={{ fontSize: '11px', color: 'var(--dark-lighter)', marginLeft: '6px' }}>
                              ({stats.present}/{stats.total} classes)
                            </span>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <button
                              type="button"
                              onClick={() => toggleAttendance(student.id)}
                              className="btn"
                              style={{
                                padding: '6px 16px',
                                fontSize: '13px',
                                width: '100px',
                                backgroundColor: isPresent ? 'var(--success-light)' : 'var(--danger-light)',
                                color: isPresent ? 'var(--success)' : 'var(--danger)',
                                border: `1px solid ${isPresent ? 'var(--success-border)' : 'var(--danger-border)'}`
                              }}
                            >
                              {isPresent ? 'Present' : 'Absent'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Submit panel */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-light)', paddingTop: '20px' }}>
                <span style={{ fontSize: '13px', color: 'var(--dark-lighter)', fontWeight: 500 }}>
                  Active students to log: <b>{activeStudents.length} candidates</b>
                </span>
                <button type="submit" className="btn btn-primary">
                  {isUpdateMode ? 'Update Attendance Logs' : 'Submit Attendance Logs'}
                </button>
              </div>
            </div>
          )}
        </form>

      </div>
    </div>
  );
}
