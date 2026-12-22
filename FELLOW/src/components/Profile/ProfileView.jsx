import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../common/Avatar';
import { Save, KeyRound } from 'lucide-react';
import { TimetableView } from '../Timetable/TimetableView';

const lab = { fontSize: '0.78rem', fontWeight: 700, display: 'block', marginBottom: 4 };

export const ProfileView = () => {
  const { sessionUser: u, updateProfile, changeOwnPassword, data, showToast, myMentor } = useApp();
  const [f, setF] = useState({
    avatar: u.avatar || '', bio: u.bio || '', programme: u.programme || '', year: u.year || '',
    studyMode: u.studyMode || '', campus: u.campus || '', modules: u.modules || [],
    hideEmail: !!u.hideEmail, hideCampus: !!u.hideCampus
  });
  const [pw, setPw] = useState({ old: '', next: '' });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const toggleMod = (id) => set('modules', f.modules.includes(id) ? f.modules.filter(m => m !== id) : [...f.modules, id]);

  const submitPw = (e) => {
    e.preventDefault();
    const r = changeOwnPassword(pw.old, pw.next);
    if (!r.ok) return showToast(r.error, 'error');
    setPw({ old: '', next: '' });
    showToast('Password changed.', 'success');
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1rem' }}>
      <form className="clean-card" style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}
        onSubmit={e => { e.preventDefault(); updateProfile(u.id, f); }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
          <Avatar user={{ ...u, avatar: f.avatar }} size={64} />
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>{u.name}</h2>
            <div style={{ display: 'flex', gap: '0.4rem', marginTop: 4 }}>
              <span className={`badge ${u.role === 'admin' ? 'badge-coral' : u.role === 'mentor' ? 'badge-violet' : 'badge-muted'}`}>{u.role}</span>
              <span className="badge badge-amber">Karma {u.karma}</span>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>{u.email}. Name and email are changed by an Admin.</div>
          </div>
        </div>

        <div><label style={lab}>Photo URL</label><input className="input-field" value={f.avatar} onChange={e => set('avatar', e.target.value)} placeholder="https://..." /></div>
        <div><label style={lab}>Bio</label><textarea className="input-field" rows={3} value={f.bio} onChange={e => set('bio', e.target.value)} /></div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div><label style={lab}>Programme</label><input className="input-field" value={u.programme} readOnly /></div>
          <div><label style={lab}>Year</label><input className="input-field" value={u.year} readOnly /></div>
          <div><label style={lab}>Study mode</label><input className="input-field" value={f.studyMode} onChange={e => set('studyMode', e.target.value)} /></div>
          <div><label style={lab}>Campus</label><input className="input-field" value={f.campus} onChange={e => set('campus', e.target.value)} /></div>
        </div>
        <div>
          <label style={lab}>Assigned modules</label><p className="subtle">{(u.modules||[]).map(id=>data.modules.find(m=>m.id===id)?.title).filter(Boolean).join(', ')||'No modules assigned.'}</p>
        </div>
        <label style={{ fontSize: '0.8rem', display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" checked={f.hideEmail} onChange={e => set('hideEmail', e.target.checked)} /> Hide my email from other users</label>
        <label style={{ fontSize: '0.8rem', display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" checked={f.hideCampus} onChange={e => set('hideCampus', e.target.checked)} /> Hide my campus</label>
        <button className="btn btn-lime btn-sm" type="submit" style={{ alignSelf: 'flex-start' }}><Save size={14} /> Save profile</button>
      </form>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <TimetableView compact />
        {u.role === 'student' && (
          <div className="clean-card" style={{ padding: '1.25rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: 8 }}>My Mentor</h3>
            {myMentor ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Avatar user={myMentor} size={40} /><div><strong>{myMentor.name}</strong><div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{myMentor.year}</div></div></div>
            ) : <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>No Mentor assigned yet. Open "My Mentoring" to ask for one.</div>}
          </div>
        )}
        <form className="clean-card" onSubmit={submitPw} style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 800 }}>Change password</h3>
          <input className="input-field" type="password" required placeholder="Current password" value={pw.old} onChange={e => setPw({ ...pw, old: e.target.value })} />
          <input className="input-field" type="password" required placeholder="New password (8+ characters)" value={pw.next} onChange={e => setPw({ ...pw, next: e.target.value })} />
          <button className="btn btn-secondary btn-sm" type="submit" style={{ alignSelf: 'flex-start' }}><KeyRound size={14} /> Update password</button>
        </form>
      </div>
    </div>
  );
};
