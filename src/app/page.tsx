'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { dbService } from '@/services/db';
import { NGOEvent, COURSES, EVENT_CATEGORIES } from '@/types';
import {
  SunIcon,
  CheckIcon,
  CrossIcon,
  UsersIcon,
  GraduationIcon,
  BookIcon,
  ImageIcon,
  MapPinIcon,
  PhoneIcon,
  MailIcon,
  SearchIcon,
  InfoIcon
} from '@/components/Icons';

export default function Homepage() {
  const [events, setEvents] = useState<NGOEvent[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Lightbox State
  const [activeLightboxEvent, setActiveLightboxEvent] = useState<NGOEvent | null>(null);
  const [activeImageIdx, setActiveImageIdx] = useState<number>(0);

  // Load events
  useEffect(() => {
    dbService.getEvents().then(setEvents);
  }, []);

  // Filter events on render
  const filteredEvents = useMemo(() => {
    let result = events;
    if (selectedCategory !== 'All') {
      result = result.filter(e => e.category === selectedCategory);
    }
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      result = result.filter(e => 
        e.name.toLowerCase().includes(q) || 
        e.description.toLowerCase().includes(q) || 
        e.location.toLowerCase().includes(q)
      );
    }
    return result;
  }, [events, selectedCategory, searchQuery]);

  // Lightbox handlers
  const openLightbox = (event: NGOEvent) => {
    setActiveLightboxEvent(event);
    setActiveImageIdx(0);
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    setActiveLightboxEvent(null);
    document.body.style.overflow = '';
  };

  const prevImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!activeLightboxEvent) return;
    setActiveImageIdx((prev) => 
      prev === 0 ? activeLightboxEvent.images.length - 1 : prev - 1
    );
  };

  const nextImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!activeLightboxEvent) return;
    setActiveImageIdx((prev) => 
      prev === activeLightboxEvent.images.length - 1 ? 0 : prev + 1
    );
  };

  // Keyboard navigation for Lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!activeLightboxEvent) return;
      if (e.key === 'ArrowLeft') prevImage();
      if (e.key === 'ArrowRight') nextImage();
      if (e.key === 'Escape') closeLightbox();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeLightboxEvent]);

  return (
    <div style={{ backgroundColor: 'var(--light-bg)', minHeight: '100vh' }}>
      
      {/* AFFILIATION BANNER */}
      <div
        style={{
          backgroundColor: 'var(--dark)',
          color: '#ffffff',
          fontSize: '11px',
          padding: '6px 0',
          textAlign: 'center',
          fontFamily: 'var(--font-heading)',
          fontWeight: 600,
          letterSpacing: '0.03em',
          borderBottom: '1px solid rgba(255,255,255,0.1)'
        }}
      >
        Member Gujarat Ramkrishna Vivekanand Bhav-Prachar Parishad (Advised by Ramkrishna Math & Mission, Belur WB)
      </div>

      {/* NAVIGATION BAR */}
      <nav
        style={{
          position: 'sticky',
          top: 0,
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(8px)',
          borderBottom: '1px solid var(--border-color)',
          zIndex: 1000,
          padding: '12px 0'
        }}
      >
        <div className="container flex-between" style={{ flexWrap: 'wrap', gap: '12px' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ position: 'relative', width: '48px', height: '48px' }}>
              <Image
                src="/logo.jpg"
                alt="Shri Ramkrishna Sharda Sevashram Logo"
                fill
                sizes="48px"
                style={{ borderRadius: '50%', objectFit: 'cover' }}
                priority
              />
            </div>
            <div>
              <h1 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--primary)', fontFamily: 'var(--font-heading)', lineHeight: '1.2' }}>
                SHRI RAMKRISHNA SHARDA SEVASHRAM
              </h1>
              <p style={{ fontSize: '11px', fontWeight: 600, color: 'var(--dark-light)', letterSpacing: '0.05em' }}>
                MAA SHARDA SEVABHAVAN • ANJAR (KUTCH)
              </p>
            </div>
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
            <a href="#about" style={{ fontSize: '14px', fontWeight: 600, color: 'var(--dark-light)' }} className="nav-link">About Us</a>
            <a href="#courses" style={{ fontSize: '14px', fontWeight: 600, color: 'var(--dark-light)' }} className="nav-link">Courses</a>
            <a href="#events" style={{ fontSize: '14px', fontWeight: 600, color: 'var(--dark-light)' }} className="nav-link">Events</a>
            <a href="#contact" style={{ fontSize: '14px', fontWeight: 600, color: 'var(--dark-light)' }} className="nav-link">Contact</a>
            <Link href="/admin" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>
              Admin Login
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section
        style={{
          background: 'linear-gradient(135deg, #fffcf6 0%, #fff7eb 50%, #fef3e0 100%)',
          padding: '80px 0 60px 0',
          borderBottom: '1px solid var(--border-light)',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div style={{
          position: 'absolute',
          top: '-10%',
          right: '-5%',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(254,176,5,0.08) 0%, rgba(217,95,2,0) 70%)',
          zIndex: 1
        }} />

        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ maxWidth: '750px', margin: '0 auto', textAlign: 'center' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 14px',
                backgroundColor: 'var(--secondary-light)',
                borderRadius: 'var(--radius-full)',
                border: '1px solid rgba(254, 176, 5, 0.3)',
                color: 'var(--primary)',
                fontWeight: 700,
                fontSize: '13px',
                marginBottom: '24px',
                fontFamily: 'var(--font-heading)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}
            >
              <SunIcon size={14} color="var(--primary)" style={{ display: 'inline-block' }} /> Service & Devotion (સેવા અને ભક્તિ)
            </div>
            
            <h2
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '44px',
                fontWeight: 800,
                color: 'var(--dark)',
                lineHeight: '1.25',
                marginBottom: '20px'
              }}
            >
              Empowering Kutch Through Free Vocational Education & Community Welfare
            </h2>
            
            <p
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '16px',
                color: 'var(--dark-light)',
                marginBottom: '32px',
                lineHeight: '1.7'
              }}
            >
              Shri Ramkrishna Sharda Sevashram (Trust Reg. No. E-2990/Kutch) operates from Maa Sharda SevaBhavan, Anjar. 
              Guided by Swami Vivekananda’s message, <em>"Wake up, and keep persevering until the goal is achieved,"</em> 
              we conduct 100% free vocational training, tailoring exhibitions, and computer applications courses for the community.
            </p>

            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <a href="#events" className="btn btn-primary" style={{ padding: '12px 28px', fontSize: '15px' }}>
                Browse Our Events
              </a>
              <a href="#about" className="btn btn-outline" style={{ padding: '12px 28px', fontSize: '15px', backgroundColor: '#ffffff' }}>
                Learn More
              </a>
            </div>

            {/* Stats row */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                gap: '20px',
                marginTop: '60px'
              }}
            >
              {[
                { value: '100%', label: 'Free Training' },
                { value: '1,500+', label: 'Students Empowered' },
                { value: '5+', label: 'Vocational Programs' },
                { value: 'E-2990', label: 'Registered Trust' }
              ].map((stat, idx) => (
                <div
                  key={idx}
                  style={{
                    backgroundColor: '#ffffff',
                    border: '1px solid var(--border-color)',
                    padding: '20px 16px',
                    borderRadius: 'var(--radius-md)',
                    boxShadow: 'var(--shadow-sm)',
                    textAlign: 'center'
                  }}
                >
                  <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--primary)', fontFamily: 'var(--font-heading)', marginBottom: '4px' }}>
                    {stat.value}
                  </div>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--dark-lighter)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* MISSION, VISION & ABOUT */}
      <section id="about" style={{ padding: '80px 0', backgroundColor: '#ffffff' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '48px', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '32px', fontFamily: 'var(--font-heading)', fontWeight: 800, marginBottom: '20px', color: 'var(--dark)' }}>
                About Our Organization
              </h3>
              <p style={{ color: 'var(--dark-light)', marginBottom: '16px', fontSize: '15px', lineHeight: '1.7' }}>
                Shri Ramkrishna Sharda Sevashram, Anjar is established to translate Swami Vivekananda’s 
                philosophy of serving humanity as worship into practice. Operates out of <strong>Maa Sharda SevaBhavan</strong>, 
                our trust conducts free classes in digital applications, dress tailoring, and beauty culture.
              </p>
              <p style={{ color: 'var(--dark-light)', marginBottom: '24px', fontSize: '15px', lineHeight: '1.7' }}>
                Our operations are guided by the values of Ramkrishna Math & Mission. Through vocational certification, 
                we support youth and women in Kutch to become self-reliant, enabling them to gain jobs and build home-based business enterprises.
              </p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <CheckIcon size={18} color="var(--success)" style={{ marginTop: '2px', flexShrink: 0 }} />
                  <div>
                    <h5 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--dark)' }}>Tailoring & Kutchi Stitching Academy</h5>
                    <p style={{ fontSize: '13px', color: 'var(--dark-lighter)' }}>Empowering local women through micro-vocational certifications and tailoring exhibitions.</p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <CheckIcon size={18} color="var(--success)" style={{ marginTop: '2px', flexShrink: 0 }} />
                  <div>
                    <h5 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--dark)' }}>Computer Literacy Center</h5>
                    <p style={{ fontSize: '13px', color: 'var(--dark-lighter)' }}>Imparting essential digital literacy, typing skills, and internet tools for local youngsters.</p>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {/* Mission Card */}
              <div
                style={{
                  backgroundColor: 'var(--primary-light)',
                  borderLeft: '4px solid var(--primary)',
                  padding: '28px',
                  borderRadius: 'var(--radius-md)'
                }}
              >
                <h4 style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary)', fontSize: '18px', marginBottom: '8px', fontWeight: 700 }}>
                  Our Mission
                </h4>
                <p style={{ fontSize: '14px', color: 'var(--dark-light)', lineHeight: '1.6' }}>
                  To promote self-reliance, character education, and vocational skills among youth and women, fostering 
                  a supportive, dignity-centered environment that empowers them to become active contributors to society.
                </p>
              </div>

              {/* Vision Card */}
              <div
                style={{
                  backgroundColor: 'var(--secondary-light)',
                  borderLeft: '4px solid var(--secondary)',
                  padding: '28px',
                  borderRadius: 'var(--radius-md)'
                }}
              >
                <h4 style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary)', fontSize: '18px', marginBottom: '8px', fontWeight: 700 }}>
                  Our Vision
                </h4>
                <p style={{ fontSize: '14px', color: 'var(--dark-light)', lineHeight: '1.6' }}>
                  To build a society where every individual has equal opportunities to learn, grow, and thrive, free 
                  from the shackles of poverty and lack of skills, inspired by the spiritual ideals of Seva and Bhakti.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COURSES OFFERED SECTION */}
      <section id="courses" style={{ padding: '80px 0', backgroundColor: 'var(--light-bg)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h3 style={{ fontSize: '32px', fontFamily: 'var(--font-heading)', fontWeight: 800, color: 'var(--dark)' }}>
              Vocational Courses We Provide
            </h3>
            <p style={{ color: 'var(--dark-lighter)', fontSize: '15px', maxWidth: '600px', margin: '8px auto 0 auto' }}>
              We conduct fully certified classes in multiple domains, equipped with infrastructure and professional guidance.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '24px'
            }}
          >
            {COURSES.map((course, idx) => (
              <div
                key={idx}
                className="card"
                style={{
                  backgroundColor: '#ffffff',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  padding: '30px 20px',
                  position: 'relative'
                }}
              >
                <div
                  style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--primary-light)',
                    color: 'var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '16px',
                    fontWeight: 'bold'
                  }}
                >
                  {course === 'Computer Applications' && <UsersIcon size={24} />}
                  {course === 'Stitching & Tailoring' && <GraduationIcon size={24} />}
                  {course === 'Beauty Culture' && <SunIcon size={24} />}
                  {course === 'English Speaking' && <BookIcon size={24} />}
                  {course === 'Basic Literacy' && <BookIcon size={24} />}
                </div>
                <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--dark)', marginBottom: '8px' }}>
                  {course}
                </h4>
                <p style={{ fontSize: '13px', color: 'var(--dark-light)', lineHeight: '1.5' }}>
                  {course === 'Computer Applications' && 'Basic computer operations, MS Office suite, Internet usage, and typing skills.'}
                  {course === 'Stitching & Tailoring' && 'Dress designing, cutting, tailoring, and traditional Kutchi hand embroidery.'}
                  {course === 'Beauty Culture' && 'Professional grooming, skin and hair care therapies, and makeup artistry.'}
                  {course === 'English Speaking' && 'Improving grammar, public speaking confidence, and day-to-day conversation.'}
                  {course === 'Basic Literacy' && 'Primary reading, writing, and arithmetic logic for children and adults.'}
                </p>
                <div
                  style={{
                    marginTop: '20px',
                    fontSize: '11px',
                    fontWeight: 700,
                    color: 'var(--success)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <CheckIcon size={12} color="var(--success)" /> 100% Free Certificate
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* NGO EVENTS & GALLERY */}
      <section id="events" style={{ padding: '80px 0', backgroundColor: '#ffffff' }}>
        <div className="container">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', marginBottom: '40px' }}>
            <div style={{ textAlign: 'center' }}>
              <h3 style={{ fontSize: '32px', fontFamily: 'var(--font-heading)', fontWeight: 800, color: 'var(--dark)' }}>
                NGO Events & Image Albums
              </h3>
              <p style={{ color: 'var(--dark-lighter)', fontSize: '15px', marginTop: '6px' }}>
                Browse our recent social welfare activities and click an event card to view its photo gallery.
              </p>
            </div>

            {/* Filter and Search Bar */}
            <div
              style={{
                display: 'flex',
                gap: '16px',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                marginTop: '16px',
                backgroundColor: 'var(--light-bg)',
                padding: '16px 24px',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-color)'
              }}
            >
              {/* Category Filters */}
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {['All', ...EVENT_CATEGORIES].map((category) => (
                  <button
                    key={category}
                    className="btn"
                    onClick={() => setSelectedCategory(category)}
                    style={{
                      padding: '6px 14px',
                      fontSize: '13px',
                      backgroundColor: selectedCategory === category ? 'var(--primary)' : '#ffffff',
                      color: selectedCategory === category ? '#ffffff' : 'var(--dark-light)',
                      border: `1px solid ${selectedCategory === category ? 'var(--primary)' : 'var(--border-color)'}`
                    }}
                  >
                    {category}
                  </button>
                ))}
              </div>

              {/* Search Bar */}
              <div style={{ position: 'relative', minWidth: '240px' }}>
                <input
                  type="text"
                  placeholder="Search events..."
                  className="form-control"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    paddingLeft: '36px',
                    fontSize: '13px',
                    height: '38px',
                    margin: 0
                  }}
                />
                <span
                  style={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--dark-lighter)'
                  }}
                >
                  <SearchIcon size={16} />
                </span>
              </div>
            </div>
          </div>

          {/* Event Cards Grid */}
          {filteredEvents.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--dark-lighter)', fontSize: '15px' }}>
              No events found matching your search criteria.
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                gap: '30px'
              }}
            >
              {filteredEvents.map((event) => (
                <div
                  key={event.id}
                  className="card animate-fade-in"
                  onClick={() => openLightbox(event)}
                  style={{
                    cursor: 'pointer',
                    padding: 0,
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%'
                  }}
                >
                  {/* Event Cover Image */}
                  <div style={{ position: 'relative', width: '100%', height: '200px', backgroundColor: 'var(--border-light)' }}>
                    <Image
                      src={event.coverImage}
                      alt={event.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      style={{ objectFit: 'cover' }}
                      unoptimized
                    />
                    <div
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
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em'
                      }}
                    >
                      {event.category}
                    </div>
                  </div>

                  {/* Event Details */}
                  <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <div style={{ display: 'flex', gap: '12px', fontSize: '12px', color: 'var(--dark-lighter)', marginBottom: '8px', fontWeight: 600 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <UsersIcon size={12} color="var(--dark-lighter)" /> {event.date}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <MapPinIcon size={12} color="var(--dark-lighter)" /> {event.location}
                      </span>
                    </div>

                    <h4 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--dark)', marginBottom: '10px', lineHeight: '1.3' }}>
                      {event.name}
                    </h4>

                    <p style={{ fontSize: '13px', color: 'var(--dark-light)', lineHeight: '1.6', flex: 1, marginBottom: '16px' }}>
                      {event.description.length > 150 ? event.description.substring(0, 150) + '...' : event.description}
                    </p>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        color: 'var(--primary)',
                        fontSize: '13px',
                        fontWeight: 700,
                        fontFamily: 'var(--font-heading)',
                        marginTop: 'auto'
                      }}
                    >
                      <ImageIcon size={14} color="var(--primary)" />
                      <span>Browse Photo Gallery ({event.images.length} photos)</span>
                      <span>→</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CONTACT & LOCATION */}
      <section id="contact" style={{ padding: '80px 0', backgroundColor: 'var(--light-bg)', borderTop: '1px solid var(--border-color)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '48px' }}>
            
            {/* Contact details */}
            <div>
              <h3 style={{ fontSize: '32px', fontFamily: 'var(--font-heading)', fontWeight: 800, marginBottom: '20px', color: 'var(--dark)' }}>
                Reach Us At
              </h3>
              <p style={{ color: 'var(--dark-light)', marginBottom: '32px', fontSize: '15px' }}>
                Feel free to visit us, call us, or write to us for student admissions, volunteering opportunities, 
                tailoring exhibitions, or donations.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                  <MapPinIcon size={24} color="var(--primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <h5 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--dark)' }}>Office Address</h5>
                    <p style={{ fontSize: '13px', color: 'var(--dark-light)', lineHeight: '1.5' }}>
                      Shri Ramkrishna Sharda Sevashram,<br />
                      Maa Sharda SevaBhavan,<br />
                      Bileshvar Nagar, Plot No-116 to 119,<br />
                      New Anjar, Kutch, Gujarat - 370110
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                  <PhoneIcon size={24} color="var(--primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <h5 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--dark)' }}>Phone Numbers</h5>
                    <p style={{ fontSize: '13px', color: 'var(--dark-light)' }}>+91 94290 41136 / +91 94272 46936</p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                  <MailIcon size={24} color="var(--primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <h5 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--dark)' }}>Email Address</h5>
                    <p style={{ fontSize: '13px', color: 'var(--dark-light)' }}>rk.sharda.s.anj@gmail.com</p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                  <InfoIcon size={24} color="var(--primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <h5 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--dark)' }}>Registration Status</h5>
                    <p style={{ fontSize: '13px', color: 'var(--dark-light)' }}>Registered Public Trust Number: <b>Trust Reg No-E2990 / Kutch</b></p>
                  </div>
                </div>
              </div>
            </div>

            {/* Custom visual contact form */}
            <div className="card" style={{ backgroundColor: '#ffffff', padding: '32px' }}>
              <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '20px', fontWeight: 700, marginBottom: '20px', color: 'var(--dark)' }}>
                Send A Quick Message
              </h4>
              <form onSubmit={(e) => { e.preventDefault(); alert("Thank you! Your message was submitted successfully. Our team will get back to you shortly."); }}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input type="text" required placeholder="Enter your name" className="form-control" />
                </div>
                <div className="form-group">
                  <label className="form-label">Contact Number</label>
                  <input type="tel" required placeholder="Enter contact number" className="form-control" />
                </div>
                <div className="form-group">
                  <label className="form-label">Message Details</label>
                  <textarea required placeholder="Write your query here..." rows={4} className="form-control" style={{ resize: 'none' }} />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px' }}>
                  Submit Inquiry
                </button>
              </form>
            </div>

          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer
        style={{
          backgroundColor: 'var(--dark)',
          color: '#e2e8f0',
          padding: '40px 0',
          borderTop: '2px solid var(--primary)',
          textAlign: 'center'
        }}
      >
        <div className="container">
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
            <div style={{ position: 'relative', width: '60px', height: '60px' }}>
              <Image
                src="/logo.jpg"
                alt="Shri Ramkrishna Sharda Sevashram Logo"
                fill
                sizes="60px"
                style={{ borderRadius: '50%', objectFit: 'cover' }}
              />
            </div>
            <div>
              <h4 style={{ color: '#ffffff', fontSize: '18px', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>
                SHRI RAMKRISHNA SHARDA SEVASHRAM
              </h4>
              <p style={{ color: 'var(--dark-lighter)', fontSize: '12px', marginTop: '4px' }}>
                Maa Sharda SevaBhavan, Anjar - Kutch, Gujarat | Trust Reg. No. E-2990/Kutch
              </p>
            </div>
            <div style={{ borderTop: '1px solid #334155', width: '100%', padding: '16px 0 0 0', marginTop: '16px', fontSize: '12px', color: 'var(--dark-lighter)' }}>
              © {new Date().getFullYear()} Shri Ramkrishna Sharda Sevashram, Anjar. All Rights Reserved. | 
              <Link href="/admin" style={{ marginLeft: '6px', color: 'var(--secondary)', textDecoration: 'underline' }}>Admin Dashboard</Link>
            </div>
          </div>
        </div>
      </footer>

      {/* LIGHTBOX / PHOTO GALLERY OVERLAY */}
      {activeLightboxEvent && (
        <div className="lightbox-overlay" onClick={closeLightbox}>
          
          {/* Close button */}
          <button className="lightbox-close" onClick={closeLightbox}>
            <CrossIcon size={20} color="#ffffff" />
          </button>

          {/* Navigation - Prev */}
          <button className="lightbox-nav prev" onClick={prevImage}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          {/* Lightbox Content Container */}
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <Image
              src={activeLightboxEvent.images[activeImageIdx]}
              alt={`Event Photo ${activeImageIdx + 1}`}
              width={900}
              height={600}
              className="lightbox-image"
              unoptimized
            />
          </div>

          {/* Navigation - Next */}
          <button className="lightbox-nav next" onClick={nextImage}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>

          {/* Lightbox Details Panel */}
          <div className="lightbox-caption" onClick={(e) => e.stopPropagation()}>
            <h4 style={{ color: '#ffffff', fontSize: '18px', fontWeight: 700, fontFamily: 'var(--font-heading)', marginBottom: '4px' }}>
              {activeLightboxEvent.name}
            </h4>
            <p style={{ color: 'var(--secondary)', fontSize: '13px', fontWeight: 600 }}>
              Photo {activeImageIdx + 1} of {activeLightboxEvent.images.length}
            </p>
            <p style={{ color: '#cbd5e1', fontSize: '12px', marginTop: '8px', maxWidth: '600px', margin: '8px auto 0 auto', lineHeight: '1.4' }}>
              {activeLightboxEvent.description}
            </p>
          </div>
        </div>
      )}

    </div>
  );
}
