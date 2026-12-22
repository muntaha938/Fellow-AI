import { ModalBackdrop } from '../common/ModalBackdrop';
import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { X, Sparkles, HelpCircle, FileText, Award } from 'lucide-react';

export const CreatePostModal = () => {
  const { 
    isCreatePostModalOpen, 
    setIsCreatePostModalOpen, 
    createPost, 
    activeModuleId, 
    data 
  } = useApp();

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState('Q&A');
  const [askSenior, setAskSenior] = useState(false);
  const [selectedPaperId, setSelectedPaperId] = useState('');

  if (!isCreatePostModalOpen) return null;

  const modulePapers = data.pastPapers.filter(p => p.moduleId === activeModuleId && p.status!=='pending');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;

    const paper = modulePapers.find(p => p.id === selectedPaperId);

    const success = createPost({
      title,
      body,
      category,
      askSenior,
      paperId: selectedPaperId || null,
      paperTitle: paper ? paper.title : null
    });

    if (success) {
      setTitle('');
      setBody('');
      setCategory('Q&A');
      setAskSenior(false);
      setSelectedPaperId('');
    }
  };

  return (
    <ModalBackdrop label="Ask or post a problem" onClose={() => setIsCreatePostModalOpen(false)}>
      <div className="glass-panel modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '640px', padding: '1.75rem' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <HelpCircle size={22} color="var(--accent-primary)" />
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Create Knowledge Base Post</h2>
          </div>
          <button aria-label="Close dialog" 
            onClick={() => setIsCreatePostModalOpen(false)}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          {/* Post Title Input */}
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.35rem', color: 'var(--text-main)' }}>
              Question Title *
            </label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g., How to calculate matrix adjugate sign matrix in Oct 2025 Paper Q3?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          {/* Category & Senior Tag Row */}
          <div className="modal-form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.35rem', color: 'var(--text-main)' }}>
                Post Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="input-field"
              >
                <option value="Q&A">Q&A Problem</option>
                <option value="Ask a Senior">Ask a Senior</option>
                <option value="Peer Assignment">Peer Assignment Rubric</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.35rem', color: 'var(--text-main)' }}>
                Link to Past Paper (Optional)
              </label>
              <select
                value={selectedPaperId}
                onChange={(e) => setSelectedPaperId(e.target.value)}
                className="input-field"
              >
                <option value="">None / General Question</option>
                {modulePapers.map(paper => (
                  <option key={paper.id} value={paper.id}>
                    {paper.session} {paper.year} Exam
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Ask Senior Checkbox */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.75rem', background: 'color-mix(in srgb, var(--accent-amber) 10%, transparent)', border: '1px solid color-mix(in srgb, var(--accent-amber) 30%, transparent)', borderRadius: 'var(--radius-md)' }}>
            <input
              type="checkbox"
              id="askSeniorCheck"
              checked={askSenior}
              onChange={(e) => setAskSenior(e.target.checked)}
              style={{ width: '16px', height: '16px', accentColor: 'var(--accent-amber)', cursor: 'pointer' }}
            />
            <label htmlFor="askSeniorCheck" style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--accent-amber)', cursor: 'pointer' }}>
              Flag for Senior Mentor Attention ("Ask a Senior")
            </label>
          </div>

          {/* Body Content */}
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.35rem', color: 'var(--text-main)' }}>
              Problem Explanation & Context *
            </label>
            <textarea
              className="input-field"
              placeholder="Describe what you tried, where you are stuck, or paste code/formula snippets..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={5}
              required
            />
          </div>

          {/* Footer Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Posts are saved permanently to the module archive.
            </span>

            <div style={{ display: 'flex', gap: '0.6rem' }}>
              <button 
                type="button" 
                onClick={() => setIsCreatePostModalOpen(false)}
                className="btn btn-secondary btn-sm"
              >
                Cancel
              </button>

              <button 
                type="submit" 
                className="btn btn-primary btn-sm"
                style={{ padding: '0.5rem 1.25rem' }}
              >
                <Sparkles size={16} /> Publish Post
              </button>
            </div>
          </div>

        </form>

      </div>
    </ModalBackdrop>
  );
};
