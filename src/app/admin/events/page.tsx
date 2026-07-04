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
import Image from 'next/image';
import Header from '@/components/Header';
import Alert, { AlertType } from '@/components/Alert';
import ConfirmModal from '@/components/ConfirmModal';
import { dbService, getPlaceholderSvg } from '@/services/db';
import { NGOEvent, EVENT_CATEGORIES } from '@/types';

export default function EventManagement() {
  const [events, setEvents] = useState<NGOEvent[]>([]);
  const [alert, setAlert] = useState<{ type: AlertType; message: string } | null>(null);

  // Form Modal States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<NGOEvent | null>(null);
  const [formData, setFormData] = useState<Partial<NGOEvent>>({
    id: '',
    name: '',
    date: '',
    location: 'Sevashram Campus, Anjar',
    category: EVENT_CATEGORIES[0],
    description: '',
    coverImage: '',
    images: []
  });

  // Deletion modals states
  const [deleteEventId, setDeleteEventId] = useState<string | null>(null);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    const list = await dbService.getEvents();
    setEvents(list);
  };

  const openAddForm = () => {
    setFormData({
      id: `E-${Date.now()}`,
      name: '',
      date: new Date().toISOString().split('T')[0],
      location: 'Sevashram Campus, Anjar',
      category: EVENT_CATEGORIES[0],
      description: '',
      coverImage: getPlaceholderSvg('event1', 'NEW EVENT'),
      images: []
    });
    setEditingEvent(null);
    setIsFormOpen(true);
  };

  const openEditForm = (event: NGOEvent) => {
    setEditingEvent(event);
    setFormData({ ...event });
    setIsFormOpen(true);
  };

  // Cover image upload
  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1.5 * 1024 * 1024) {
      setAlert({ type: 'warning', message: 'Cover image must be less than 1.5MB.' });
      return;
    }

    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      const base64 = uploadEvent.target?.result as string;
      setFormData(prev => ({ ...prev, coverImage: base64 }));
    };
    reader.readAsDataURL(file);
  };

  // Multi-image gallery upload
  const handleGalleryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const maxLimit = 10;
    const currentLength = formData.images?.length || 0;
    if (currentLength + files.length > maxLimit) {
      setAlert({ type: 'warning', message: `You can upload a maximum of ${maxLimit} photos per event gallery.` });
      return;
    }

    const loadFile = (file: File): Promise<string> => {
      return new Promise((resolve, reject) => {
        if (file.size > 1 * 1024 * 1024) {
          reject(new Error(`File ${file.name} exceeds 1MB limit.`));
          return;
        }
        const reader = new FileReader();
        reader.onload = (event) => resolve(event.target?.result as string);
        reader.onerror = (err) => reject(err);
        reader.readAsDataURL(file);
      });
    };

    const filePromises = Array.from(files).map(file => loadFile(file));

    Promise.all(filePromises)
      .then(base64Images => {
        setFormData(prev => ({
          ...prev,
          images: [...(prev.images || []), ...base64Images]
        }));
        setAlert({ type: 'success', message: `${base64Images.length} images added to gallery preview.` });
      })
      .catch(err => {
        setAlert({ type: 'error', message: err.message || 'Error processing some uploaded files.' });
      });
  };

  // Delete single image from gallery
  const removeGalleryImage = (idxToRemove: number) => {
    setFormData(prev => ({
      ...prev,
      images: (prev.images || []).filter((_, idx) => idx !== idxToRemove)
    }));
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name?.trim()) {
      setAlert({ type: 'warning', message: 'Event name is required.' });
      return;
    }
    if (!formData.description?.trim()) {
      setAlert({ type: 'warning', message: 'Event description is required.' });
      return;
    }

    // Set first gallery image as cover if cover is blank
    const finalData = { ...formData };
    if (!finalData.coverImage && finalData.images && finalData.images.length > 0) {
      finalData.coverImage = finalData.images[0];
    }

    await dbService.saveEvent(finalData as NGOEvent);
    setAlert({
      type: 'success',
      message: editingEvent
        ? `Event "${formData.name}" updated successfully.`
        : `New event "${formData.name}" created successfully.`
    });

    setIsFormOpen(false);
    loadEvents();
  };

  const handleDeleteTrigger = (id: string) => {
    setDeleteEventId(id);
  };

  const handleConfirmDelete = async () => {
    if (!deleteEventId) return;

    await dbService.deleteEvent(deleteEventId);
    setAlert({ type: 'success', message: 'Event and all its gallery photographs deleted successfully.' });
    setDeleteEventId(null);
    loadEvents();
  };

  return (
    <div style={{ paddingBottom: '40px' }}>
      <Header
        title="Event Album Management"
        subtitle="Publish organization activities, post event summaries and upload multi-photo galleries"
      />

      {alert && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      <ConfirmModal
        isOpen={deleteEventId !== null}
        title="Delete NGO Event?"
        message="Are you sure you want to delete this event? This will permanently delete the event post and erase all associated gallery photographs from the database."
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteEventId(null)}
      />

      <div style={{ padding: '32px' }}>
        
        {/* ACTION HEADER */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--dark-light)' }}>
            Active Albums: <b>{events.length} Events published</b>
          </span>
          <button onClick={openAddForm} className="btn btn-primary">
            <PlusIcon size={16} style={{marginRight: '4px'}} /> Create New Event
          </button>
        </div>

        {/* EVENTS LIST GRID */}
        {events.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '60px', color: 'var(--dark-lighter)', fontSize: '15px' }}>
            No events have been published yet. Click "Create New Event" to post one.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
            {events.map((event) => (
              <div key={event.id} className="card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}>
                
                {/* Event Image Banner */}
                <div style={{ position: 'relative', width: '100%', height: '180px', backgroundColor: 'var(--border-light)' }}>
                  <img
                    src={event.coverImage}
                    alt={event.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      top: '12px',
                      left: '12px',
                      backgroundColor: 'rgba(30, 41, 59, 0.85)',
                      color: '#ffffff',
                      padding: '4px 10px',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '11px',
                      fontWeight: 600,
                      textTransform: 'uppercase'
                    }}
                  >
                    {event.category}
                  </span>
                </div>

                {/* Event details summary */}
                <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', gap: '10px', fontSize: '12px', color: 'var(--dark-lighter)', marginBottom: '8px', fontWeight: 600 }}>
                    <span>📅 {event.date}</span>
                    <span>📍 {event.location}</span>
                  </div>

                  <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--dark)', marginBottom: '8px', lineHeight: '1.3' }}>
                    {event.name}
                  </h4>

                  <p style={{ fontSize: '12px', color: 'var(--dark-light)', lineHeight: '1.5', flex: 1, marginBottom: '16px' }}>
                    {event.description.length > 120 ? event.description.substring(0, 120) + '...' : event.description}
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-light)', paddingTop: '14px', marginTop: 'auto' }}>
                    <span style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: 700 }}>
                      🖼️ {event.images.length} Gallery Photos
                    </span>

                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        onClick={() => openEditForm(event)}
                        className="btn btn-secondary"
                        style={{ padding: '5px 10px', fontSize: '12px' }}
                      >
                        <PencilIcon size={16} style={{marginRight: '4px'}} /> Edit Event
                      </button>
                      <button
                        onClick={() => handleDeleteTrigger(event.id)}
                        className="btn btn-danger"
                        style={{ padding: '5px 10px', fontSize: '12px' }}
                      >
                        <TrashIcon size={14} /> Delete
                      </button>
                    </div>
                  </div>

                </div>

              </div>
            ))}
          </div>
        )}

        {/* CREATE / EDIT EVENT DETAIL FORM MODAL */}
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
            onClick={() => setIsFormOpen(false)}
          >
            <div
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-lg)',
                padding: '32px',
                maxWidth: '680px',
                width: '90%',
                maxHeight: '90vh',
                overflowY: 'auto',
                boxShadow: 'var(--shadow-lg)',
                animation: 'fadeIn 0.25s ease-out forwards',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex-between" style={{ marginBottom: '24px', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px' }}>
                <h3 style={{ fontSize: '20px', fontWeight: 800 }}>
                  {editingEvent ? (
                    <>
                      <PencilIcon size={16} style={{ marginRight: '4px' }} /> Edit Event Album
                    </>
                  ) : (
                    <>
                      <PlusIcon size={16} style={{ marginRight: '4px' }} /> Create New Event Album
                    </>
                  )}
                </h3>
                <button onClick={() => setIsFormOpen(false)} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: 'var(--dark-lighter)' }}><CrossIcon size={16} /></button>
              </div>

              <form onSubmit={handleSaveEvent}>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">Event Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Swami Vivekananda Jayanti"
                      className="form-control"
                      value={formData.name || ''}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select
                      className="form-control"
                      value={formData.category || EVENT_CATEGORIES[0]}
                      onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                    >
                      {EVENT_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Location</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ashram Campus, Anjar"
                      className="form-control"
                      value={formData.location || ''}
                      onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Date</label>
                    <input
                      type="date"
                      required
                      className="form-control"
                      value={formData.date || ''}
                      onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Event Description</label>
                  <textarea
                    required
                    placeholder="Provide a detailed write-up about the event, participants and outcomes..."
                    className="form-control"
                    rows={3}
                    value={formData.description || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    style={{ resize: 'none' }}
                  />
                </div>

                {/* Cover Image Upload */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '20px', backgroundColor: 'var(--light-bg)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
                  <div style={{ position: 'relative', width: '100%', height: '120px', borderRadius: '8px', overflow: 'hidden', border: '2px solid #fff', boxShadow: 'var(--shadow-sm)' }}>
                    <img
                      src={formData.coverImage || getPlaceholderSvg('event1', 'COVER')}
                      alt="Cover Preview"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                  <div>
                    <h5 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--dark)', marginBottom: '4px' }}>Upload Event Cover Photo</h5>
                    <p style={{ fontSize: '11px', color: 'var(--dark-lighter)', marginBottom: '12px' }}>Main banner displayed in card. Max size 1.5MB.</p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCoverUpload}
                      style={{ fontSize: '12px' }}
                    />
                  </div>
                </div>

                {/* Multiple Gallery Uploads */}
                <div className="card" style={{ padding: '20px', backgroundColor: '#ffffff', marginBottom: '24px', border: '1px solid var(--border-color)' }}>
                  <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--dark)', marginBottom: '8px' }}>
                    <ImageIcon size={16} style={{marginRight: '8px'}} /> Event Photo Album Gallery
                  </h4>
                  <p style={{ fontSize: '11px', color: 'var(--dark-lighter)', marginBottom: '16px' }}>
                    Upload multiple images simultaneously. Max 1MB per image, total 10 photos.
                  </p>
                  
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleGalleryUpload}
                    style={{ fontSize: '13px', marginBottom: '16px' }}
                  />

                  {/* Album Grid Previews with Single image deletes */}
                  {formData.images && formData.images.length > 0 && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '10px', marginTop: '12px' }}>
                      {formData.images.map((img, idx) => (
                        <div key={idx} style={{ position: 'relative', width: '100%', paddingTop: '100%', borderRadius: '4px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                          <img
                            src={img}
                            alt={`Preview ${idx}`}
                            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                          <button
                            type="button"
                            onClick={() => removeGalleryImage(idx)}
                            style={{
                              position: 'absolute',
                              top: '2px',
                              right: '2px',
                              backgroundColor: 'rgba(225, 29, 72, 0.9)',
                              color: '#fff',
                              border: 'none',
                              borderRadius: '50%',
                              width: '18px',
                              height: '18px',
                              fontSize: '11px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 700
                            }}
                            title="Remove Photo"
                          >
                            <CrossIcon size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-light)', paddingTop: '16px' }}>
                  <button type="button" className="btn btn-outline" onClick={() => setIsFormOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingEvent ? 'Save Album Changes' : 'Publish Album'}
                  </button>
                </div>

              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
