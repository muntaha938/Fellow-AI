import React from 'react';
import { useApp } from '../../context/AppContext';
import { Plus } from 'lucide-react';

export const ModuleHeader = () => {
  const { activeModule, setIsCreatePostModalOpen, data } = useApp();
  if (!activeModule) return null;
  const modulePostsCount = data.posts.filter(p => p.moduleId === activeModule.id).length;
  const modulePapersCount = data.pastPapers.filter(p => p.moduleId === activeModule.id && (p.status !== 'pending' || p.uploadedBy === data.currentUser.id || data.currentUser.appRole === 'admin')).length;
  return (
    <section className="module-heading" aria-labelledby="module-title">
      <div className="module-heading-copy">
        <div className="module-meta">
          <strong>{activeModule.code}</strong><span>{activeModule.level}</span><span>{activeModule.currentSemester}</span>
        </div>
        <h1 id="module-title">{activeModule.title}</h1>
        <p>{activeModule.description}</p>
      </div>
      <div className="module-heading-actions">
        <div className="module-meta-counts" aria-label="Module resources">
          <span><strong>{modulePostsCount}</strong> {modulePostsCount === 1 ? 'query' : 'queries'}</span>
          <span><strong>{modulePapersCount}</strong> {modulePapersCount === 1 ? 'past paper' : 'past papers'}</span>
        </div>
        <button type="button" className="btn btn-lime module-ask-button" aria-haspopup="dialog" onClick={() => setIsCreatePostModalOpen(true)}>
          <Plus size={16} aria-hidden="true" /> Ask / Post Problem
        </button>
      </div>
    </section>
  );
};
