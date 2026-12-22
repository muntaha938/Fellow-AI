import React from 'react';
import { useApp } from '../../context/AppContext';
import { 
  BookOpen, 
  Users, 
  Building, 
  MessageSquare, 
  ShieldAlert, 
  Layers, 
  Sparkles, 
  ChevronRight,
  UserCheck,
  RotateCcw,
  CheckCircle2,
  TrendingUp,
  Award,
  HelpCircle
} from 'lucide-react';

export const Sidebar = () => {
  const { 
    data, 
    activeModuleId, 
    setActiveModuleId, 
    activeView, 
    setActiveView,
    isAdmin,
    sessionUser
  } = useApp();

  return (
    <aside style={{ width: '270px', display: 'flex', flexDirection: 'column', gap: '1.25rem', flexShrink: 0 }}>
      
      {/* 1. Module Selector Card (Top Left) */}
      <div className="clean-card" style={{ padding: '1.1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Layers size={17} color="var(--accent-lime)" />
            <span style={{ fontSize: '0.82rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-muted)' }}>
              Your Modules
            </span>
          </div>
          <span className="badge badge-lime" style={{ fontSize: '0.65rem' }}>{data.modules.length} Active</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          {data.modules.map(mod => {
            const isActive = activeView === 'module' && activeModuleId === mod.id;
            return (
              <div
                key={mod.id}
                onClick={() => {
                  setActiveModuleId(mod.id);
                  setActiveView('module');
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.6rem 0.75rem',
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer',
                  background: isActive ? 'color-mix(in srgb, var(--accent-lime) 12%, transparent)' : 'transparent',
                  border: isActive ? '1px solid var(--accent-lime)' : '1px solid transparent',
                  transition: 'all 0.15s ease'
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 800, color: isActive ? 'var(--text-main)' : 'var(--text-main)' }}>
                      {mod.code}
                    </span>
                  </div>
                  <span style={{ fontSize: '0.72rem', color: 'var(--accent-violet)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '165px' }}>
                    {mod.title}
                  </span>
                </div>

                <ChevronRight size={15} color={isActive ? 'var(--accent-lime)' : 'var(--border-hover)'} />
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Campus & Mentorship Quick Links (Bottom Left) */}
      <div className="clean-card" style={{ padding: '1.1rem' }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
          Campus Resources
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
          
          {/* Societies Hub */}
          <div
            onClick={() => setActiveView('societies')}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.6rem 0.75rem',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              background: activeView === 'societies' ? 'color-mix(in srgb, var(--accent-violet) 10%, transparent)' : 'transparent',
              border: activeView === 'societies' ? '1px solid var(--accent-violet)' : '1px solid transparent'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <Users size={16} color="var(--accent-violet)" />
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)' }}>Societies & Hiring</span>
            </div>
            <span className="badge badge-violet" style={{ fontSize: '0.62rem' }}>4 Active</span>
          </div>

          {/* Faculty Directory */}
          <div
            onClick={() => setActiveView('faculty')}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.6rem 0.75rem',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              background: activeView === 'faculty' ? 'color-mix(in srgb, var(--accent-amber) 10%, transparent)' : 'transparent',
              border: activeView === 'faculty' ? '1px solid var(--accent-amber)' : '1px solid transparent'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <Building size={16} color="var(--accent-amber)" />
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)' }}>Faculty</span>
            </div>
            <span className="badge badge-amber" style={{ fontSize: '0.62rem' }}>Opt-In</span>
          </div>

          {/* General Lounge */}
          <div
            onClick={() => setActiveView('lounge')}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.6rem 0.75rem',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              background: activeView === 'lounge' ? 'color-mix(in srgb, var(--accent-lime) 10%, transparent)' : 'transparent',
              border: activeView === 'lounge' ? '1px solid var(--accent-lime)' : '1px solid transparent'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <MessageSquare size={16} color="var(--accent-lime)" />
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)' }}>General Chat</span>
            </div>
            <span className="badge badge-lime" style={{ fontSize: '0.62rem' }}>Live</span>
          </div>

          {/* My Mentor / My Mentees (not for admins) */}
          {!isAdmin && <div
            onClick={() => setActiveView('mentoring')}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.6rem 0.75rem',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              background: activeView === 'mentoring' ? 'color-mix(in srgb, var(--accent-lime) 10%, transparent)' : 'transparent',
              border: activeView === 'mentoring' ? '1px solid var(--accent-lime)' : '1px solid transparent'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <UserCheck size={16} color="var(--accent-lime)" />
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)' }}>{sessionUser.role === 'mentor' ? 'My Mentees' : 'My Mentor'}</span>
            </div>
          </div>}
          {/* Admin Console (Admin only) */}
          {isAdmin && <div
            onClick={() => setActiveView('admin')}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.6rem 0.75rem',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              background: activeView === 'admin' ? 'color-mix(in srgb, var(--accent-coral) 10%, transparent)' : 'transparent',
              border: activeView === 'admin' ? '1px solid var(--accent-coral)' : '1px solid transparent'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <ShieldAlert size={16} color="var(--accent-coral)" />
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)' }}>Admin Console</span>
            </div>
          </div>}

        </div>
      </div>

    </aside>
  );
};
