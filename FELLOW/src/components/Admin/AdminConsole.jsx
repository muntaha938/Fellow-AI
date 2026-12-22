import { ModalBackdrop } from '../common/ModalBackdrop';
import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { ModerationPanel } from '../Moderation/ModerationPanel';
import { BannerAdmin } from './BannerAdmin';
import { RosterAdmin } from './RosterAdmin';
import { FacultyContactsAdmin } from './FacultyContactsAdmin';
import { downloadPaper } from '../../utils/fileStore';
import { messageSummary } from '../../utils/chat';
import {
  LayoutDashboard, UserCheck, Users, GraduationCap, Trash2, Flag, Settings, ScrollText,
  Check, X, Search, Megaphone, RotateCcw, KeyRound, ShieldOff, Ban
} from 'lucide-react';

const th = { textAlign: 'left', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-dim)', padding: '0.5rem 0.6rem', borderBottom: '1px solid var(--border-color)', whiteSpace: 'nowrap' };
const td = { textAlign: 'left', fontSize: '0.8rem', padding: '0.55rem 0.6rem', borderBottom: '1px solid var(--border-color)', verticalAlign: 'middle' };
const card = { padding: '1.15rem' };
const h3 = { fontSize: '1rem', fontWeight: 800, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' };
const muted = { color: 'var(--text-muted)', fontSize: '0.78rem' };
const fmt = (iso) => iso ? new Date(iso).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '';

const STATUS_BADGE = { active: 'badge-lime', pending: 'badge-amber', rejected: 'badge-coral', suspended: 'badge-amber', banned: 'badge-coral' };
const Status = ({ s }) => <span className={`badge ${STATUS_BADGE[s] || 'badge-muted'}`} style={{ fontSize: '0.65rem' }}>{s}</span>;
const Role = ({ r }) => <span className={`badge ${r === 'admin' ? 'badge-coral' : r === 'mentor' ? 'badge-violet' : 'badge-muted'}`} style={{ fontSize: '0.65rem' }}>{r}</span>;
const Empty = ({ children }) => <div style={{ ...muted, padding: '1.25rem', textAlign: 'center' }}>{children}</div>;
const Table = ({ head, children }) => (
  <div style={{ overflowX: 'auto' }}>
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead><tr>{head.map(h => <th key={h} style={th}>{h}</th>)}</tr></thead>
      <tbody>{children}</tbody>
    </table>
  </div>
);

// ---------------------------------------------------------------- Dashboard
const Dashboard = ({ go }) => {
  const { auth, data } = useApp();
  const live = auth.users.filter(u => !u.deleted);
  const pending = live.filter(u => u.status === 'pending').length;
  const openReports = data.reports.filter(r => r.status === 'Pending Action').length;
  const unanswered = data.posts.filter(p => p.answers.length === 0).length;
  const pendingPapers = data.pastPapers.filter(p => p.status === 'pending').length;
  const mentorReq = auth.mentorRequests.filter(r => r.status === 'pending').length;
  const unassigned = live.filter(u => u.role === 'student' && u.status === 'active' && !auth.assignments.some(a => a.menteeId === u.id)).length;
  const tiles = [
    { label: 'Pending sign-ups', value: pending, tab: 'signups', hot: pending > 0 },
    { label: 'Open reports', value: openReports, tab: 'reports', hot: openReports > 0 },
    { label: 'Papers to review', value: pendingPapers, tab: 'content', hot: pendingPapers > 0 },
    { label: 'Mentor requests', value: mentorReq, tab: 'mentors', hot: mentorReq > 0 },
    { label: 'Active users', value: live.filter(u => u.status === 'active').length, tab: 'users' },
    { label: 'Mentors', value: live.filter(u => u.role === 'mentor').length, tab: 'mentors' },
    { label: 'Students without a Mentor', value: unassigned, tab: 'mentors' },
    { label: 'Unanswered queries', value: unanswered, tab: 'content' }
  ];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: '0.85rem' }}>
      {tiles.map(t => (
        <div key={t.label} className="clean-card clean-card-hover" onClick={() => go(t.tab)} style={{ ...card, cursor: 'pointer', borderColor: t.hot ? 'var(--accent-amber)' : undefined }}>
          <div style={{ fontSize: '1.9rem', fontWeight: 800, color: t.hot ? 'var(--accent-amber)' : 'var(--text-main)' }}>{t.value}</div>
          <div style={muted}>{t.label}</div>
        </div>
      ))}
    </div>
  );
};

// ---------------------------------------------------------------- Sign-ups
const SignUps = () => {
  const { auth, approveUser, rejectUser, requestMoreInfo, data } = useApp();
  const [sel, setSel] = useState([]);
  const [reason, setReason] = useState({});
  const pending = auth.users.filter(u => u.status === 'pending' && !u.deleted);
  const toggle = (id) => setSel(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  const bulk = (fn) => { sel.forEach(id => fn(id)); setSel([]); };
  return (
    <div className="clean-card" style={card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        <h3 style={h3}><UserCheck size={18} color="var(--accent-lime)" /> Pending sign-ups ({pending.length})</h3>
        {sel.length > 0 && (
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            <button className="btn btn-lime btn-sm" onClick={() => bulk(id => approveUser(id, true))}><Check size={14} /> Approve {sel.length}</button>
            <button className="btn btn-danger btn-sm" onClick={() => bulk(id => rejectUser(id, 'Not eligible', true))}><X size={14} /> Reject {sel.length}</button>
          </div>
        )}
      </div>
      {pending.length === 0 ? <Empty>No sign-ups waiting.</Empty> : (
        <Table head={['', 'Name', 'Email', 'Programme', 'Modules', 'Submitted', 'Decision']}>
          {pending.map(u => (
            <tr key={u.id}>
              <td style={td}><input type="checkbox" checked={sel.includes(u.id)} onChange={() => toggle(u.id)} /></td>
              <td style={{ ...td, fontWeight: 700 }}>{u.name}{u.infoRequest && <div style={{ ...muted, fontSize: '0.68rem' }}>Info requested</div>}</td>
              <td style={td}>{u.email}</td>
              <td style={td}>{u.programme}, {u.year}</td>
              <td style={td}>{(u.modules || []).map(m => data.modules.find(x => x.id === m)?.code || m).join(', ') || '-'}</td>
              <td style={td}>{fmt(u.createdAt)}</td>
              <td style={td}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', minWidth: 190 }}>
                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    <button className="btn btn-lime btn-sm" onClick={() => approveUser(u.id)}>Approve</button>
                    <button className="btn btn-danger btn-sm" onClick={() => rejectUser(u.id, reason[u.id])}>Reject</button>
                  </div>
                  <input className="input-field" placeholder="Reason or question" value={reason[u.id] || ''} onChange={e => setReason(r => ({ ...r, [u.id]: e.target.value }))} style={{ height: 30, fontSize: '0.75rem' }} />
                  <button className="btn btn-secondary btn-sm" disabled={!reason[u.id]} onClick={() => requestMoreInfo(u.id, reason[u.id])}>Ask info</button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}
    </div>
  );
};

// ---------------------------------------------------------------- Users
const UsersTab = () => {
  const { auth, sessionUser, setUserStatus, deleteUser, restoreUser, setUserRole, adminResetPassword, updateProfile } = useApp();
  const [q, setQ] = useState('');
  const [roleF, setRoleF] = useState('all');
  const [statusF, setStatusF] = useState('all');
  const [edit, setEdit] = useState(null);
  const list = auth.users.filter(u =>
    (roleF === 'all' || u.role === roleF) &&
    (statusF === 'all' || (statusF === 'deleted' ? u.deleted : (u.status === statusF && !u.deleted))) &&
    (u.name + u.email).toLowerCase().includes(q.toLowerCase())
  );
  const csv = () => {
    const rows = [['name', 'email', 'role', 'status', 'year', 'karma'], ...list.map(u => [u.name, u.email, u.role, u.status, u.year, u.karma])];
    const blob = new Blob([rows.map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'fellow-users.csv'; a.click();
  };
  return (
    <div className="clean-card" style={card}>
      <h3 style={h3}><Users size={18} color="var(--accent-lime)" /> Users ({list.length})</h3>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
        <div style={{ position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: 9, color: 'var(--text-dim)' }} />
          <input className="input-field" placeholder="Search name or email" value={q} onChange={e => setQ(e.target.value)} style={{ paddingLeft: '2rem', height: 32, fontSize: '0.8rem' }} />
        </div>
        <select className="input-field" value={roleF} onChange={e => setRoleF(e.target.value)} style={{ height: 32, width: 130, fontSize: '0.8rem' }}>
          {['all', 'admin', 'mentor', 'student'].map(r => <option key={r} value={r}>{r === 'all' ? 'All roles' : r}</option>)}
        </select>
        <select className="input-field" value={statusF} onChange={e => setStatusF(e.target.value)} style={{ height: 32, width: 140, fontSize: '0.8rem' }}>
          {['all', 'active', 'pending', 'rejected', 'suspended', 'banned', 'deleted'].map(r => <option key={r} value={r}>{r === 'all' ? 'All statuses' : r}</option>)}
        </select>
        <button className="btn btn-secondary btn-sm" onClick={csv}>Export CSV</button>
      </div>
      <Table head={['Name', 'Email', 'Role', 'Status', 'Karma', 'Strikes', 'Actions']}>
        {list.map(u => {
          const me = u.id === sessionUser.id;
          return (
            <tr key={u.id} style={{ opacity: u.deleted ? 0.5 : 1 }}>
              <td style={{ ...td, fontWeight: 700 }}>{u.name}{me && <span style={muted}> (you)</span>}</td>
              <td style={td}>{u.email}</td>
              <td style={td}>
                {u.deleted || me ? <Role r={u.role} /> : (
                  <select className="input-field" value={u.role} onChange={e => setUserRole(u.id, e.target.value)} style={{ height: 28, fontSize: '0.75rem', width: 100 }}>
                    <option value="student">student</option><option value="mentor">mentor</option><option value="admin">admin</option>
                  </select>
                )}
              </td>
              <td style={td}>{u.deleted ? <span className="badge badge-muted">deleted</span> : <Status s={u.status} />}</td>
              <td style={td}>{u.karma}</td>
              <td style={td}>{u.strikes || 0}</td>
              <td style={td}>
                <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                  {u.deleted ? (
                    <button className="btn btn-secondary btn-sm" onClick={() => restoreUser(u.id)}><RotateCcw size={13} /> Restore</button>
                  ) : (
                    <>
                      <button className="btn btn-secondary btn-sm" onClick={() => setEdit(u)}>Edit</button>
                      {u.status === 'active' && !me && <button className="btn btn-secondary btn-sm" title="Suspend" onClick={() => setUserStatus(u.id, 'suspended')}><ShieldOff size={13} /></button>}
                      {u.status === 'active' && !me && <button className="btn btn-secondary btn-sm" title="Ban" onClick={() => setUserStatus(u.id, 'banned')}><Ban size={13} /></button>}
                      {(u.status === 'suspended' || u.status === 'banned') && <button className="btn btn-lime btn-sm" onClick={() => setUserStatus(u.id, 'active')}>Reinstate</button>}
                      {!me && <button className="btn btn-danger btn-sm" title="Delete" onClick={() => window.confirm(`Delete ${u.name}? You can restore for 30 days.`) && deleteUser(u.id)}><Trash2 size={13} /></button>}
                    </>
                  )}
                </div>
              </td>
            </tr>
          );
        })}
      </Table>
      {edit && <EditUser user={edit} onClose={() => setEdit(null)} save={(f) => { updateProfile(edit.id, f); setEdit(null); }} reset={(pw) => adminResetPassword(edit.id, pw)} />}
    </div>
  );
};

const EditUser = ({ user, onClose, save, reset }) => {
  const [f, setF] = useState({ name: user.name, email: user.email, programme: user.programme, year: user.year, campus: user.campus, bio: user.bio || '' });
  const [pw, setPw] = useState('');
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const lab = { fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: 3 };
  return (
    <ModalBackdrop label="Edit user" onClose={onClose}>
      <div className="glass-panel modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: 480, padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Edit {user.name}</h2>
        {['name', 'email', 'programme', 'year', 'campus'].map(k => (
          <div key={k}><label style={lab}>{k[0].toUpperCase() + k.slice(1)}</label><input className="input-field" value={f[k]} onChange={e => set(k, e.target.value)} /></div>
        ))}
        <div><label style={lab}>Bio</label><textarea className="input-field" rows={3} value={f.bio} onChange={e => set('bio', e.target.value)} /></div>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <input className="input-field" type="text" placeholder="New password (8+)" value={pw} onChange={e => setPw(e.target.value)} />
          <button className="btn btn-secondary btn-sm" onClick={() => { reset(pw); setPw(''); }}><KeyRound size={13} /> Reset</button>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
          <button className="btn btn-secondary btn-sm" onClick={onClose}>Cancel</button>
          <button className="btn btn-lime btn-sm" onClick={() => save(f)}>Save</button>
        </div>
      </div>
    </ModalBackdrop>
  );
};

// ---------------------------------------------------------------- Mentors
const MentorsTab = () => {
  const { auth, data, setUserRole, setMentorModules, assignMentor, unassignMentee, resolveMentorRequest, userById } = useApp();
  const live = auth.users.filter(u => !u.deleted && u.status === 'active');
  const mentors = live.filter(u => u.role === 'mentor');
  const students = live.filter(u => u.role === 'student');
  const [promote, setPromote] = useState('');
  const [reqMentor, setReqMentor] = useState({});
  const load = (id) => auth.assignments.filter(a => a.mentorId === id).length;
  const openReq = auth.mentorRequests.filter(r => r.status === 'pending');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {openReq.length > 0 && (
        <div className="clean-card" style={{ ...card, borderColor: 'var(--accent-amber)' }}>
          <h3 style={h3}>Mentor requests ({openReq.length})</h3>
          <Table head={['Student', 'Note', 'Requested', 'Decision']}>
            {openReq.map(r => (
              <tr key={r.id}>
                <td style={{ ...td, fontWeight: 700 }}>{userById(r.studentId)?.name}</td>
                <td style={td}>{r.note || '-'}</td>
                <td style={td}>{fmt(r.createdAt)}</td>
                <td style={td}>
                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    <select className="input-field" style={{ height: 30, fontSize: '0.75rem', width: 150 }} value={reqMentor[r.id] || ''} onChange={e => setReqMentor(m => ({ ...m, [r.id]: e.target.value }))}>
                      <option value="">Choose mentor</option>
                      {mentors.map(m => <option key={m.id} value={m.id}>{m.name} ({load(m.id)})</option>)}
                    </select>
                    <button className="btn btn-lime btn-sm" onClick={() => resolveMentorRequest(r.id, true, reqMentor[r.id])}>Accept</button>
                    <button className="btn btn-secondary btn-sm" onClick={() => resolveMentorRequest(r.id, false)}>Decline</button>
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        </div>
      )}

      <div className="clean-card" style={card}>
        <h3 style={h3}><GraduationCap size={18} color="var(--accent-lime)" /> Mentors ({mentors.length})</h3>
        <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.85rem' }}>
          <select className="input-field" value={promote} onChange={e => setPromote(e.target.value)} style={{ height: 32, fontSize: '0.8rem', maxWidth: 260 }}>
            <option value="">Promote a student to Mentor...</option>
            {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.year}, karma {s.karma})</option>)}
          </select>
          <button className="btn btn-lime btn-sm" disabled={!promote} onClick={() => { setUserRole(promote, 'mentor'); setPromote(''); }}>Promote</button>
        </div>
        <Table head={['Mentor', 'Modules covered', 'Mentees', 'Karma', '']}>
          {mentors.map(m => (
            <tr key={m.id}>
              <td style={{ ...td, fontWeight: 700 }}>{m.name}<div style={muted}>{m.year}</div></td>
              <td style={td}>
                <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                  {data.modules.map(mod => {
                    const on = (m.modules || []).includes(mod.id);
                    return <button key={mod.id} onClick={() => setMentorModules(m.id, on ? m.modules.filter(x => x !== mod.id) : [...(m.modules || []), mod.id])}
                      style={{ fontSize: '0.68rem', padding: '0.15rem 0.5rem', borderRadius: 'var(--radius-full)', cursor: 'pointer', border: '1px solid', borderColor: on ? 'var(--accent-lime)' : 'var(--border-color)', background: on ? 'var(--accent-lime)' : 'transparent', color: on ? '#fff' : 'var(--text-muted)' }}>{mod.code}</button>;
                  })}
                </div>
              </td>
              <td style={td}>{load(m.id)}</td>
              <td style={td}>{m.karma}</td>
              <td style={td}><button className="btn btn-secondary btn-sm" onClick={() => setUserRole(m.id, 'student')}>Remove role</button></td>
            </tr>
          ))}
        </Table>
        {mentors.length === 0 && <Empty>No Mentors yet.</Empty>}
      </div>

      <div className="clean-card" style={card}>
        <h3 style={h3}>Assign Mentees</h3>
        <Table head={['Student', 'Year', 'Mentor']}>
          {students.map(s => {
            const cur = auth.assignments.find(a => a.menteeId === s.id)?.mentorId || '';
            return (
              <tr key={s.id}>
                <td style={{ ...td, fontWeight: 700 }}>{s.name}</td>
                <td style={td}>{s.year}</td>
                <td style={td}>
                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    <select className="input-field" value={cur} onChange={e => e.target.value ? assignMentor(s.id, e.target.value) : unassignMentee(s.id)} style={{ height: 30, fontSize: '0.78rem', width: 200 }}>
                      <option value="">Unassigned</option>
                      {mentors.map(m => <option key={m.id} value={m.id}>{m.name} ({load(m.id)} mentees)</option>)}
                    </select>
                  </div>
                </td>
              </tr>
            );
          })}
        </Table>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- Content
const ContentTab = () => {
  const { data, adminDeleteContent, reviewPaper, auth, userById,showToast } = useApp();
  const [sub, setSub] = useState('queries');
  const ask = (msg) => window.prompt(msg, '') ; // null = cancelled
  const del = (kind, ids, author) => {
    const reason = ask('Reason shown to the author (optional):');
    if (reason === null) return;
    adminDeleteContent(kind, ids, reason, author);
  };
  const realAuthor = (p) => p.authorId ? userById(p.authorId)?.name : null;
  const chat = Object.entries(data.chatMessages).flatMap(([channel, msgs]) => msgs.map(m => ({ ...m, channel })));
  const pendingPapers = data.pastPapers.filter(p => p.status === 'pending');
  const tabs = [['queries', 'Queries'], ['answers', 'Answers'], ['chat', 'Chat'], ['papers', `Papers${pendingPapers.length ? ` (${pendingPapers.length} to review)` : ''}`], ['society', 'Societies']];
  const del_btn = (onClick) => <button className="btn btn-danger btn-sm" onClick={onClick}><Trash2 size={13} /> Delete</button>;
  return (
    <div className="clean-card" style={card}>
      <h3 style={h3}><Trash2 size={18} color="var(--accent-coral)" /> Content manager</h3>
      <div style={{ display: 'flex', gap: '0.35rem', marginBottom: '0.85rem', flexWrap: 'wrap' }}>
        {tabs.map(([id, l]) => <button key={id} className={`btn btn-sm ${sub === id ? 'btn-lime' : 'btn-secondary'}`} onClick={() => setSub(id)}>{l}</button>)}
      </div>

      {sub === 'queries' && <Table head={['Module', 'Title', 'Author', 'Votes', '']}>
        {data.posts.map(p => (
          <tr key={p.id}><td style={td}>{p.moduleId}</td><td style={{ ...td, fontWeight: 700 }}>{p.title}</td>
            <td style={td}>{p.author}{realAuthor(p) && p.author.startsWith('Anonymous') && <div style={{ ...muted, fontSize: '0.68rem' }}>Real author: {realAuthor(p)}</div>}</td>
            <td style={td}>{p.votes}</td><td style={td}>{del_btn(() => del('post', { id: p.id, label: p.title }, realAuthor(p) || p.author))}</td></tr>
        ))}
      </Table>}

      {sub === 'answers' && <Table head={['Query', 'Answer', 'Author', '']}>
        {data.posts.flatMap(p => p.answers.map(a => (
          <tr key={a.id}><td style={td}>{p.title}</td><td style={td}>{a.body.slice(0, 90)}{a.body.length > 90 ? '...' : ''}</td><td style={td}>{a.author}</td>
            <td style={td}>{del_btn(() => del('answer', { id: a.id, postId: p.id, label: a.body.slice(0, 40) }, a.author))}</td></tr>
        )))}
      </Table>}

      {sub === 'chat' && <Table head={['Channel', 'Message', 'Author', 'Time', '']}>
        {chat.map(m => (
          <tr key={m.id}><td style={td}>{m.channel}</td><td style={td}>{m.deletedAt?'Message deleted':messageSummary(m).slice(0, 90)}</td><td style={td}>{m.author}</td><td style={td}>{m.timestamp}</td>
            <td style={td}>{del_btn(() => del('chat', { id: m.id, channel: m.channel, label: m.deletedAt?'Deleted-message marker':messageSummary(m).slice(0,40) }, m.author))}</td></tr>
        ))}
      </Table>}

      {sub === 'papers' && <Table head={['Module', 'Title', 'Status', 'Uploaded by', '']}>
        {data.pastPapers.map(p => (
          <tr key={p.id}><td style={td}>{p.moduleId}</td><td style={{ ...td, fontWeight: 700 }}>{p.title}</td>
            <td style={td}>{p.status === 'pending' ? <span className="badge badge-amber">pending</span> : <span className="badge badge-lime">approved</span>}</td>
            <td style={td}>{userById(p.uploadedBy)?.name || 'Seed data'}</td>
            <td style={td}><div style={{ display: 'flex', gap: '0.3rem' }}>
              {p.fileId&&<button className="btn btn-secondary btn-sm" onClick={()=>downloadPaper(p).catch(e=>showToast(e.message,'error'))}>Download PDF</button>}
              {p.status === 'pending' && <><button className="btn btn-lime btn-sm" onClick={() => reviewPaper(p.id, true)}>Approve</button><button className="btn btn-secondary btn-sm" onClick={() => reviewPaper(p.id, false)}>Reject</button></>}
              {p.status !== 'pending' && del_btn(() => del('paper', { id: p.id, label: p.title }, userById(p.uploadedBy)?.name))}
            </div></td></tr>
        ))}
      </Table>}

      {sub === 'society' && <Table head={['Society', 'Type', 'Title', '']}>
        {(data.societies || []).flatMap(s => [
          ...(s.announcements || []).map(a => <tr key={a.id}><td style={td}>{s.name}</td><td style={td}>Announcement</td><td style={td}>{a.title}</td><td style={td}>{del_btn(() => del('announcement', { id: a.id, societyId: s.id, label: a.title }, a.author))}</td></tr>),
          ...(s.openPositions || []).map(a => <tr key={a.id}><td style={td}>{s.name}</td><td style={td}>Open position</td><td style={td}>{a.title}</td><td style={td}>{del_btn(() => del('position', { id: a.id, societyId: s.id, label: a.title }))}</td></tr>)
        ])}
      </Table>}

      {sub === 'banners' && <Table head={['Banner', 'Date', '']}>
        {data.carouselEvents.map(b => (
          <tr key={b.id}><td style={{ ...td, fontWeight: 700 }}>{b.title}</td><td style={td}>{b.date}</td><td style={td}>{del_btn(() => del('banner', { id: b.id, label: b.title }))}</td></tr>
        ))}
      </Table>}
    </div>
  );
};

// ---------------------------------------------------------------- Settings
const SettingsTab = () => {
  const { data, addBannedWord, removeBannedWord, saveModule, sendAnnouncement, resetDemoData } = useApp();
  const [word, setWord] = useState('');
  const [mod, setMod] = useState({ id: '', code: '', title: '', level: 'Level 4 (Year 1)', description: '', currentSemester: 'Spring 2027' });
  const [ann, setAnn] = useState({ title: '', message: '', audience: 'all' });
  const lab = { fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: 3 };
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1rem' }}>
      <div className="clean-card" style={card}>
        <h3 style={h3}><Megaphone size={18} color="var(--accent-lime)" /> Send announcement</h3>
        <form onSubmit={e => { e.preventDefault(); sendAnnouncement(ann); setAnn({ title: '', message: '', audience: 'all' }); }} style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <input className="input-field" required placeholder="Title" value={ann.title} onChange={e => setAnn({ ...ann, title: e.target.value })} />
          <textarea className="input-field" required rows={3} placeholder="Message" value={ann.message} onChange={e => setAnn({ ...ann, message: e.target.value })} />
          <select className="input-field" value={ann.audience} onChange={e => setAnn({ ...ann, audience: e.target.value })}>
            <option value="all">Everyone</option>
            <option value="role:student">All students</option>
            <option value="role:mentor">All mentors</option>
            {data.modules.map(m => <option key={m.id} value={`module:${m.id}`}>Module {m.code}</option>)}
          </select>
          <button className="btn btn-lime btn-sm" type="submit" style={{ alignSelf: 'flex-start' }}>Send</button>
        </form>
      </div>

      <div className="clean-card" style={card}>
        <h3 style={h3}>Word filter</h3>
        <label style={lab}>Banned words ({data.bannedWords.length})</label>
        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginBottom: '0.6rem' }}>
          {data.bannedWords.map(w => (
            <span key={w} className="badge badge-coral" style={{ cursor: 'pointer' }} onClick={() => removeBannedWord(w)} title="Click to remove">{w} ×</span>
          ))}
        </div>
        <form onSubmit={e => { e.preventDefault(); addBannedWord(word); setWord(''); }} style={{ display: 'flex', gap: '0.4rem' }}>
          <input className="input-field" placeholder="Add a word or phrase" value={word} onChange={e => setWord(e.target.value)} />
          <button className="btn btn-secondary btn-sm" type="submit">Add</button>
        </form>
      </div>

      <div className="clean-card" style={card}>
        <h3 style={h3}>Modules</h3>
        <div style={{ ...muted, marginBottom: '0.6rem' }}>{data.modules.map(m => m.code).join(', ')}. Use an existing code to edit it.</div>
        <form onSubmit={e => { e.preventDefault(); const c = mod.code.trim().toUpperCase(); saveModule({ ...mod, id: c, code: c }); setMod({ ...mod, code: '', title: '', description: '' }); }} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '110px 1fr', gap: '0.5rem' }}>
            <input className="input-field" required placeholder="Code" value={mod.code} onChange={e => setMod({ ...mod, code: e.target.value })} />
            <input className="input-field" required placeholder="Title" value={mod.title} onChange={e => setMod({ ...mod, title: e.target.value })} />
          </div>
          <input className="input-field" placeholder="Level" value={mod.level} onChange={e => setMod({ ...mod, level: e.target.value })} />
          <input className="input-field" placeholder="Semester" value={mod.currentSemester} onChange={e => setMod({ ...mod, currentSemester: e.target.value })} />
          <textarea className="input-field" rows={2} placeholder="Description" value={mod.description} onChange={e => setMod({ ...mod, description: e.target.value })} />
          <button className="btn btn-lime btn-sm" type="submit" style={{ alignSelf: 'flex-start' }}>Save module</button>
        </form>
      </div>

      <div className="clean-card" style={card}>
        <h3 style={h3}>Demo data</h3>
        <button className="btn btn-danger btn-sm" onClick={() => window.confirm('Reset ALL demo data (users, posts, settings)?') && (localStorage.removeItem('fellow_auth_v1'), resetDemoData(), window.location.reload())}>
          <RotateCcw size={13} /> Reset all demo data
        </button>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- Audit log
const AuditTab = () => {
  const { auth } = useApp();
  const [q, setQ] = useState('');
  const rows = auth.audit.filter(r => (r.actorName + r.action + r.detail).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="clean-card" style={card}>
      <h3 style={h3}><ScrollText size={18} color="var(--accent-lime)" /> Audit log ({rows.length})</h3>
      <input className="input-field" placeholder="Filter by person, action or text" value={q} onChange={e => setQ(e.target.value)} style={{ maxWidth: 320, height: 32, fontSize: '0.8rem', marginBottom: '0.75rem' }} />
      {rows.length === 0 ? <Empty>Nothing logged yet. Approvals, deletions and role changes appear here.</Empty> : (
        <Table head={['When', 'Who', 'Action', 'Detail']}>
          {rows.map(r => <tr key={r.id}><td style={td}>{fmt(r.at)}</td><td style={td}>{r.actorName} <Role r={r.actorRole} /></td><td style={{ ...td, fontWeight: 700 }}>{r.action}</td><td style={td}>{r.detail}</td></tr>)}
        </Table>
      )}
    </div>
  );
};

// ---------------------------------------------------------------- Console
export const AdminConsole = () => {
  const { isAdmin, auth, data } = useApp();
  const [tab, setTab] = useState('dashboard');
  const pending = auth.users.filter(u => u.status === 'pending' && !u.deleted).length;
  const reports = data.reports.filter(r => r.status === 'Pending Action').length;

  if (!isAdmin) return <div className="clean-card" style={{ padding: '2rem', textAlign: 'center' }}>Admin access only.</div>;

  const tabs = [
    ['dashboard', 'Dashboard', LayoutDashboard, 0], ['signups', 'Sign-ups', UserCheck, pending], ['users', 'Users', Users, 0],
    ['mentors', 'Mentors', GraduationCap, 0], ['faculty-contacts', 'Faculty contacts', Users, 0], ['content', 'Content', Trash2, 0], ['reports', 'Reports', Flag, reports],
    ['banners', 'Event banners', Megaphone, 0], ['roster', 'Student database', GraduationCap, 0], ['settings', 'Settings', Settings, 0], ['audit', 'Audit log', ScrollText, 0]
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
        {tabs.map(([id, l, Icon, n]) => (
          <button key={id} className={`btn btn-sm ${tab === id ? 'btn-lime' : 'btn-secondary'}`} onClick={() => setTab(id)} style={{ position: 'relative' }}>
            <Icon size={14} /> {l}
            {n > 0 && <span style={{ marginLeft: 4, background: 'var(--accent-coral)', color: '#fff', fontSize: '0.62rem', fontWeight: 800, borderRadius: 9, padding: '0 6px' }}>{n}</span>}
          </button>
        ))}
      </div>
      {tab === 'dashboard' && <Dashboard go={setTab} />}
      {tab === 'signups' && <SignUps />}
      {tab === 'users' && <UsersTab />}
      {tab === 'mentors' && <MentorsTab />}
      {tab === 'faculty-contacts' && <FacultyContactsAdmin />}
      {tab === 'content' && <ContentTab />}
      {tab === 'reports' && <ModerationPanel />}
      {tab === 'banners' && <BannerAdmin />}
      {tab === 'roster' && <RosterAdmin />}
      {tab === 'settings' && <SettingsTab />}
      {tab === 'audit' && <AuditTab />}
    </div>
  );
};
