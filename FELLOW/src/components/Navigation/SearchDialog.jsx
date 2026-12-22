import React, { useState } from 'react';
import { Search, X, MessageSquare, FileText, ChevronRight } from 'lucide-react';
import { ModalBackdrop } from '../common/ModalBackdrop';
import { useApp } from '../../context/AppContext';

export function SearchDialog({ onClose }) {
  const { data, sessionUser, isAdmin, setActiveView, setActiveModuleId, setActiveTab, setSelectedPostId, setSearchQuery } = useApp();
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();
  const matches = (...parts) => parts.some(part => String(part || '').toLowerCase().includes(term));

  const assigned=data.modules.filter(m=>isAdmin || (sessionUser.cohortId?m.cohortId===sessionUser.cohortId:!m.cohortId));
  const allowed=new Set((assigned.length?assigned:data.modules.filter(m=>!m.cohortId)).map(m=>m.id));
  const posts = term ? data.posts.filter(post =>
    allowed.has(post.moduleId) && matches(post.title, post.body, post.moduleId, post.category, ...(post.answers || []).map(a => a.body))
  ) : [];
  const papers = term ? data.pastPapers.filter(paper =>
    allowed.has(paper.moduleId) && (paper.status !== 'pending' || paper.uploadedBy === sessionUser.id || isAdmin) &&
    matches(paper.title, paper.moduleId, paper.year, paper.session, ...(paper.topics || []))
  ) : [];

  const openResult = (item, tab) => {
    setActiveModuleId(item.moduleId);
    setActiveView('module');
    setActiveTab(tab);
    setSearchQuery('');
    onClose();
    if (tab === 'archive') setSelectedPostId(item.id);
  };

  return (
    <ModalBackdrop label="Search FELLOW" onClose={onClose}>
      <div className="modal-content" style={{ maxWidth: '680px', padding: '1.5rem' }}>
        <div className="search-dialog-header">
          <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', fontWeight: 800 }}>Search FELLOW</h2>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose} aria-label="Close search"><X size={18} /></button>
        </div>
        <div className="search-dialog-input">
          <Search size={18} aria-hidden="true" />
          <input data-modal-autofocus className="input-field" aria-label="Search queries, notes, and past papers" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search queries, notes, papers..." />
        </div>
        {!term && <p className="search-dialog-hint">Search by keyword, module code, or exam topic.</p>}
        {term && !posts.length && !papers.length && <p className="search-dialog-hint">No matching queries or papers.</p>}
        {posts.length > 0 && <section className="search-results" aria-label="Matching queries">
          <h3>Queries / Doubts</h3>
          {posts.map(post => <button key={post.id} type="button" className="search-result" onClick={() => openResult(post, 'archive')}>
            <MessageSquare size={19} />
            <span><strong>{post.title}</strong><small>{post.moduleId} · {post.category}</small></span>
            <ChevronRight size={16} />
          </button>)}
        </section>}
        {papers.length > 0 && <section className="search-results" aria-label="Matching past papers">
          <h3>Past Papers</h3>
          {papers.map(paper => <button key={paper.id} type="button" className="search-result" onClick={() => openResult(paper, 'papers')}>
            <FileText size={19} />
            <span><strong>{paper.title}</strong><small>{paper.moduleId} · {paper.session} {paper.year}</small></span>
            <ChevronRight size={16} />
          </button>)}
        </section>}
      </div>
    </ModalBackdrop>
  );
}
