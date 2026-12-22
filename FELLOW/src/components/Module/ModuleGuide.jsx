import React from 'react';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../common/Avatar';
import { 
  Award, 
  BookOpen, 
  CheckCircle, 
  AlertTriangle, 
  Sparkles, 
  Users,
  ExternalLink,
  MessageSquare
} from 'lucide-react';

export const ModuleGuide = () => {
  const { activeModule, activeModuleId, setIsCreatePostModalOpen, auth } = useApp();

  if (!activeModule) return null;

  const guide = activeModule.guide;
  const mentors = auth.users.filter(u => u.role === 'mentor' && u.status === 'active' && !u.deleted && (u.modules || []).includes(activeModuleId)).map(u => ({ ...u, badge: 'Mentor' }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      
      {/* Pinned Senior Survival Guide */}
      {guide ? <div className="clean-card" style={{ padding: '1.5rem', background: 'linear-gradient(135deg, color-mix(in srgb, var(--accent-amber) 12%, transparent), color-mix(in srgb, var(--accent-violet) 8%, transparent))', border: '1px solid color-mix(in srgb, var(--accent-amber) 30%, transparent)' }}>
        
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <Award size={24} color="#C9763F" />
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Senior Guide — What to Expect</h2>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{guide.isSample ? 'Prepared for the showcase' : 'Written by ' + guide.author} • Updated {guide.updated}</span>
            </div>
          </div>

          <span className="badge badge-senior" style={{ fontSize: '0.75rem' }}>
            {guide.isSample ? "Demo study guide" : "Pinned Senior Wisdom"}
          </span>
        </div>

        {guide.isSample && <p className="subtle" style={{marginBottom:'1rem'}}>Illustrative study advice, not an official syllabus or a verified senior mentor submission.</p>}
        {/* Overview Box */}
        <div style={{ padding: '1rem', background: 'color-mix(in srgb, var(--text-main) 5%, transparent)', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem', border: '1px solid var(--border-color)' }}>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.35rem' }}>Module Overview</h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-main)', lineHeight: 1.5 }}>
            {guide.overview}
          </p>
        </div>

        {/* Exam Structure */}
        <div style={{ padding: '1rem', background: 'color-mix(in srgb, var(--text-main) 5%, transparent)', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem', border: '1px solid var(--border-color)' }}>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-violet)', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <CheckCircle size={16} /> Exam & Assessment Breakdown
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>
            {guide.examStructure}
          </p>
        </div>

        {guide.preparation?.length > 0 && <div style={{ padding:'1rem', background:'var(--bg-secondary)', borderRadius:'var(--radius-md)', marginBottom:'1.25rem', border:'1px solid var(--border-color)' }}>
          <h3 style={{fontSize:'.9rem',fontWeight:700,marginBottom:'.5rem'}}>How to prepare</h3>
          <ul style={{paddingLeft:'1.25rem',fontSize:'.85rem',lineHeight:1.55,display:'flex',flexDirection:'column',gap:'.35rem'}}>{guide.preparation.map((item,idx)=><li key={idx}>{item}</li>)}</ul>
        </div>}
        {/* Common Pitfalls List */}
        <div style={{ padding: '1rem', background: 'color-mix(in srgb, var(--text-main) 5%, transparent)', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem', border: '1px solid var(--border-color)' }}>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#C26A5C', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <AlertTriangle size={16} /> Common Pitfalls to Avoid
          </h3>
          <ul style={{ paddingLeft: '1.25rem', fontSize: '0.85rem', color: 'var(--text-main)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            {guide.pitfalls.map((pitfall, idx) => (
              <li key={idx}>{pitfall}</li>
            ))}
          </ul>
        </div>

        {/* Recommended Resources */}
        <div style={{ padding: '1rem', background: 'color-mix(in srgb, var(--text-main) 5%, transparent)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-amber)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <BookOpen size={16} /> Recommended Resources
          </h3>
          <ul style={{ paddingLeft: '1.25rem', fontSize: '0.85rem', color: 'var(--text-main)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            {guide.recommendedResources.map((res, idx) => (
              <li key={idx}>{res}</li>
            ))}
          </ul>
        </div>

      </div> : <section className="clean-card" style={{padding:'1.5rem'}}>
        <h2 style={{fontSize:'1.2rem',marginBottom:'.5rem'}}>Senior Guide — {activeModule.title}</h2>
        <p className="subtle">A Senior Guide has not been published for this module yet. Use the Queries / Doubts tab to ask for study advice.</p>
        <button className="btn btn-secondary btn-sm" style={{marginTop:'.8rem'}} onClick={()=>setIsCreatePostModalOpen(true)}>Ask a question</button>
      </section>}

      {/* Verified Senior Mentors for this module */}
      <div className="clean-card" style={{ padding: '1.25rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Users size={18} color="var(--accent-amber)" />
          <span>Active Senior Mentors for {activeModule.code}</span>
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '0.85rem' }}>
          {mentors.length === 0 && <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No Mentor covers this module yet.</div>}
          {mentors.map(mentor => (
            <div key={mentor.id} style={{ padding: '0.85rem', background: 'color-mix(in srgb, var(--text-main) 5%, transparent)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Avatar user={mentor} size={40} />
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>{mentor.name}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--accent-amber)', fontWeight: 600 }}>{mentor.badge}</div>
                <button 
                  onClick={() => setIsCreatePostModalOpen(true)}
                  style={{ background: 'none', border: 'none', color: 'var(--accent-amber)', fontSize: '0.7rem', cursor: 'pointer', padding: 0, marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.2rem' }}
                >
                  <MessageSquare size={11} /> Flag post for {mentor.name.split(' ')[0]}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
