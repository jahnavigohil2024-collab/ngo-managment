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
import { useSearchParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Header from '@/components/Header';
import Alert, { AlertType } from '@/components/Alert';
import ConfirmModal from '@/components/ConfirmModal';
import { dbService, getPlaceholderSvg } from '@/services/db';
import { Student, StudentStatus, COURSES } from '@/types';

export default function StudentManagement() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Core Data State
  const [students, setStudents] = useState<Student[]>([]);
  const [alert, setAlert] = useState<{ type: AlertType; message: string } | null>(null);

  // Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [formData, setFormData] = useState<Partial<Student>>({
    id: '',
    name: '',
    parentDetails: '',
    gender: 'Male',
    dob: '',
    address: '',
    contact: '',
    qualification: '',
    emergencyContact: '',
    joiningDate: '',
    remarks: '',
    photo: '',
    course: COURSES[0],
    status: 'Active',
  });

  // Filter / Search / Sort State
  const [searchQuery, setSearchQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'name' | 'id' | 'joiningDate'>('name');

  // Deletion Modal State
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Detail View State
  const [viewingStudent, setViewingStudent] = useState<Student | null>(null);
  const [viewingStudentStats, setViewingStudentStats] = useState<{
    attendance: { total: number; present: number; absent: number; percentage: number };
    exams: { total: number; average: number; highest: number; lowest: number; percentage: number };
  } | null>(null);

  // Certificate printing view state
  const [activeCertificateStudent, setActiveCertificateStudent] = useState<Student | null>(null);

  // Load students on mount
  useEffect(() => {
    loadStudents();

    // Check query params for opening add form immediately
    const action = searchParams.get('action');
    if (action === 'new') {
      openAddForm();
    }
  }, [searchParams]);

  const loadStudents = async () => {
    const list = await dbService.getStudents();
    setStudents(list);
  };

  const openAddForm = async () => {
    const nextId = await dbService.generateStudentId();
    setFormData({
      id: nextId,
      name: '',
      parentDetails: '',
      gender: 'Male',
      dob: '',
      address: '',
      contact: '',
      qualification: '',
      emergencyContact: '',
      joiningDate: new Date().toISOString().split('T')[0],
      remarks: '',
      photo: getPlaceholderSvg('male'), // default
      course: COURSES[0],
      status: 'Active',
    });
    setEditingStudent(null);
    setIsFormOpen(true);
  };

  const openEditForm = (student: Student) => {
    setEditingStudent(student);
    setFormData(student);
    setIsFormOpen(true);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size limit (1MB max for base64 localStorage size reasons)
    if (file.size > 1024 * 1024) {
      setAlert({ type: 'warning', message: 'Photo size should be less than 1MB.' });
      return;
    }

    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      const base64 = uploadEvent.target?.result as string;
      setFormData(prev => ({ ...prev, photo: base64 }));
    };
    reader.readAsDataURL(file);
  };

  const saveStudent = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name?.trim()) {
      setAlert({ type: 'warning', message: 'Student name is required.' });
      return;
    }

    await dbService.saveStudent(formData as Student);
    setAlert({
      type: 'success',
      message: editingStudent
        ? `Student details for "${formData.name}" updated successfully.`
        : `Student "${formData.name}" registered successfully with ID: ${formData.id}.`
    });

    setIsFormOpen(false);
    loadStudents();
    router.replace('/admin/students'); // Clear query params
  };

  const handleDeleteTrigger = (id: string) => {
    setDeleteConfirmId(id);
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirmId) return;

    await dbService.deleteStudent(deleteConfirmId);
    setAlert({ type: 'success', message: 'Student and associated academic records deleted successfully.' });
    setDeleteConfirmId(null);
    loadStudents();

    if (viewingStudent?.id === deleteConfirmId) {
      setViewingStudent(null);
    }
  };

  const openProfileDetails = async (student: Student) => {
    const attStats = await dbService.getStudentAttendanceStats(student.id);
    const examStats = await dbService.getStudentExamStats(student.id);
    setViewingStudentStats({ attendance: attStats, exams: examStats });
    setViewingStudent(student);
  };

  // CSV Export handler
  const exportToCSV = () => {
    const headers = ["NGO ID", "Name", "Parent Details", "Gender", "DOB", "Address", "Contact", "Qualification", "Emergency Contact", "Joining Date", "Remarks", "Course", "Status"];
    const rows = students.map(s => [
      s.id,
      `"${s.name.replace(/"/g, '""')}"`,
      `"${s.parentDetails.replace(/"/g, '""')}"`,
      s.gender,
      s.dob,
      `"${s.address.replace(/"/g, '""')}"`,
      s.contact,
      `"${s.qualification.replace(/"/g, '""')}"`,
      s.emergencyContact,
      s.joiningDate,
      `"${s.remarks.replace(/"/g, '""')}"`,
      s.course,
      s.status
    ]);

    const csvContent = [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `NGO_Students_Roster_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setAlert({ type: 'success', message: 'Student roster exported to spreadsheet CSV file.' });
  };

  // Filter & Search logic
  const filteredStudents = students.filter(s => {
    const matchSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.contact.includes(searchQuery);

    const matchCourse = courseFilter === 'All' || s.course === courseFilter;
    const matchStatus = statusFilter === 'All' || s.status === statusFilter;

    return matchSearch && matchCourse && matchStatus;
  });

  // Sorting
  const sortedStudents = [...filteredStudents].sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    if (sortBy === 'id') return a.id.localeCompare(b.id);
    return new Date(a.joiningDate).getTime() - new Date(b.joiningDate).getTime();
  });

  // Group by Course helper
  const groupStudentsByCourse = (list: Student[]) => {
    const groups: { [key: string]: Student[] } = {};
    COURSES.forEach(c => {
      groups[c] = list.filter(s => s.course === c);
    });
    return groups;
  };

  const studentGroups = groupStudentsByCourse(sortedStudents);

  return (
    <div style={{ paddingBottom: '40px' }}>
      
      {/* CERTIFICATE PRINT LAYOUT (Hidden on screen, shown on print) */}
      {activeCertificateStudent && (
        <div
          className="print-only"
          style={{
            display: 'none',
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: '#ffffff',
            padding: '20px',
            fontFamily: 'var(--font-heading)',
          }}
        >
          <div
            style={{
              border: '10px double var(--primary)',
              padding: '40px',
              textAlign: 'center',
              backgroundColor: '#fffdf6',
              height: '90vh',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative'
            }}
          >
            {/* Corner Decorative Borders */}
            <div style={{ position: 'absolute', top: '10px', left: '10px', width: '40px', height: '40px', borderTop: '4px solid var(--primary)', borderLeft: '4px solid var(--primary)' }} />
            <div style={{ position: 'absolute', top: '10px', right: '10px', width: '40px', height: '40px', borderTop: '4px solid var(--primary)', borderRight: '4px solid var(--primary)' }} />
            <div style={{ position: 'absolute', bottom: '10px', left: '10px', width: '40px', height: '40px', borderBottom: '4px solid var(--primary)', borderLeft: '4px solid var(--primary)' }} />
            <div style={{ position: 'absolute', bottom: '10px', right: '10px', width: '40px', height: '40px', borderBottom: '4px solid var(--primary)', borderRight: '4px solid var(--primary)' }} />

            <div>
              <div style={{ position: 'relative', width: '70px', height: '70px', margin: '0 auto 12px auto' }}>
                <img
                  src="/logo.jpg"
                  alt="NGO Logo"
                  style={{ borderRadius: '50%', width: '70px', height: '70px', objectFit: 'cover' }}
                />
              </div>
              <h2 style={{ fontSize: '26px', fontWeight: 800, color: 'var(--primary)', letterSpacing: '0.05em' }}>
                SHRI RAMKRISHNA SHARDA SEVASHRAM
              </h2>
              <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--dark-light)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                Anjar - Kutch, Gujarat | Reg. No. E-2990/Kutch
              </p>
            </div>

            <div style={{ margin: '30px 0' }}>
              <h3 style={{ fontSize: '38px', fontFamily: 'Georgia, serif', fontStyle: 'italic', color: '#1e3a8a', fontWeight: 'bold' }}>
                Certificate of Completion
              </h3>
              <p style={{ fontSize: '15px', color: 'var(--dark-lighter)', margin: '15px 0' }}>This is officially awarded to</p>
              <h4 style={{ fontSize: '28px', fontWeight: 700, color: 'var(--dark)', borderBottom: '2px solid #ddd', display: 'inline-block', paddingBottom: '4px', minWidth: '320px' }}>
                {activeCertificateStudent.name}
              </h4>
              <p style={{ fontSize: '15px', color: 'var(--dark-light)', margin: '15px auto', maxWidth: '600px', lineHeight: '1.6' }}>
                for successfully completing the vocational certification course in <br />
                <strong style={{ fontSize: '18px', color: 'var(--primary)' }}>{activeCertificateStudent.course}</strong><br />
                conducted by this organization. Having satisfied all examination and attendance performance standards, 
                they are hereby awarded this graduation honor.
              </p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 40px', marginTop: '40px' }}>
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--dark-lighter)', borderTop: '1px solid #aaa', paddingTop: '6px', minWidth: '150px' }}>
                  Course Instructor
                </p>
              </div>
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: '13px', color: 'var(--dark-light)' }}>
                  Certificate No: <b>SRS-{activeCertificateStudent.id.split('-').pop()}-{new Date().getFullYear()}</b><br />
                  Date of Issue: <b>{new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}</b>
                </p>
              </div>
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--dark-lighter)', borderTop: '1px solid #aaa', paddingTop: '6px', minWidth: '150px' }}>
                  Managing Trustee
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REGULAR APP SCREEN LAYOUT */}
      <div className="no-print">
        <Header
          title="Student Records & Profiles"
          subtitle="Register new candidates, review attendance ratios, score transcripts, and print course certificates"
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
          title="Delete Student Record?"
          message="Are you sure you want to delete this student profile? This will permanently erase their registration records, exam grades, and attendance rosters."
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteConfirmId(null)}
        />

        <div style={{ padding: '32px' }}>
          
          {/* SEARCH, FILTER & ACTION BAR */}
          <div
            style={{
              display: 'flex',
              gap: '16px',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              backgroundColor: '#ffffff',
              padding: '20px 24px',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border-color)',
              marginBottom: '32px',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            {/* Search */}
            <div style={{ position: 'relative', minWidth: '240px' }}>
              <input
                type="text"
                placeholder="Search by ID, name or contact..."
                className="form-control"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ paddingLeft: '36px', height: '38px', margin: 0 }}
              />
              <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--dark-lighter)' }}><SearchIcon size={16} /></span>
            </div>

            {/* Filters */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <select
                className="form-control"
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                style={{ width: '180px', height: '38px', padding: '0 12px' }}
              >
                <option value="All">All Courses</option>
                {COURSES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>

              <select
                className="form-control"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{ width: '140px', height: '38px', padding: '0 12px' }}
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Completed">Completed</option>
                <option value="Inactive">Inactive</option>
              </select>

              <select
                className="form-control"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                style={{ width: '140px', height: '38px', padding: '0 12px' }}
              >
                <option value="name">Sort by Name</option>
                <option value="id">Sort by ID</option>
                <option value="joiningDate">Sort by Join Date</option>
              </select>
            </div>

            {/* Quick Actions */}
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={exportToCSV} className="btn btn-outline" style={{ height: '38px', padding: '0 16px' }}>
                <MailIcon size={14} /> Export CSV
              </button>
              <button onClick={openAddForm} className="btn btn-primary" style={{ height: '38px', padding: '0 16px' }}>
                <PlusIcon size={14} /> Register Student
              </button>
            </div>
          </div>

          {/* ADD / EDIT MODAL FORM */}
          {isFormOpen && (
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
              onClick={() => { setIsFormOpen(false); router.replace('/admin/students'); }}
            >
              <div
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '32px',
                  maxWidth: '700px',
                  width: '90%',
                  maxHeight: '90vh',
                  overflowY: 'auto',
                  boxShadow: 'var(--shadow-lg)',
                  animation: 'fadeIn 0.25s ease-out forwards',
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex-between" style={{ marginBottom: '24px', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px' }}>
                  <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '20px', fontWeight: 800 }}>
                    {editingStudent ? (
                      <>
                        <PencilIcon size={16} style={{ marginRight: '4px' }} /> Edit Student: {formData.id}
                      </>
                    ) : (
                      <>
                        <PlusIcon size={16} style={{ marginRight: '4px' }} /> Register New Student
                      </>
                    )}
                  </h3>
                  <button onClick={() => { setIsFormOpen(false); router.replace('/admin/students'); }} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: 'var(--dark-lighter)' }}><CrossIcon size={16} /></button>
                </div>

                <form onSubmit={saveStudent}>
                  
                  {/* Photo Upload Section */}
                  <div style={{ display: 'flex', gap: '20px', alignItems: 'center', marginBottom: '24px', backgroundColor: 'var(--light-bg)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
                    <div style={{ position: 'relative', width: '80px', height: '80px', borderRadius: '8px', overflow: 'hidden', border: '2px solid #fff', boxShadow: 'var(--shadow-sm)', flexShrink: 0 }}>
                      <Image
                        src={formData.photo || getPlaceholderSvg('male')}
                        alt="Preview"
                        fill
                        style={{ objectFit: 'cover' }}
                        unoptimized
                      />
                    </div>
                    <div>
                      <h5 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--dark)', marginBottom: '4px' }}>Upload Candidate Photograph</h5>
                      <p style={{ fontSize: '11px', color: 'var(--dark-lighter)', marginBottom: '8px' }}>JPEG or PNG formats, maximum size 1MB.</p>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        style={{ fontSize: '12px' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
                    <div className="form-group">
                      <label className="form-label">Full Name</label>
                      <input
                        type="text"
                        required
                        className="form-control"
                        placeholder="Firstname Lastname"
                        value={formData.name || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Parent / Guardian Name</label>
                      <input
                        type="text"
                        required
                        className="form-control"
                        placeholder="Father's or Mother's Full Name"
                        value={formData.parentDetails || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, parentDetails: e.target.value }))}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Gender</label>
                      <select
                        className="form-control"
                        value={formData.gender || 'Male'}
                        onChange={(e) => {
                          const gender = e.target.value as 'Male' | 'Female' | 'Other';
                          const defaultPhoto = getPlaceholderSvg(gender === 'Female' ? 'female' : 'male');
                          setFormData(prev => ({ ...prev, gender, photo: defaultPhoto }));
                        }}
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Date of Birth</label>
                      <input
                        type="date"
                        required
                        className="form-control"
                        value={formData.dob || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, dob: e.target.value }))}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Contact Number</label>
                      <input
                        type="tel"
                        required
                        className="form-control"
                        placeholder="10 digit number"
                        value={formData.contact || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, contact: e.target.value }))}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Emergency Contact Number</label>
                      <input
                        type="tel"
                        required
                        className="form-control"
                        placeholder="Backup contact number"
                        value={formData.emergencyContact || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, emergencyContact: e.target.value }))}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Prior Qualification</label>
                      <input
                        type="text"
                        required
                        className="form-control"
                        placeholder="e.g. 10th Pass, B.A. Student"
                        value={formData.qualification || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, qualification: e.target.value }))}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Joining Date</label>
                      <input
                        type="date"
                        required
                        className="form-control"
                        value={formData.joiningDate || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, joiningDate: e.target.value }))}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Select Vocational Course</label>
                      <select
                        className="form-control"
                        value={formData.course || COURSES[0]}
                        onChange={(e) => setFormData(prev => ({ ...prev, course: e.target.value }))}
                      >
                        {COURSES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Current Academic Status</label>
                      <select
                        className="form-control"
                        value={formData.status || 'Active'}
                        onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value as StudentStatus }))}
                      >
                        <option value="Active">Active</option>
                        <option value="Completed">Completed</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Residential Address</label>
                    <textarea
                      required
                      className="form-control"
                      placeholder="Full residential street, area and city details"
                      rows={2}
                      value={formData.address || ''}
                      onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                      style={{ resize: 'none' }}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: '24px' }}>
                    <label className="form-label">Administrative Remarks (Optional)</label>
                    <textarea
                      className="form-control"
                      placeholder="Special background notes, fee subsidies, or class comments..."
                      rows={2}
                      value={formData.remarks || ''}
                      onChange={(e) => setFormData(prev => ({ ...prev, remarks: e.target.value }))}
                      style={{ resize: 'none' }}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-light)', paddingTop: '16px' }}>
                    <button type="button" className="btn btn-outline" onClick={() => { setIsFormOpen(false); router.replace('/admin/students'); }}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary">
                      {editingStudent ? 'Save Changes' : 'Confirm Registration'}
                    </button>
                  </div>

                </form>
              </div>
            </div>
          )}

          {/* DETAILED VIEW STUDENT PROFILE MODAL */}
          {viewingStudent && viewingStudentStats && (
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
              onClick={() => setViewingStudent(null)}
            >
              <div
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '32px',
                  maxWidth: '780px',
                  width: '90%',
                  maxHeight: '90vh',
                  overflowY: 'auto',
                  boxShadow: 'var(--shadow-lg)',
                  animation: 'fadeIn 0.25s ease-out forwards',
                }}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Header */}
                <div className="flex-between" style={{ marginBottom: '24px', borderBottom: '1px solid var(--border-light)', paddingBottom: '16px' }}>
                  <div>
                    <h3 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--dark)' }}>
                      👤 Student Academic Profile
                    </h3>
                    <p style={{ fontSize: '13px', color: 'var(--dark-lighter)' }}>NGO Student ID: <b>{viewingStudent.id}</b></p>
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    {viewingStudent.status === 'Completed' && (
                      <button
                        onClick={() => {
                          setActiveCertificateStudent(viewingStudent);
                          setTimeout(() => {
                            window.print();
                          }, 300);
                        }}
                        className="btn btn-secondary"
                        style={{ height: '34px', fontSize: '13px', padding: '0 12px' }}
                      >
                        <ScrollIcon size={14} /> Issue Certificate
                      </button>
                    )}
                    <button
                      onClick={() => {
                        // Create standard print wrapper for student profile
                        window.alert("Profile document printing layout opened. Triggering system print...");
                        window.print();
                      }}
                      className="btn btn-outline"
                      style={{ height: '34px', fontSize: '13px', padding: '0 12px' }}
                    >
                      <PrinterIcon size={14} /> Print Profile
                    </button>
                    <button onClick={() => setViewingStudent(null)} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: 'var(--dark-lighter)' }}><CrossIcon size={16} /></button>
                  </div>
                </div>

                {/* Profile Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px' }}>
                  
                  {/* Photo & Core Card */}
                  <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', backgroundColor: 'var(--light-bg)' }}>
                    <div style={{ position: 'relative', width: '130px', height: '130px', borderRadius: '50%', overflow: 'hidden', border: '4px solid #fff', boxShadow: 'var(--shadow-md)', marginBottom: '16px' }}>
                      <Image
                        src={viewingStudent.photo}
                        alt={viewingStudent.name}
                        fill
                        style={{ objectFit: 'cover' }}
                        unoptimized
                      />
                    </div>
                    <h4 style={{ fontSize: '18px', fontWeight: 800 }}>{viewingStudent.name}</h4>
                    <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--primary)', marginTop: '2px' }}>{viewingStudent.course}</p>
                    
                    <div style={{ marginTop: '12px' }}>
                      <span className={`badge ${
                        viewingStudent.status === 'Active' ? 'badge-success' : viewingStudent.status === 'Completed' ? 'badge-info' : 'badge-danger'
                      }`}>
                        {viewingStudent.status}
                      </span>
                    </div>
                  </div>

                  {/* Personal Particulars */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <h4 style={{ fontSize: '15px', fontWeight: 700, borderBottom: '1px solid var(--border-light)', paddingBottom: '6px' }}><ScrollIcon size={18} style={{marginRight: '8px'}} /> Personal Information</h4>
                    
                    {[
                      { l: "Parent Name", v: viewingStudent.parentDetails },
                      { l: "Gender", v: viewingStudent.gender },
                      { l: "Date of Birth", v: viewingStudent.dob },
                      { l: "Prior Edu", v: viewingStudent.qualification },
                      { l: "Phone No", v: viewingStudent.contact },
                      { l: "Emergency No", v: viewingStudent.emergencyContact },
                      { l: "Joined Date", v: viewingStudent.joiningDate },
                      { l: "Address", v: viewingStudent.address },
                    ].map((item, i) => (
                      <div key={i} style={{ display: 'flex', fontSize: '13px', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: 600, color: 'var(--dark-light)' }}>{item.l}:</span>
                        <span style={{ color: 'var(--dark)', textAlign: 'right', maxWidth: '170px' }}>{item.v}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Academic Statistics Summary */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', marginTop: '30px', borderTop: '1px solid var(--border-light)', paddingTop: '24px' }}>
                  
                  {/* Attendance Stats Card */}
                  <div className="card" style={{ padding: '16px 20px' }}>
                    <h5 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '12px', color: 'var(--dark)' }}><CalendarIcon size={16} style={{marginRight: '8px'}} /> Attendance Records</h5>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontSize: '24px', fontWeight: 800, color: viewingStudentStats.attendance.percentage >= 75 ? 'var(--success)' : 'var(--danger)' }}>
                          {viewingStudentStats.attendance.percentage}%
                        </div>
                        <p style={{ fontSize: '11px', color: 'var(--dark-lighter)' }}>Roster attendance ratio</p>
                      </div>
                      <div style={{ textAlign: 'right', fontSize: '12px', color: 'var(--dark-light)' }}>
                        <div>Classes Recorded: <b>{viewingStudentStats.attendance.total}</b></div>
                        <div>Present count: <b>{viewingStudentStats.attendance.present}</b></div>
                        <div>Absent count: <b>{viewingStudentStats.attendance.absent}</b></div>
                      </div>
                    </div>
                  </div>

                  {/* Exam Stats Card */}
                  <div className="card" style={{ padding: '16px 20px' }}>
                    <h5 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '12px', color: 'var(--dark)' }}><PencilIcon size={16} style={{marginRight: '8px'}} /> Exam Performances</h5>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--primary)' }}>
                          {viewingStudentStats.exams.average || 0}
                        </div>
                        <p style={{ fontSize: '11px', color: 'var(--dark-lighter)' }}>Average Score / 100</p>
                      </div>
                      <div style={{ textAlign: 'right', fontSize: '12px', color: 'var(--dark-light)' }}>
                        <div>Total Exams: <b>{viewingStudentStats.exams.total}</b></div>
                        <div>Highest Mark: <b>{viewingStudentStats.exams.highest}</b></div>
                        <div>Lowest Mark: <b>{viewingStudentStats.exams.lowest}</b></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Remarks Block */}
                {viewingStudent.remarks && (
                  <div style={{ marginTop: '24px', backgroundColor: 'var(--warning-light)', border: '1px solid var(--warning-border)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
                    <h5 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--warning)', marginBottom: '4px' }}><PencilIcon size={16} style={{marginRight: '8px'}} /> Administrative Comments</h5>
                    <p style={{ fontSize: '13px', color: 'var(--dark-light)', lineHeight: '1.5' }}>{viewingStudent.remarks}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* GROUPED STUDENTS TABLE ROSTER */}
          {filteredStudents.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '60px', color: 'var(--dark-lighter)', fontSize: '15px' }}>
              No student profiles found matching filters or search queries.
            </div>
          ) : (
            Object.keys(studentGroups).map((courseName) => {
              const courseStudents = studentGroups[courseName];
              if (courseStudents.length === 0) return null;

              return (
                <div key={courseName} style={{ marginBottom: '40px' }}>
                  
                  {/* Course Title Header Roster Group */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '14px',
                      borderBottom: '2px solid var(--primary)',
                      paddingBottom: '8px'
                    }}
                  >
                    <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '18px', fontWeight: 800, color: 'var(--primary)' }}>
                      <GraduationIcon size={18} style={{marginRight: '6px'}} /> {courseName} ({courseStudents.length} Students)
                    </h4>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--dark-lighter)', backgroundColor: 'var(--border-light)', padding: '4px 10px', borderRadius: 'var(--radius-full)' }}>
                      Vocational Roster Group
                    </span>
                  </div>

                  {/* Custom Table */}
                  <div className="table-container">
                    <table className="custom-table">
                      <thead>
                        <tr>
                          <th>NGO ID</th>
                          <th>Photo</th>
                          <th>Full Name</th>
                          <th>Parent Guardian</th>
                          <th>Contact</th>
                          <th>Joined Date</th>
                          <th>Status</th>
                          <th style={{ textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {courseStudents.map((stud) => (
                          <tr key={stud.id}>
                            <td style={{ fontWeight: 700, color: 'var(--dark-light)', fontSize: '13px' }}>{stud.id}</td>
                            <td>
                              <div style={{ position: 'relative', width: '38px', height: '38px', borderRadius: '50%', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                                <Image
                                  src={stud.photo}
                                  alt={stud.name}
                                  fill
                                  style={{ objectFit: 'cover' }}
                                  unoptimized
                                />
                              </div>
                            </td>
                            <td style={{ fontWeight: 600 }}>{stud.name}</td>
                            <td>{stud.parentDetails}</td>
                            <td>{stud.contact}</td>
                            <td>{stud.joiningDate}</td>
                            <td>
                              <span className={`badge ${
                                stud.status === 'Active' ? 'badge-success' : stud.status === 'Completed' ? 'badge-info' : 'badge-danger'
                              }`}>
                                {stud.status}
                              </span>
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <div style={{ display: 'inline-flex', gap: '6px' }}>
                                <button
                                  onClick={() => openProfileDetails(stud)}
                                  className="btn btn-outline"
                                  style={{ padding: '6px 12px', fontSize: '12px' }}
                                  title="View Academic Profile"
                                >
                                  <EyeIcon size={14} /> View Profile
                                </button>
                                <button
                                  onClick={() => openEditForm(stud)}
                                  className="btn btn-secondary"
                                  style={{ padding: '6px 12px', fontSize: '12px' }}
                                  title="Edit Student Info"
                                >
                                  <PencilIcon size={14} /> Edit
                                </button>
                                <button
                                  onClick={() => handleDeleteTrigger(stud.id)}
                                  className="btn btn-danger"
                                  style={{ padding: '6px 12px', fontSize: '12px' }}
                                  title="Delete Student"
                                >
                                  <TrashIcon size={14} /> Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                </div>
              );
            })
          )}

        </div>
      </div>

    </div>
  );
}
