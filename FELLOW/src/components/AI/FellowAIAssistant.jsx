import { ModalBackdrop } from '../common/ModalBackdrop';
import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Sparkles, Send, X, Bot, User, BookOpen, FileText, CheckCircle2 } from 'lucide-react';

export const FellowAIAssistant = () => {
  const { isAIAssistantOpen, setIsAIAssistantOpen, aiChat, askFellowAI } = useApp();
  const [input, setInput] = useState('');

  if (!isAIAssistantOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    askFellowAI(input);
    setInput('');
  };

  const quickPrompts = [
    "How to solve 3x3 Matrix Inversion for CM1010?",
    "Find past papers for Intro to Programming",
    "When is the UoL Hackathon 2026?"
  ];

  return (
    <ModalBackdrop label="FELLOW AI Assistant" onClose={() => setIsAIAssistantOpen(false)}>
      <div className="glass-panel modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '640px', padding: '0', overflow: 'hidden', height: '620px', display: 'flex', flexDirection: 'column' }}>
        
        {/* Header */}
        <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'linear-gradient(135deg, color-mix(in srgb, var(--accent-lime) 15%, transparent), color-mix(in srgb, var(--accent-violet) 10%, transparent))' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div style={{ width: '34px', height: '34px', borderRadius: 'var(--radius-sm)', background: 'var(--accent-lime)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bot size={20} color="#ffffff" />
            </div>
            <div>
              <div style={{ fontSize: '1rem', fontWeight: 800 }}>FELLOW AI Assistant & Data Fetcher</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Smart solver & course archive lookup engine</div>
            </div>
          </div>

          <button aria-label="Close dialog" onClick={() => setIsAIAssistantOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        {/* Quick Prompts Bar */}
        <div style={{ padding: '0.65rem 1rem', background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)', display: 'flex', gap: '0.4rem', overflowX: 'auto' }}>
          {quickPrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => askFellowAI(prompt)}
              style={{
                padding: '0.3rem 0.65rem',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.72rem',
                fontWeight: 600,
                background: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-main)',
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Chat Messages */}
        <div style={{ flex: 1, minHeight: 0, padding: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {aiChat.map((msg) => {
            const isAI = msg.sender === 'ai';
            return (
              <div key={msg.id} style={{ display: 'flex', gap: '0.65rem', flexDirection: isAI ? 'row' : 'row-reverse', alignItems: 'flex-start' }}>
                <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: isAI ? 'var(--accent-lime)' : 'var(--accent-violet)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {isAI ? <Bot size={16} color="#fff" /> : <User size={16} color="#fff" />}
                </div>
                <div style={{
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.85rem',
                  lineHeight: 1.5,
                  maxWidth: '82%',
                  background: isAI ? 'var(--bg-card)' : 'var(--accent-violet)',
                  color: isAI ? 'var(--text-main)' : '#ffffff',
                  border: isAI ? '1px solid var(--border-color)' : 'none'
                }}>
                  {msg.text}
                </div>
              </div>
            );
          })}
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} style={{ padding: '0.85rem 1rem', borderTop: '1px solid var(--border-color)', background: 'var(--bg-secondary)', display: 'flex', gap: '0.5rem' }}>
          <input
            type="text"
            className="input-field"
            placeholder="Ask FELLOW AI anything or request course data..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" className="btn btn-lime" style={{ padding: '0 1rem' }}>
            <Send size={16} />
          </button>
        </form>

      </div>
    </ModalBackdrop>
  );
};
