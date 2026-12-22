import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { LiveChat } from '../Module/LiveChat';
import { Avatar } from '../common/Avatar';
import { GraduationCap, Users, Send } from 'lucide-react';

const dmKey = (a, b) => `DM_${[a, b].sort().join('_')}`;

export const MentoringView = () => {
  const { sessionUser: me, myMentor, myMentees, auth, requestMentor, data } = useApp();
  const [peer, setPeer] = useState(null);
  const [note, setNote] = useState('');

  const isMentor = me.role === 'mentor';
  const active = isMentor ? (peer && myMentees.find(m => m.id === peer)) || myMentees[0] : myMentor;
  const pendingReq = auth.mentorRequests.find(r => r.studentId === me.id && r.status === 'pending');

  const recent = (id) => {
    const posts = data.posts.filter(p => p.authorId === id || p.author === auth.users.find(u => u.id === id)?.name);
    return posts.length;
  };

  if (me.role === 'admin') {
    return <div className="clean-card" style={{ padding: '2rem', textAlign: 'center' }}>Admins assign Mentors from Admin console, Mentors.</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="clean-card" style={{ padding: '1.25rem' }}>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 800, display: 'flex', gap: 8, alignItems: 'center' }}>
          {isMentor ? <Users size={20} color="var(--accent-lime)" /> : <GraduationCap size={20} color="var(--accent-lime)" />}
          {isMentor ? `My Mentees (${myMentees.length})` : 'My Mentor'}
        </h2>
        {isMentor && myMentees.length === 0 && <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 8 }}>The Admin has not assigned any Mentees to you yet.</p>}
        {isMentor && myMentees.length > 0 && (
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginTop: '0.85rem' }}>
            {myMentees.map(m => (
              <div key={m.id} onClick={() => setPeer(m.id)} className="clean-card clean-card-hover"
                style={{ padding: '0.75rem 0.9rem', cursor: 'pointer', display: 'flex', gap: 10, alignItems: 'center', borderColor: active?.id === m.id ? 'var(--accent-lime)' : undefined }}>
                <Avatar user={m} size={36} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{m.name}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{m.year}. {recent(m.id)} queries. Karma {m.karma}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!isMentor && !myMentor && (
          <div style={{ marginTop: '0.75rem' }}>
            {pendingReq ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Your request is waiting for the Admin: "{pendingReq.note || 'no note'}"</p>
            ) : (
              <form onSubmit={e => { e.preventDefault(); requestMentor(note); setNote(''); }} style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <input className="input-field" style={{ flex: 1, minWidth: 220 }} placeholder="What do you need help with? (optional)" value={note} onChange={e => setNote(e.target.value)} />
                <button className="btn btn-lime btn-sm" type="submit"><Send size={14} /> Ask for a Mentor</button>
              </form>
            )}
          </div>
        )}
        {!isMentor && myMentor && (
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: '0.75rem' }}>
            <Avatar user={myMentor} size={44} />
            <div><strong>{myMentor.name}</strong><div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{myMentor.year}. {myMentor.bio}</div></div>
          </div>
        )}
      </div>

      {active && (
        <LiveChat key={active.id} channelKeyOverride={dmKey(me.id, active.id)} titleOverride={`Chat with ${active.name}`} />
      )}
    </div>
  );
};
