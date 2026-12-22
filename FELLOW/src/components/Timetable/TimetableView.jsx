import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DAYS, todayInKarachi, cohortLabel, scheduleFor } from '../../utils/timetable';
import { CalendarDays, MapPin, UserRound, Clock, BookOpen } from 'lucide-react';

export function TimetableView({ compact = false }) {
  const { data, sessionUser, setActiveView, isAdmin } = useApp();
  const t = data.timetable;
  const { cohort, roster, classes } = scheduleFor(t, sessionUser);
  const today = todayInKarachi();
  const [day, setDay] = useState('week');
  const [mode, setMode] = useState(isAdmin ? 'cohort' : 'own');
  const [faculty, setFaculty] = useState('');
  const [adminCohort, setAdminCohort] = useState('');
  const facultyMode = mode === 'faculty';
  const selectedCohort = mode === 'cohort' ? t.cohorts.find(c => c.id === adminCohort) : cohort;
  const all = facultyMode ? t.classes.filter(c => c.faculty === faculty)
    : mode === 'cohort' ? t.classes.filter(c => c.cohortId === adminCohort) : classes;
  const sorted = d => all.filter(c => c.day === d).sort((a, b) => a.start.localeCompare(b.start));
  const scheduledDays = DAYS.filter(d => sorted(d).length > 0);
  const days = day === 'week' ? scheduledDays : [day];
  const count = day === 'week' ? all.length : sorted(day).length;
  const assigned = facultyMode ? !!faculty : !!selectedCohort;
  const label = c => c ? [c.institution, c.year].filter(Boolean).join(' · ') : 'Not assigned';
  const nav = () => { setActiveView('timetable'); window.scrollTo({ top: 0 }); };

  if (compact) return <section className="clean-card academic-section profile-timetable">
    <div className="section-toolbar"><h3><CalendarDays size={18}/> My timetable</h3><button className="btn btn-secondary btn-sm" onClick={nav}>View timetable</button></div>
    <p className="subtle">{cohort ? label(cohort) : 'No cohort assigned'}{(roster?.studentId || sessionUser?.studentId) && ' · Student ID ' + (roster?.studentId || sessionUser?.studentId)}</p>
    {cohort?.available ? <div>{classes.length} weekly classes · {classes.filter(c => c.day === today).length} today</div> : <p>{cohort ? 'Timetable not supplied for this cohort.' : 'No cohort assigned yet. Contact an admin.'}</p>}
  </section>;

  return <section className="academic-section timetable-page">
    <div className="section-toolbar timetable-heading">
      <div><h1 className="page-heading">{mode === 'own' ? 'My timetable' : 'Timetable'}</h1><p className="subtle">Beaconhouse International College Karachi · Pakistan time (PKT)</p></div>
      <div className="schedule-mode" aria-label="Timetable type">
        <button type="button" aria-pressed={!facultyMode} className={!facultyMode ? 'selected' : ''} onClick={() => {setMode(isAdmin ? 'cohort' : 'own');setDay('week');}}>{isAdmin ? 'Student cohorts' : 'My classes'}</button>
        <button type="button" aria-pressed={facultyMode} className={facultyMode ? 'selected' : ''} onClick={() => {setMode('faculty');setDay('week');}}>Faculty timetable</button>
      </div>
    </div>
    {facultyMode ? <div className="clean-card filter-panel"><label>Lecturer<select className="input-field" value={faculty} onChange={e => setFaculty(e.target.value)}><option value="">Choose lecturer</option>{[...new Set(t.classes.map(c => c.faculty))].sort().map(x => <option key={x}>{x}</option>)}</select></label></div>
      : isAdmin ? <div className="clean-card filter-panel"><label>Student cohort<select className="input-field" value={adminCohort} onChange={e => setAdminCohort(e.target.value)}><option value="">Choose cohort</option>{t.cohorts.map(c => <option key={c.id} value={c.id}>{cohortLabel(c)}</option>)}</select></label></div>
      : selectedCohort && <div className="clean-card schedule-summary">
        <div className="schedule-cohort"><div className="schedule-icon"><CalendarDays size={24}/></div><div><h2>{label(selectedCohort)}</h2><p className="subtle">{selectedCohort.programme} · {selectedCohort.intake}{selectedCohort.section && ' · ' + selectedCohort.section}</p></div></div>
        <div className="schedule-stat"><BookOpen size={18}/><div><strong>{all.length}</strong><span>Weekly classes</span></div></div>
        <div className="schedule-stat"><Clock size={18}/><div><strong>{all.filter(c => c.day === today).length}</strong><span>Classes today</span></div></div>
      </div>}
    <nav className="timetable-days schedule-days" aria-label="Timetable days">
      {[['week','Full week'], ...DAYS.map(d => [d,d.slice(0,3)])].map(([value,title]) => <button type="button" key={value} aria-pressed={day === value} className={day === value ? 'selected' : ''} onClick={() => setDay(value)}>{title}{value === today && <small>Today</small>}</button>)}
    </nav>
    <div className="section-toolbar"><h2>{day === 'week' ? 'Weekly schedule' : day + (day === today ? ' · Today' : '')}</h2><span className="subtle">{count} {count === 1 ? 'class' : 'classes'}</span></div>
    {!assigned ? <div className="clean-card empty-state">{facultyMode ? 'Choose a lecturer to see their schedule.' : isAdmin ? 'Select a student cohort.' : 'Your cohort has not been assigned. Ask an administrator to import your student record.'}</div>
      : !facultyMode && !selectedCohort.available ? <div className="clean-card empty-state">The official timetable for this cohort has not been provided yet.</div>
      : count === 0 ? <div className="clean-card empty-state">{day === 'week' ? 'No classes scheduled this week.' : 'No classes scheduled for ' + day.toLowerCase() + '.'}</div>
      : <div className={'schedule-grid' + (day !== 'week' ? ' schedule-single-day' : '')}>
        {days.map(d => <section key={d} className="clean-card schedule-day-card">
          <div className="schedule-day-heading"><h3>{d}</h3><span className={d === today ? 'schedule-today' : 'subtle'}>{d === today ? 'Today · ' : ''}{sorted(d).length} {sorted(d).length === 1 ? 'class' : 'classes'}</span></div>
          {sorted(d).map(c => <article key={c.cohortId + c.day + c.period} className="schedule-lesson">
            <div className="timetable-time"><strong>{c.start}</strong><span>{c.end}</span></div>
            <div className="schedule-lesson-copy"><h3>{c.subject}</h3><div className="timetable-meta"><span><MapPin size={15}/>{c.room}</span><span><UserRound size={15}/>{c.faculty}</span>{facultyMode && <span>{cohortLabel(t.cohorts.find(x => x.id === c.cohortId))}</span>}</div></div>
            <span className="schedule-period">P{c.period}</span>
          </article>)}
        </section>)}
      </div>}
    <p className="subtle">FA26 recurring weekly schedule · Source: official timetable generated 25 Sep 2026. Holiday and cancellation changes are not included.</p>
  </section>;
}
