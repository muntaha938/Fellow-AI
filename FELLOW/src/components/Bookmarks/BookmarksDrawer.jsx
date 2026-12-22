import { ModalBackdrop } from '../common/ModalBackdrop';
import React from 'react';
import { useApp } from '../../context/AppContext';
import { Bookmark, X, ArrowRight, FileText, CheckCircle2, Download } from 'lucide-react';
import {downloadPaper} from '../../utils/fileStore';

export const BookmarksDrawer = () => {
  const { 
    isBookmarksDrawerOpen, 
    setIsBookmarksDrawerOpen, 
    bookmarks, 
    toggleBookmark, 
    setSelectedPostId, 
    data, sessionUser, isAdmin, showToast
  } = useApp();

  if (!isBookmarksDrawerOpen) return null;

  const bookmarkedPosts = data.posts.filter(p => bookmarks.includes(p.id));
  const bookmarkedPapers = data.pastPapers.filter(p => bookmarks.includes(p.id) && (p.status!=='pending'||isAdmin||p.uploadedBy===sessionUser.id));

  return (
    <ModalBackdrop label="Saved bookmarks" onClose={() => setIsBookmarksDrawerOpen(false)}>
      <div className="glass-panel modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '560px', padding: '1.5rem', maxHeight: '85vh', overflowY: 'auto' }}>
        
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Bookmark size={22} color="var(--accent-lime)" />
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Saved Bookmarks ({bookmarks.length})</h2>
          </div>
          <button aria-label="Close dialog" onClick={() => setIsBookmarksDrawerOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        {bookmarks.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            No saved bookmarks yet. Click the bookmark icon on any question or paper to save it for later!
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            
            {/* Bookmarked Questions */}
            {bookmarkedPosts.length > 0 && (
              <div>
                <h3 style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '0.65rem', textTransform: 'uppercase' }}>Saved Queries</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  {bookmarkedPosts.map(post => (
                    <div 
                      key={post.id}
                      style={{ padding: '0.85rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                      onClick={() => { setSelectedPostId(post.id); setIsBookmarksDrawerOpen(false); }}
                    >
                      <div>
                        <span className="badge badge-lime" style={{ fontSize: '0.65rem', marginBottom: '0.2rem' }}>{post.moduleId}</span>
                        <div style={{ fontSize: '0.88rem', fontWeight: 700 }}>{post.title}</div>
                      </div>
                      <button 
                        onClick={(e) => { e.stopPropagation(); toggleBookmark(post.id); }}
                        style={{ background: 'none', border: 'none', color: 'var(--accent-lime)', cursor: 'pointer' }}
                      >
                        <Bookmark size={18} fill="var(--accent-lime)" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Bookmarked Papers */}
            {bookmarkedPapers.length > 0 && (
              <div>
                <h3 style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '0.65rem', textTransform: 'uppercase' }}>Saved Past Papers & Notes</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  {bookmarkedPapers.map(paper => (
                    <div 
                      key={paper.id}
                      style={{ padding: '0.85rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                    >
                      <div>
                        <div style={{ fontSize: '0.88rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <FileText size={15} color="var(--accent-violet)" />
                          <span>{paper.title}</span>
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{paper.session} {paper.year} • {paper.fileSize}</div>
                      </div>
                      {paper.fileId&&<button className="btn btn-secondary btn-sm" onClick={()=>downloadPaper(paper).catch(e=>showToast(e.message,'error'))}><Download size={14}/> PDF</button>}
                      <button 
                        onClick={() => toggleBookmark(paper.id)}
                        style={{ background: 'none', border: 'none', color: 'var(--accent-lime)', cursor: 'pointer' }}
                      >
                        <Bookmark size={18} fill="var(--accent-lime)" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}

      </div>
    </ModalBackdrop>
  );
};
