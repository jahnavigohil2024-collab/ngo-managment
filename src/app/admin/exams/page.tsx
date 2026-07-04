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
import ConfirmModal from '@/components/ConfirmModal';
import { dbService } from '@/services/db';
import { Student, ExamRecord, COURSES } from '@/types';

export default function ExaminationManagement() {
  // Core Data States
  const [exams, setExams] = useState<ExamRecord[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [alert, setAlert] = useState<{ type: AlertType; message: string } | null>(null);

  // Search & Filter States
  const [studentSearchQuery, setStudentSearchQuery] = useState('');
  const [examSearchQuery, setExamSearchQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState('All');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  // Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<ExamRecord>>({
    id: '',
    studentId: '',
    studentName: '',
    examTitle: '',
    course: '',
    subject: '',
    marksObtained: 0,
    totalMarks: 100,
    examDate: new Date().toISOString().split('T')[0]
  });

  // Delete State
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Performance Analysis States
  const [selectedStudentStats, setSelectedStudentStats] = useState<any | null>(null);
  const [selectedStudentExams, setSelectedStudentExams] = useState<ExamRecord[]>([]);

  useEffect(() => {
    async function loadData() {
      const listExams = await dbService.getExams();
      setExams(listExams);
      const listStudents = await dbService.getStudents();
      setStudents(listStudents);
    }
    loadData();
  }, []);

  const loadExams = async () => {
    const list = await dbService.getExams();
    setExams(list);
  };

  // Search Students
  const searchedStudents = students.filter(s => 
    s.status === 'Active' && 
    (s.name.toLowerCase().includes(studentSearchQuery.toLowerCase()) || 
     s.id.toLowerCase().includes(studentSearchQuery.toLowerCase()))
  );

  const handleSelectStudentForExam = (student: Student) => {
    setSelectedStudent(student);
    setFormData({
      id: `exam-${student.id}-${Date.now()}`,
      studentId: student.id,
      studentName: student.name,
      course: student.course,
      examTitle: '',
      subject: '',
      marksObtained: 0,
      totalMarks: 100,
      examDate: new Date().toISOString().split('T')[0]
    });
    setIsFormOpen(true);
    setStudentSearchQuery(''); // Close the list
  };

  const handleSaveExam = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.examTitle?.trim()) {
      setAlert({ type: 'warning', message: 'Exam title is required (e.g. Mid-Term).' });
      return;
    }
    if (!formData.subject?.trim()) {
      setAlert({ type: 'warning', message: 'Subject name is required.' });
      return;
    }
    if (Number(formData.marksObtained) > Number(formData.totalMarks)) {
      setAlert({ type: 'error', message: 'Obtained marks cannot exceed total marks.' });
      return;
    }

    await dbService.saveExam(formData as ExamRecord);
    setAlert({ type: 'success', message: `Exam score registered successfully for ${formData.studentName}.` });
    setIsFormOpen(false);
    setSelectedStudent(null);
    loadExams();
  };

  const handleDeleteTrigger = (id: string) => {
    setDeleteConfirmId(id);
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirmId) return;

    await dbService.deleteExam(deleteConfirmId);
    setAlert({ type: 'success', message: 'Exam score record removed from system database.' });
    setDeleteConfirmId(null);
    loadExams();
  };

  // View transcripts and analysis for a student
  const handleViewTranscript = async (student: Student) => {
    const stats = await dbService.getStudentExamStats(student.id);
    const personalExams = exams.filter(e => e.studentId === student.id);
    
    setSelectedStudentStats(stats);
    setSelectedStudentExams(personalExams);
    setSelectedStudent(student);
  };

  // Filters for Main Exam Table
  const filteredExams = exams.filter(e => {
    const matchesSearch = 
      e.studentName.toLowerCase().includes(examSearchQuery.toLowerCase()) ||
      e.studentId.toLowerCase().includes(examSearchQuery.toLowerCase()) ||
      e.subject.toLowerCase().includes(examSearchQuery.toLowerCase());
    
    const matchesCourse = courseFilter === 'All' || e.course === courseFilter;
    
    return matchesSearch && matchesCourse;
  });

  return (
    <div style={{ paddingBottom: '40px' }}>
      <Header
        title="Examination & Grades Ledger"
        subtitle="Record test marks, view statistical transcripts and review candidate performances"
      />

      {alert && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      <ConfirmModal
        isOpen={deleteConfirmId !== null}
        title="Delete Exam Score?"
        message="Are you sure you want to remove this examination score record? This action cannot be undone."
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteConfirmId(null)}
      />

      <div style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '32px' }}>
        
        {/* ADD EXAM MARK PANEL */}
        <section className="card" style={{ backgroundColor: '#ffffff' }}>
          <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--dark)', marginBottom: '16px' }}>
            <PencilIcon size={18} style={{marginRight: '8px'}} /> Record Student Examination Marks
          </h4>

          <div style={{ position: 'relative' }}>
            <label className="form-label">Search Active Candidate (by ID or Name)</label>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                placeholder="Search e.g. Rajesh, SRS-2026-0001"
                className="form-control"
                value={studentSearchQuery}
                onChange={(e) => setStudentSearchQuery(e.target.value)}
                style={{ paddingLeft: '36px', height: '42px' }}
              />
              <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}><SearchIcon size={16} /></span>
            </div>

            {/* Results dropdown list */}
            {studentSearchQuery.trim() !== '' && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  width: '100%',
                  backgroundColor: '#ffffff',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: 'var(--shadow-lg)',
                  zIndex: 200,
                  maxHeight: '260px',
                  overflowY: 'auto',
                  marginTop: '4px'
                }}
              >
                {searchedStudents.length === 0 ? (
                  <div style={{ padding: '16px', fontSize: '13px', color: 'var(--dark-lighter)' }}>
                    No active student matches found.
                  </div>
                ) : (
                  searchedStudents.map(student => (
                    <div
                      key={student.id}
                      onClick={() => handleSelectStudentForExam(student)}
                      style={{
                        padding: '12px 16px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        borderBottom: '1px solid var(--border-light)'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--light-bg)'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '30px', height: '30px', borderRadius: '50%', overflow: 'hidden', position: 'relative' }}>
                          <img src={student.photo} alt={student.name} style={{ width: '30px', height: '30px', objectFit: 'cover' }} />
                        </div>
                        <div>
                          <div style={{ fontSize: '14px', fontWeight: 600 }}>{student.name}</div>
                          <div style={{ fontSize: '11px', color: 'var(--dark-lighter)' }}>{student.course}</div>
                        </div>
                      </div>
                      <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--primary)' }}>{student.id}</span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Form Modal (Triggered after selecting a student) */}
          {isFormOpen && selectedStudent && (
            <div
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                backgroundColor: 'rgba(30, 41, 59, 0.4)',
                backdropFilter: 'blur(4px)',
                zIndex: 1000,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              onClick={() => { setIsFormOpen(false); setSelectedStudent(null); }}
            >
              <div
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '32px',
                  maxWidth: '500px',
                  width: '90%',
                  boxShadow: 'var(--shadow-lg)',
                  animation: 'fadeIn 0.25s ease-out forwards',
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex-between" style={{ marginBottom: '24px', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px' }}>
                  <h3 style={{ fontSize: '18px', fontWeight: 800 }}>
                    📝 Score Exam: {selectedStudent.name}
                  </h3>
                  <button onClick={() => { setIsFormOpen(false); setSelectedStudent(null); }} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: 'var(--dark-lighter)' }}><CrossIcon size={16} /></button>
                </div>

                <form onSubmit={handleSaveExam}>
                  <div className="form-group">
                    <label className="form-label">Course / Program</label>
                    <input type="text" className="form-control" readOnly value={formData.course} style={{ backgroundColor: 'var(--light-bg)', color: 'var(--dark-light)' }} />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Exam Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Mid-Term Test, Final Practical"
                      className="form-control"
                      value={formData.examTitle}
                      onChange={(e) => setFormData(prev => ({ ...prev, examTitle: e.target.value }))}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Subject / Topic</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. MS Word Practical, Stitching Draft"
                      className="form-control"
                      value={formData.subject}
                      onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div className="form-group">
                      <label className="form-label">Marks Obtained</label>
                      <input
                        type="number"
                        required
                        min="0"
                        className="form-control"
                        value={formData.marksObtained}
                        onChange={(e) => setFormData(prev => ({ ...prev, marksObtained: parseInt(e.target.value, 10) || 0 }))}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Total Marks</label>
                      <input
                        type="number"
                        required
                        min="1"
                        className="form-control"
                        value={formData.totalMarks}
                        onChange={(e) => setFormData(prev => ({ ...prev, totalMarks: parseInt(e.target.value, 10) || 100 }))}
                      />
                    </div>
                  </div>

                  <div className="form-group" style={{ marginBottom: '24px' }}>
                    <label className="form-label">Examination Date</label>
                    <input
                      type="date"
                      required
                      className="form-control"
                      value={formData.examDate}
                      onChange={(e) => setFormData(prev => ({ ...prev, examDate: e.target.value }))}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                    <button type="button" className="btn btn-outline" onClick={() => { setIsFormOpen(false); setSelectedStudent(null); }}>Cancel</button>
                    <button type="submit" className="btn btn-primary">Save Score</button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </section>

        {/* INDIVIDUAL PERFORMANCE VIEW SHEET MODAL */}
        {selectedStudentStats && selectedStudent && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100vw',
              height: '100vh',
              backgroundColor: 'rgba(30, 41, 59, 0.4)',
              backdropFilter: 'blur(4px)',
              zIndex: 1000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onClick={() => { setSelectedStudentStats(null); setSelectedStudent(null); }}
          >
            <div
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-lg)',
                padding: '32px',
                maxWidth: '680px',
                width: '90%',
                maxHeight: '85vh',
                overflowY: 'auto',
                boxShadow: 'var(--shadow-lg)',
                animation: 'fadeIn 0.25s ease-out forwards',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex-between" style={{ marginBottom: '24px', borderBottom: '1px solid var(--border-light)', paddingBottom: '16px' }}>
                <div>
                  <h3 style={{ fontSize: '20px', fontWeight: 800 }}><UsersIcon size={20} style={{marginRight: '8px'}} /> Student Academic Transcript</h3>
                  <p style={{ fontSize: '12px', color: 'var(--dark-lighter)' }}>Roster ID: <b>{selectedStudent.id}</b> | Course: <b>{selectedStudent.course}</b></p>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button onClick={() => { window.alert("Printing student academic transcript..."); window.print(); }} className="btn btn-outline" style={{ height: '34px', fontSize: '13px', padding: '0 12px' }}>
                    <PrinterIcon size={14} /> Print Transcript
                  </button>
                  <button onClick={() => { setSelectedStudentStats(null); setSelectedStudent(null); }} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: 'var(--dark-lighter)' }}><CrossIcon size={16} /></button>
                </div>
              </div>

              {/* Statistics Row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '16px', marginBottom: '24px' }}>
                {[
                  { title: 'Total Exams', value: selectedStudentStats.total, color: 'var(--dark)' },
                  { title: 'Average Mark', value: `${selectedStudentStats.average || 0} / 100`, color: 'var(--primary)' },
                  { title: 'Highest Score', value: selectedStudentStats.highest || 0, color: 'var(--success)' },
                  { title: 'Lowest Score', value: selectedStudentStats.lowest || 0, color: 'var(--danger)' }
                ].map((stat, i) => (
                  <div key={i} className="card" style={{ padding: '16px', textAlign: 'center', border: '1px solid var(--border-light)' }}>
                    <div style={{ fontSize: '11px', textTransform: 'uppercase', fontWeight: 700, color: 'var(--dark-lighter)', letterSpacing: '0.05em' }}>{stat.title}</div>
                    <div style={{ fontSize: '20px', fontWeight: 800, color: stat.color, marginTop: '4px' }}>{stat.value}</div>
                  </div>
                ))}
              </div>

              {/* List of Exams */}
              <h4 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '12px', color: 'var(--dark)' }}><PencilIcon size={14} /> Exam Log</h4>
              {selectedStudentExams.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '24px', backgroundColor: 'var(--light-bg)', borderRadius: 'var(--radius-md)', color: 'var(--dark-lighter)', fontSize: '13px' }}>
                  No examination records cataloged for this student yet.
                </div>
              ) : (
                <div className="table-container">
                  <table className="custom-table" style={{ fontSize: '13px' }}>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Exam Title</th>
                        <th>Subject</th>
                        <th style={{ textAlign: 'right' }}>Score</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedStudentExams.map(record => (
                        <tr key={record.id}>
                          <td>{record.examDate}</td>
                          <td style={{ fontWeight: 600 }}>{record.examTitle}</td>
                          <td>{record.subject}</td>
                          <td style={{ textAlign: 'right', fontWeight: 700, color: (record.marksObtained / record.totalMarks) * 100 >= 50 ? 'var(--success)' : 'var(--danger)' }}>
                            {record.marksObtained} / {record.totalMarks}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* GENERAL GRADES LOG LEDGER */}
        <section className="card" style={{ padding: '24px', backgroundColor: '#ffffff' }}>
          <div className="flex-between" style={{ flexWrap: 'wrap', gap: '16px', marginBottom: '20px', borderBottom: '1px solid var(--border-light)', paddingBottom: '16px' }}>
            <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--dark)' }}>
              <ScrollIcon size={18} style={{marginRight: '8px'}} /> Complete Examination Ledger
            </h4>
            
            {/* Table filters */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <input
                type="text"
                placeholder="Search score records..."
                className="form-control"
                value={examSearchQuery}
                onChange={(e) => setExamSearchQuery(e.target.value)}
                style={{ width: '220px', height: '36px', fontSize: '13px', margin: 0 }}
              />

              <select
                className="form-control"
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                style={{ width: '180px', height: '36px', fontSize: '13px', padding: '0 12px', margin: 0 }}
              >
                <option value="All">All Courses</option>
                {COURSES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {filteredExams.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--dark-lighter)', fontSize: '14px' }}>
              No examination logs found in ledger matching selection.
            </div>
          ) : (
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Student ID</th>
                    <th>Candidate</th>
                    <th>Course</th>
                    <th>Exam Details</th>
                    <th>Subject</th>
                    <th>Exam Date</th>
                    <th>Score</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredExams.map(record => {
                    const matchedStudent = students.find(s => s.id === record.studentId);
                    return (
                      <tr key={record.id}>
                        <td style={{ fontWeight: 700, color: 'var(--dark-light)', fontSize: '12px' }}>{record.studentId}</td>
                        <td style={{ fontWeight: 600 }}>{record.studentName}</td>
                        <td>{record.course}</td>
                        <td>{record.examTitle}</td>
                        <td>{record.subject}</td>
                        <td>{record.examDate}</td>
                        <td style={{ fontWeight: 700, color: (record.marksObtained / record.totalMarks) * 100 >= 50 ? 'var(--success)' : 'var(--danger)' }}>
                          {record.marksObtained} / {record.totalMarks}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: '6px' }}>
                            {matchedStudent && (
                              <button
                                onClick={() => handleViewTranscript(matchedStudent)}
                                className="btn btn-outline"
                                style={{ padding: '5px 10px', fontSize: '12px' }}
                              >
                                <UsersIcon size={12} /> Transcript
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteTrigger(record.id)}
                              className="btn btn-danger"
                              style={{ padding: '5px 10px', fontSize: '12px' }}
                            >
                              <TrashIcon size={14} /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

      </div>
    </div>
  );
}
