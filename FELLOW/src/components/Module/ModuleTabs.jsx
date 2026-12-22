import React from 'react';
import { useApp } from '../../context/AppContext';
import { facultyForModule } from '../../utils/facultyDirectory';

// Section switcher for the open module. Sits under the module title instead of a row of pills in the top bar.
export const ModuleTabs = () => {
  const { activeModule, activeTab, setActiveTab, data, sessionUser, isAdmin } = useApp();
  if (!activeModule) return null;

  const counts = {
    archive: data.posts.filter(p => p.moduleId === activeModule.id).length,
    papers: data.pastPapers.filter(p => p.moduleId === activeModule.id && (p.status!=='pending'||isAdmin||p.uploadedBy===sessionUser.id)).length,
    faculty: facultyForModule(data.facultyDirectory,activeModule.id).length,
  };
  const tabs = [
    { id: 'guide', label: 'Senior Guide' },
    { id: 'archive', label: 'Queries / Doubts' },
    { id: 'papers', label: 'Past Papers & Notes' },
    { id: 'chat', label: 'Live Module Chat' },
    { id: 'faculty', label: 'Faculty' },
  ];

  return (
    <nav aria-label="Module sections" className="module-section-tabs">
      {tabs.map(t => {
        const on = activeTab === t.id;
        return (
          <button
            key={t.id}
            aria-current={on ? 'page' : undefined}
            onClick={() => setActiveTab(t.id)}
            style={{
              position: 'relative', background: 'none', border: 0, padding: '0.7rem 0.1rem', cursor: 'pointer', whiteSpace: 'nowrap',
              fontFamily: 'inherit', fontSize: '0.88rem', fontWeight: on ? 800 : 600,
              color: on ? 'var(--text-main)' : 'var(--text-dim)', transition: 'color 0.2s ease',
            }}
          >
            {t.label}
            {counts[t.id] > 0 && <span style={{ marginLeft: 6, fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-dim)' }}>{counts[t.id]}</span>}
            <span style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 2, background: 'var(--accent-amber)', transform: on ? 'scaleX(1)' : 'scaleX(0)', transition: 'transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)' }} />
          </button>
        );
      })}
    </nav>
  );
};
