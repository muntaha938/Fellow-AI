import { ModalBackdrop } from '../common/ModalBackdrop';
import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  X, 
  ArrowUp, 
  ArrowDown, 
  CheckCircle2, 
  Award, 
  MessageSquare, 
  Send, 
  Flag,
  FileText,
  Bookmark,
  Trash2,
  Sparkles
} from 'lucide-react';

export const PostDetailModal = () => {
  const { 
    selectedPost, 
    setSelectedPostId, 
    votePost, 
    voteAnswer, 
    markAcceptedAnswer, 
    deleteAnswer,
    createAnswer,
    reportContent,
    bookmarks,
    toggleBookmark,
    data
  } = useApp();

  const [answerInput, setAnswerInput] = useState('');

  if (!selectedPost) return null;

  const handleAnswerSubmit = (e) => {
    e.preventDefault();
    if (!answerInput.trim()) return;
    const success = createAnswer(selectedPost.id, answerInput);
    if (success) {
      setAnswerInput('');
    }
  };

  const isAuthorOrSenior = 
    data.currentUser.name === selectedPost.author || 
    data.currentUser.role === 'senior' || 
    data.currentUser.role === 'moderator';

  const isBookmarked = bookmarks.includes(selectedPost.id);

  return (
    <ModalBackdrop label="Question and answers" onClose={() => setSelectedPostId(null)}>
      <div className="glass-panel modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '800px', padding: '1.75rem' }}>
        
        {/* Top Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.85rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
              <span className="badge badge-muted">{selectedPost.category}</span>
              <span className="badge badge-muted">{selectedPost.semester}</span>
              {selectedPost.askSenior && <span className="badge badge-amber">Senior Tagged</span>}
            </div>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-main)' }}>
              {selectedPost.title}
            </h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button
              onClick={() => toggleBookmark(selectedPost.id)}
              style={{ background: 'var(--bg-glass)', border: '1px solid var(--border-color)', color: isBookmarked ? 'var(--accent-lime)' : 'var(--text-muted)', borderRadius: '50%', width: '34px', height: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              title="Bookmark Question"
            >
              <Bookmark size={16} fill={isBookmarked ? 'var(--accent-lime)' : 'none'} />
            </button>
            <button aria-label="Close dialog" 
              onClick={() => setSelectedPostId(null)}
              style={{ background: 'var(--bg-glass)', border: '1px solid var(--border-color)', color: 'var(--text-muted)', cursor: 'pointer', borderRadius: '50%', width: '34px', height: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Query Main Body */}
        <div style={{ display: 'flex', gap: '1.25rem', marginBottom: '1.5rem', background: 'var(--bg-secondary)', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.2rem', flexShrink: 0 }}>
            <button 
              onClick={() => votePost(selectedPost.id, 1)} 
              style={{ background: 'none', border: 'none', color: selectedPost.userVoted === 1 ? 'var(--accent-lime)' : 'var(--text-dim)', cursor: 'pointer' }}
            >
              <ArrowUp size={20} />
            </button>
            <span style={{ fontSize: '1rem', fontWeight: 800, color: selectedPost.votes > 0 ? 'var(--accent-lime)' : 'var(--text-muted)' }}>
              {selectedPost.votes}
            </span>
            <button 
              onClick={() => votePost(selectedPost.id, -1)} 
              style={{ background: 'none', border: 'none', color: selectedPost.userVoted === -1 ? 'var(--accent-coral)' : 'var(--text-dim)', cursor: 'pointer' }}
            >
              <ArrowDown size={20} />
            </button>
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.75rem' }}>
              <img src={selectedPost.authorAvatar} alt={selectedPost.author} style={{ width: '30px', height: '30px', borderRadius: '50%' }} />
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>{selectedPost.author}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Posted {selectedPost.createdAt}</div>
              </div>
            </div>

            <div style={{ fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--text-main)', whitespace: 'pre-line', marginBottom: '1rem' }}>
              {selectedPost.body}
            </div>

            {selectedPost.paperTitle && (
              <div style={{ padding: '0.6rem 0.85rem', background: 'color-mix(in srgb, var(--accent-violet) 10%, transparent)', border: '1px solid color-mix(in srgb, var(--accent-violet) 30%, transparent)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', color: 'var(--accent-violet)', fontWeight: 600 }}>
                <FileText size={15} /> Linked Past Paper: {selectedPost.paperTitle}
              </div>
            )}
          </div>

        </div>

        {/* Answers List */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <MessageSquare size={18} color="var(--accent-lime)" />
            <span>Answers ({selectedPost.answers.length})</span>
          </h3>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.5rem' }}>
          {selectedPost.answers.length === 0 ? (
            <div style={{ padding: '1.5rem', textAlign: 'center', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              No answers posted yet. Be the first to help out!
            </div>
          ) : (
            selectedPost.answers.map(ans => {
              const isSenior = ans.authorRole === 'senior';
              const isAnsAuthorOrMod = data.currentUser.name === ans.author || data.currentUser.role === 'moderator';

              return (
                <div
                  key={ans.id}
                  style={{
                    padding: '1rem',
                    borderRadius: 'var(--radius-md)',
                    background: ans.isAccepted ? 'color-mix(in srgb, var(--accent-lime) 8%, transparent)' : 'var(--bg-secondary)',
                    border: ans.isAccepted ? '1.5px solid var(--accent-lime)' : '1px solid var(--border-color)',
                    display: 'flex',
                    gap: '0.85rem'
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.1rem', flexShrink: 0 }}>
                    <button onClick={() => voteAnswer(selectedPost.id, ans.id, 1)} style={{ background: 'none', border: 'none', color: ans.userVoted === 1 ? 'var(--accent-lime)' : 'var(--text-dim)', cursor: 'pointer' }}>
                      <ArrowUp size={16} />
                    </button>
                    <span style={{ fontSize: '0.85rem', fontWeight: 800 }}>{ans.votes}</span>
                    <button onClick={() => voteAnswer(selectedPost.id, ans.id, -1)} style={{ background: 'none', border: 'none', color: ans.userVoted === -1 ? 'var(--accent-coral)' : 'var(--text-dim)', cursor: 'pointer' }}>
                      <ArrowDown size={16} />
                    </button>
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <img src={ans.authorAvatar} alt={ans.author} style={{ width: '26px', height: '26px', borderRadius: '50%' }} />
                        <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>{ans.author}</span>
                        {isSenior && <span className="badge badge-amber" style={{ fontSize: '0.62rem' }}>Senior Mentor</span>}
                        <span style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>{ans.createdAt}</span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        {ans.isAccepted && (
                          <span className="badge badge-lime" style={{ fontSize: '0.68rem' }}>
                            <CheckCircle2 size={12} /> Accepted Solution
                          </span>
                        )}

                        {isAuthorOrSenior && (
                          <button
                            onClick={() => markAcceptedAnswer(selectedPost.id, ans.id)}
                            className="btn btn-secondary btn-sm"
                            style={{ fontSize: '0.68rem', padding: '0.25rem 0.55rem' }}
                          >
                            {ans.isAccepted ? 'Unmark' : 'Mark as Solved'}
                          </button>
                        )}

                        {isAnsAuthorOrMod && (
                          <button
                            onClick={() => deleteAnswer(selectedPost.id, ans.id)}
                            style={{ background: 'none', border: 'none', color: 'var(--accent-coral)', cursor: 'pointer', padding: '0.2rem' }}
                            title="Delete Answer"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>

                    <div style={{ fontSize: '0.875rem', lineHeight: 1.6, color: 'var(--text-main)', whiteSpace: 'pre-line', marginBottom: '0.5rem' }}>
                      {ans.body}
                    </div>

                    <button
                      onClick={() => reportContent('Answer', ans.id, ans.body, ans.author)}
                      style={{ background: 'none', border: 'none', color: 'var(--text-dim)', fontSize: '0.65rem', display: 'flex', alignItems: 'center', gap: '0.2rem', cursor: 'pointer' }}
                    >
                      <Flag size={11} /> Report Answer
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Add Answer */}
        <form onSubmit={handleAnswerSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', background: 'var(--bg-secondary)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Sparkles size={15} color="var(--accent-amber)" />
            <span>Answer this query (+10 Karma)</span>
          </div>

          <textarea
            className="input-field"
            placeholder="Type your explanation or step-by-step solution here..."
            value={answerInput}
            onChange={(e) => setAnswerInput(e.target.value)}
            style={{ minHeight: '80px' }}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-lime btn-sm" style={{ padding: '0.45rem 1.1rem' }}>
              <Send size={14} /> Post Answer
            </button>
          </div>
        </form>

      </div>
    </ModalBackdrop>
  );
};
