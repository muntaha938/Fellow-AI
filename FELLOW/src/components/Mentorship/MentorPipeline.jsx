import React from 'react';
import { useApp } from '../../context/AppContext';
import { Award, ShieldCheck, CheckCircle2, Lock, Sparkles, TrendingUp } from 'lucide-react';

export const MentorPipeline = () => {
  const { data } = useApp();
  const user = data.currentUser;

  const ranks = [
    {
      level: "Level 1: Peer Contributor",
      karmaNeeded: "0 - 200 Karma",
      badge: "badge-student",
      description: "Unlocked upon email verification. Can ask queries, submit answers, and vote on solutions.",
      isCurrent: user.mentorRank === "Level 1: Peer Contributor",
      isUnlocked: true
    },
    {
      level: "Level 2: Module Scholar",
      karmaNeeded: "200 - 500 Karma",
      badge: "badge-violet",
      description: "Unlocked by achieving 200+ Karma from helpful solution upvotes. Highlighted badge on post answers.",
      isCurrent: user.mentorRank === "Level 2: Module Scholar",
      isUnlocked: user.karma >= 200
    },
    {
      level: "Level 3: Verified Senior Mentor",
      karmaNeeded: "500+ Karma + Distinction Grade (>80%)",
      badge: "badge-amber",
      description: "Official mentor status. Verified by course reps. Can author 'What to Expect' guides & pin solutions.",
      isCurrent: user.mentorRank === "Level 3: Verified Senior Mentor",
      isUnlocked: user.karma >= 500 || user.role === 'senior'
    }
  ];

  return (
    <div className="clean-card" style={{ padding: '1.25rem', marginBottom: '1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Award size={22} color="var(--accent-amber)" />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Mentor Rank Pipeline & Progression</h3>
        </div>
        <span className="badge badge-amber" style={{ fontSize: '0.72rem' }}>
          Your Status: {user.mentorRank} ({user.karma} Karma)
        </span>
      </div>

      {/* Pipeline Steps */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
        {ranks.map((r, idx) => (
          <div 
            key={idx} 
            style={{ 
              padding: '1rem', 
              background: r.isCurrent ? 'color-mix(in srgb, var(--accent-lime) 8%, transparent)' : 'var(--bg-secondary)', 
              borderRadius: 'var(--radius-md)', 
              border: r.isCurrent ? '1.5px solid var(--accent-lime)' : '1px solid var(--border-color)',
              position: 'relative'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
              <span className={`badge ${r.badge}`} style={{ fontSize: '0.65rem' }}>{r.level.split(':')[0]}</span>
              {r.isUnlocked ? (
                <CheckCircle2 size={16} color="var(--accent-lime)" />
              ) : (
                <Lock size={15} color="var(--text-dim)" />
              )}
            </div>

            <h4 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: '0.25rem', color: 'var(--text-main)' }}>
              {r.level.split(':')[1]}
            </h4>

            <div style={{ fontSize: '0.72rem', color: 'var(--accent-amber)', fontWeight: 700, marginBottom: '0.4rem' }}>
              {r.karmaNeeded}
            </div>

            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
              {r.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
