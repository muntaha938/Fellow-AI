import React from 'react';
import { useApp } from '../../context/AppContext';
import { 
  CheckSquare, 
  HelpCircle, 
  Sparkles, 
  AlertTriangle, 
  FileCheck, 
  ArrowRight,
  Award
} from 'lucide-react';

export const AssignmentHub = () => {
  const { 
    data, 
    activeModuleId, 
    activeModule, 
    setIsCreatePostModalOpen,
    setSelectedPostId,
    setActiveTab
  } = useApp();

  const peerPosts = data.posts.filter(p => p.moduleId === activeModuleId && p.category === 'Peer Assignment');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      
      {/* Peer Assignment Overview Banner */}
      <div className="glass-panel" style={{ padding: '1.5rem', background: 'linear-gradient(135deg, color-mix(in srgb, var(--accent-violet) 15%, transparent), color-mix(in srgb, var(--accent-violet) 8%, transparent))' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <CheckSquare size={22} color="var(--accent-secondary)" />
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Peer-Graded Assignment Hub</h2>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', maxWidth: '720px' }}>
              Dedicated space for discussing assignment rubrics, grading criteria, and getting feedback from peers who finished this module.
            </p>
          </div>

          <button 
            onClick={() => setIsCreatePostModalOpen(true)} 
            className="btn btn-primary"
          >
            Ask About Rubric
          </button>
        </div>

        {/* Guidelines Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
          
          <div style={{ padding: '1rem', background: 'color-mix(in srgb, var(--text-main) 5%, transparent)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-violet)', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <FileCheck size={16} /> Rubric Clarity
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Avoid losing marks on format technicalities. Read how past cohorts interpreted vague grading points.
            </p>
          </div>

          <div style={{ padding: '1rem', background: 'color-mix(in srgb, var(--text-main) 5%, transparent)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#C9763F', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <AlertTriangle size={16} /> Academic Integrity
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Discuss concepts & rubrics freely! Never share direct final assignment solution files or copy code.
            </p>
          </div>

        </div>
      </div>

      {/* Peer Assignment Posts Section */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span>Active Assignment Discussions ({peerPosts.length})</span>
        </h3>

        {peerPosts.length === 0 ? (
          <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            No peer assignment questions posted yet for this module. Click "Ask About Rubric" above to start one!
          </div>
        ) : (
          peerPosts.map(post => (
            <div
              key={post.id}
              onClick={() => setSelectedPostId(post.id)}
              className="glass-panel glass-panel-hover"
              style={{ padding: '1.1rem', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                  <span className="badge badge-category">Peer Assignment</span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{post.semester}</span>
                </div>
                <h4 style={{ fontSize: '0.98rem', fontWeight: 700, marginBottom: '0.25rem' }}>{post.title}</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{post.body.substring(0, 100)}...</p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-primary)' }}>{post.answers.length} Answers</span>
                <ArrowRight size={16} color="var(--text-muted)" />
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
};
