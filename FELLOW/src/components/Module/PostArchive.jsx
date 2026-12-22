import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  ArrowUp, 
  ArrowDown, 
  MessageSquare, 
  CheckCircle2, 
  FileText, 
  Filter, 
  Bookmark,
  Trash2,
  HelpCircle
} from 'lucide-react';

export const PostArchive = () => {
  const { 
    data, 
    activeModuleId, 
    votePost, 
    setSelectedPostId, 
    setIsCreatePostModalOpen,
    bookmarks,
    toggleBookmark,
    deletePost,
    searchQuery
  } = useApp();

  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('helpful');

  let modulePosts = data.posts.filter(p => p.moduleId === activeModuleId);

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    modulePosts = modulePosts.filter(p => 
      p.title.toLowerCase().includes(q) || 
      p.body.toLowerCase().includes(q) ||
      p.answers.some(a => a.body.toLowerCase().includes(q))
    );
  }

  if (categoryFilter !== 'all') {
    modulePosts = modulePosts.filter(p => p.category === categoryFilter || (categoryFilter === 'Ask a Senior' && p.askSenior));
  }

  modulePosts.sort((a, b) => {
    if (sortBy === 'helpful') return b.votes - a.votes;
    if (sortBy === 'recent') return new Date(b.createdAt) - new Date(a.createdAt);
    if (sortBy === 'unanswered') return a.answers.length - b.answers.length;
    return 0;
  });

  const currentUser = data.currentUser;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      
      {/* Category Pills & Toolbar */}
      <div className="clean-card" style={{ padding: '0.85rem 1.1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
          {[
            { id: 'all', label: 'All Queries / Doubts' },
            { id: 'Q&A', label: 'Q&A Solves' },
            { id: 'Ask a Senior', label: 'Ask a Senior' },
            { id: 'Peer Assignment', label: 'Peer Rubrics' }
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => setCategoryFilter(cat.id)}
              style={{
                padding: '0.35rem 0.75rem',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.75rem',
                fontWeight: 700,
                border: categoryFilter === cat.id ? '1px solid var(--accent-lime)' : '1px solid var(--border-color)',
                background: categoryFilter === cat.id ? 'color-mix(in srgb, var(--accent-lime) 12%, transparent)' : 'var(--bg-glass)',
                color: categoryFilter === cat.id ? 'var(--accent-lime)' : 'var(--text-muted)',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          <Filter size={13} />
          <span style={{ fontWeight: 600 }}>Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="input-field"
            style={{ padding: '0.25rem 0.5rem', height: '30px', fontSize: '0.75rem', width: 'auto', borderRadius: 'var(--radius-sm)' }}
          >
            <option value="helpful">Most Helpful (Votes)</option>
            <option value="recent">Most Recent</option>
            <option value="unanswered">Unanswered First</option>
          </select>
        </div>
      </div>

      {/* Queries List */}
      {modulePosts.length === 0 ? (
        <div className="clean-card" style={{ padding: '3rem 1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <HelpCircle size={40} color="var(--accent-lime)" style={{ marginBottom: '0.75rem' }} />
          <h3 style={{ fontSize: '1.05rem', color: 'var(--text-main)', marginBottom: '0.25rem' }}>No Queries Found</h3>
          <p style={{ fontSize: '0.8rem', marginBottom: '1.25rem' }}>Be the first to post a query or doubt in this module!</p>
          <button onClick={() => setIsCreatePostModalOpen(true)} className="btn btn-lime">
            Ask First Question
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {modulePosts.map(post => {
            const hasAccepted = post.answers.some(a => a.isAccepted);
            const isBookmarked = bookmarks.includes(post.id);
            const isAuthorOrMod = currentUser.name === post.author || currentUser.role === 'moderator';

            return (
              <div
                key={post.id}
                className="clean-card clean-card-hover"
                style={{ padding: '1.1rem', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}
              >
                {/* Vote Counter Column */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.1rem', padding: '0.3rem 0.55rem', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', flexShrink: 0 }}>
                  <button
                    onClick={() => votePost(post.id, 1)}
                    style={{ background: 'none', border: 'none', color: post.userVoted === 1 ? 'var(--accent-lime)' : 'var(--text-dim)', cursor: 'pointer' }}
                  >
                    <ArrowUp size={16} />
                  </button>

                  <span style={{ fontSize: '0.85rem', fontWeight: 800, color: post.votes > 0 ? 'var(--accent-lime)' : 'var(--text-muted)' }}>
                    {post.votes}
                  </span>

                  <button
                    onClick={() => votePost(post.id, -1)}
                    style={{ background: 'none', border: 'none', color: post.userVoted === -1 ? 'var(--accent-coral)' : 'var(--text-dim)', cursor: 'pointer' }}
                  >
                    <ArrowDown size={16} />
                  </button>
                </div>

                {/* Content Details */}
                <div style={{ flex: 1, cursor: 'pointer' }} onClick={() => setSelectedPostId(post.id)}>
                  
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <span className="badge badge-muted">{post.category}</span>
                      <span className="badge badge-muted">{post.semester}</span>

                      {post.askSenior && <span className="badge badge-amber">Senior Flagged</span>}
                      {hasAccepted && (
                        <span className="badge badge-lime">
                          <CheckCircle2 size={12} /> Solved Answer
                        </span>
                      )}
                      {post.paperTitle && (
                        <span className="badge badge-violet">
                          <FileText size={12} /> {post.paperTitle}
                        </span>
                      )}
                    </div>

                    {/* Bookmark & Delete Controls */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <button
                        onClick={(e) => { e.stopPropagation(); toggleBookmark(post.id); }}
                        style={{ background: 'none', border: 'none', color: isBookmarked ? 'var(--accent-lime)' : 'var(--text-dim)', cursor: 'pointer' }}
                        title="Bookmark / Save Question"
                      >
                        <Bookmark size={16} fill={isBookmarked ? 'var(--accent-lime)' : 'none'} />
                      </button>

                      {isAuthorOrMod && (
                        <button
                          onClick={(e) => { e.stopPropagation(); deletePost(post.id); }}
                          style={{ background: 'none', border: 'none', color: 'var(--accent-coral)', cursor: 'pointer' }}
                          title="Delete Question"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>

                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.35rem', lineHeight: 1.35 }}>
                    {post.title}
                  </h3>

                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', marginBottom: '0.75rem' }}>
                    {post.body}
                  </p>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <img src={post.authorAvatar} alt={post.author} style={{ width: '20px', height: '20px', borderRadius: '50%' }} />
                      <span style={{ fontWeight: 600 }}>{post.author}</span>
                      <span>•</span>
                      <span>{post.createdAt}</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: post.answers.length > 0 ? 'var(--accent-lime)' : 'var(--text-muted)', fontWeight: 700 }}>
                      <MessageSquare size={13} />
                      <span>{post.answers.length} {post.answers.length === 1 ? 'Answer' : 'Answers'}</span>
                    </div>
                  </div>

                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
