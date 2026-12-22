import { ModalBackdrop } from '../common/ModalBackdrop';
import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Calendar as CalendarIcon, Plus, X, Clock, CheckCircle2 } from 'lucide-react';

export const StudentCalendar = () => {
  const { data, addCalendarEvent, isCalendarModalOpen, setIsCalendarModalOpen } = useApp();
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('2026-09-18');
  const [type, setType] = useState('exam');

  if (!isCalendarModalOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    addCalendarEvent(title, date, type);
    setTitle('');
  };

  const events = data.calendarEvents || [];

  return (
    <ModalBackdrop label="Student deadline and exam calendar" onClose={() => setIsCalendarModalOpen(false)}>
      <div className="glass-panel modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '640px', padding: '1.5rem' }}>
        
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CalendarIcon size={22} color="var(--accent-lime)" />
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Student Deadline & Exam Calendar</h2>
          </div>
          <button aria-label="Close dialog" onClick={() => setIsCalendarModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        {/* Add Event Form */}
        <form onSubmit={handleSubmit} style={{ padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', marginBottom: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>Mark a Personal Exam / Study Deadline</div>

          <div className="modal-form-grid" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '0.75rem' }}>
            <input
              type="text"
              className="input-field"
              placeholder="e.g., CM1010 Matrix Quiz Review"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <input
              type="date"
              className="input-field"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
            <select value={type} onChange={(e) => setType(e.target.value)} className="input-field">
              <option value="exam">Exam</option>
              <option value="assignment">Assignment</option>
              <option value="reminder">Personal</option>
            </select>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-lime btn-sm">
              <Plus size={14} /> Add Date to Calendar
            </button>
          </div>
        </form>

        {/* Marked Dates List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-muted)' }}>Upcoming Marked Dates</h3>
          {events.map((evt) => (
            <div key={evt.id} style={{ padding: '0.85rem 1rem', background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '0.9rem', fontWeight: 700 }}>{evt.title}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Clock size={12} /> {evt.date} • {evt.module || 'General'}
                </div>
              </div>
              <span className={`badge ${evt.type === 'exam' ? 'badge-coral' : evt.type === 'assignment' ? 'badge-amber' : 'badge-lime'}`}>
                {evt.type}
              </span>
            </div>
          ))}
        </div>

      </div>
    </ModalBackdrop>
  );
};
