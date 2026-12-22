import React, { createContext, useContext, useState, useEffect } from 'react';
import { initialData } from '../data/initialData';
import { withLogicUnlocked } from '../data/logicUnlocked';
import { normalizeBannerCrop } from '../utils/bannerCrop';
import { seedAuth, upgradeShowcaseStudent } from '../data/authData';
import { initialTimetable, studentForEmail, scheduleModules, withTimetableModules, validateStudents } from '../utils/timetable';
import { isCampusEmail, normalizeEmail, studentIdFromEmail, safeHttpUrl } from '../utils/campus';
import { saveFile, prettySize, removeFile, validatePdf } from '../utils/fileStore';
import { buildFacultyDirectory } from '../utils/facultyDirectory';
import { normalizeFacultyContact, validFacultyContacts, withFacultyContacts } from '../utils/facultyContacts';
import publishedFacultyContacts from '../data/facultyContacts.json';
import {hydrateChatMessages,isOwnChatMessage,deleteOwnedMessage,toggleMessageReaction,CHAT_REACTIONS,MAX_CHAT_LENGTH} from '../utils/chat';
const hydrate = savedData => {
  const data = withLogicUnlocked(savedData);
  const timetable = data.timetable || initialTimetable;
  const university = { ...data.university }; delete university.inviteCode;
  const directory = buildFacultyDirectory(timetable);
  const facultyContacts = validFacultyContacts(directory, data.facultyContacts);
  return { ...data, university, timetable, chatMessages:hydrateChatMessages(data.chatMessages||initialData.chatMessages), facultyContacts, facultyDirectory: withFacultyContacts(directory,publishedFacultyContacts,facultyContacts), modules: withTimetableModules(data.modules, timetable), eventRegistrations: data.eventRegistrations || [] };
};

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [data, setData] = useState(() => {
    const saved = localStorage.getItem('fellow_app_data');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (!parsed.carouselEvents) parsed.carouselEvents = initialData.carouselEvents;
        if (!parsed.notifications) parsed.notifications = initialData.notifications;
        if (!parsed.calendarEvents) parsed.calendarEvents = initialData.calendarEvents;
        return hydrate(parsed);
      } catch (e) {
        console.error("Failed to parse stored state, using initialData", e);
      }
    }
    return hydrate(initialData);
  });

  // ---------------------------------------------------------------------------
  // Accounts, roles & approval (front-end prototype: stored in localStorage)
  // ---------------------------------------------------------------------------
  const THIRTY_DAYS = 30 * 24 * 3600 * 1000;
  const [auth, setAuth] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('fellow_auth_v1'));
      if (saved && Array.isArray(saved.users)) {
        // Permanently drop soft-deleted users after 30 days (NFR-DATA-01)
        const users = saved.users.filter(u => !u.deleted || Date.now() - new Date(u.deletedAt).getTime() < THIRTY_DAYS).map(u => {
          const demo = seedAuth.users.find(d=>d.id===u.id);
          return upgradeShowcaseStudent(demo && /@(?:student\.)?london\.ac\.uk$/i.test(u.email) ? {...u,email:demo.email} : u);
        });
        return { ...seedAuth, ...saved, users };
      }
    } catch (e) { /* fall through */ }
    return seedAuth;
  });

  useEffect(() => {
    localStorage.setItem('fellow_auth_v1', JSON.stringify(auth));
  }, [auth]);

  const sessionUser = auth.session ? auth.users.find(u => u.id === auth.session && !u.deleted && u.status === 'active') || null : null;
  const isAdmin = sessionUser?.role === 'admin';
  const isMentor = sessionUser?.role === 'mentor';

  // Existing screens read data.currentUser and the legacy roles 'student' | 'senior' | 'moderator'.
  // Real roles are admin | mentor | student; this maps them in ONE place.
  const LEGACY_ROLE = { admin: 'moderator', mentor: 'senior', student: 'student' };
  const rankFor = (u) => (u.role !== 'student' || u.karma >= 500) ? 'Level 3: Verified Senior Mentor' : u.karma >= 200 ? 'Level 2: Module Scholar' : 'Level 1: Peer Contributor';
  const toCurrentUser = (u) => ({
    id: u.id, name: u.name, email: u.email, role: LEGACY_ROLE[u.role], appRole: u.role,
    mentorRank: rankFor(u), karma: u.karma, studyMode: u.studyMode, campus: u.campus, year: u.year,
    isVerified: true, strikes: u.strikes || 0, avatar: u.avatar
  });

  useEffect(() => {
    if (sessionUser) {
      setData(prev => ({ ...prev, currentUser: { ...toCurrentUser(sessionUser), karma: prev.currentUser.id === sessionUser.id ? prev.currentUser.karma : sessionUser.karma } }));
    }
    // eslint-disable-next-line
  }, [auth.session, sessionUser?.role, sessionUser?.name]);

  // keep the stored karma in step with what the screens award
  useEffect(() => {
    if (sessionUser && data.currentUser.id === sessionUser.id && data.currentUser.karma !== sessionUser.karma) {
      setAuth(prev => ({ ...prev, users: prev.users.map(u => u.id === sessionUser.id ? { ...u, karma: data.currentUser.karma } : u) }));
    }
    // eslint-disable-next-line
  }, [data.currentUser.karma]);

  const [activeModuleId, setActiveModuleId] = useState('CM1010');
  const [activeTab, setActiveTab] = useState('guide'); // 'guide' (Senior Guide, opens first), 'archive' (Queries/Doubts), 'papers', 'chat', 'faculty'
  const [activeView, setActiveView] = useState('module'); // 'module', 'societies', 'faculty', 'lounge', 'admin', 'mentoring', 'profile'
  
  // Theme state
  const [theme, setTheme] = useState(() => localStorage.getItem('fellow_theme') || 'light');

  // Bookmarks & Saved items (Post IDs, Paper IDs)
  const [bookmarks, setBookmarks] = useState(() => {
    const saved = localStorage.getItem('fellow_bookmarks');
    return saved ? JSON.parse(saved) : ['post-1', 'paper-cm1010-2025-oct'];
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPostId, setSelectedPostId] = useState(null);
  
  // Modals & Drawers state
  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);
  const [isCreatePostModalOpen, setIsCreatePostModalOpen] = useState(false);
  const [isFacultyRequestModalOpen, setIsFacultyRequestModalOpen] = useState(false);
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  
  const [isBookmarksDrawerOpen, setIsBookmarksDrawerOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isAIAssistantOpen, setIsAIAssistantOpen] = useState(false);
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);

  // AI Chat History
  const [aiChat, setAiChat] = useState([
    { id: 'ai-1', sender: 'ai', text: 'Hi! I am FELLOW AI Assistant. Ask me any question about your modules, exam topics, past papers, or student deadlines!' }
  ]);

  // Societies state
  const [selectedSocietyId, setSelectedSocietyId] = useState(null);
  const [isCreateSocietyPostModalOpen, setIsCreateSocietyPostModalOpen] = useState(false);
  const [isApplySocietyModalOpen, setIsApplySocietyModalOpen] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState(null);

  const [notification, setNotification] = useState(null);

  // Apply Theme Attribute to HTML Root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('fellow_theme', theme);
  }, [theme]);

  // Sync state to localStorage
  useEffect(() => {
    localStorage.setItem('fellow_app_data', JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    localStorage.setItem('fellow_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
    showToast(`Switched to ${theme === 'light' ? 'Dark' : 'Light'} Mode`, 'info');
  };

  const toggleBookmark = (id) => {
    setBookmarks(prev => {
      const exists = prev.includes(id);
      const updated = exists ? prev.filter(bId => bId !== id) : [...prev, id];
      showToast(exists ? "Removed from Saved Bookmarks" : "Saved to Bookmarks! ", exists ? "info" : "success");
      return updated;
    });
  };

  const showToast = (message, type = 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const containsProfanity = (text) => {
    if (!text) return false;
    const lower = text.toLowerCase();
    return data.bannedWords.some(word => lower.includes(word.toLowerCase()));
  };

  // ---- helpers -------------------------------------------------------------
  const uid = (p) => `${p}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const userById = (id) => auth.users.find(u => u.id === id);
  const userByName = (name) => auth.users.find(u => u.name === name && !u.deleted);

  const logAction = (action, detail) => {
    if (!sessionUser) return;
    const entry = { id: uid('log'), at: new Date().toISOString(), actorId: sessionUser.id, actorName: sessionUser.name, actorRole: sessionUser.role, action, detail };
    setAuth(prev => ({ ...prev, audit: [entry, ...(prev.audit || [])].slice(0, 500) }));
  };

  // toIds: array of user ids, or null for everyone
  const notify = (title, message, toIds = null) => {
    setData(prev => ({
      ...prev,
      notifications: [{ id: uid('n'), title, message, time: 'Just now', read: false, toIds }, ...(prev.notifications || [])]
    }));
  };

  const adminOnly = () => {
    if (!isAdmin) { showToast('Only an Admin can do that.', 'error'); return false; }
    return true;
  };
  const activeAdminCount = () => auth.users.filter(u => u.role === 'admin' && u.status === 'active' && !u.deleted).length;

  const patchUser = (id, patch) => setAuth(prev => ({ ...prev, users: prev.users.map(u => u.id === id ? { ...u, ...patch } : u) }));

  // ---- login / sign-up -----------------------------------------------------
  const login = (email, password, verified = false) => {
    if (!isCampusEmail(email)) return { ok: false, error: 'Use your Beaconhouse email (@bic.edu.pk).' };
    const u = auth.users.find(x => x.email.toLowerCase() === email.trim().toLowerCase() && !x.deleted);
    if (!u || u.password !== password) return { ok: false, error: 'Incorrect email or password.' };
    if (u.status === 'pending') return { ok: false, code: 'pending', error: 'Your account is waiting for Admin approval.' };
    if (u.status === 'rejected') return { ok: false, code: 'rejected', error: `Your sign-up was not approved. Reason: ${u.rejectReason || 'not given'}.` };
    if (u.status === 'suspended') return { ok: false, code: 'suspended', error: 'Your account is suspended. Contact the Admin.' };
    if (u.status === 'banned') return { ok: false, code: 'banned', error: 'Your account has been banned.' };
    // First check credentials without creating a session; only the OTP flow completes sign-in.
    if (!verified) return { ok: true, needsVerification: true };
    setNotification(null);
    setAuth(prev => ({ ...prev, session: u.id }));
    setData(prev => ({ ...prev, currentUser: toCurrentUser(u) }));
    setActiveView(u.role === 'admin' ? 'admin' : 'module');
    const roster = studentForEmail(data.timetable,u.email);
    const assigned = scheduleModules(data.timetable,roster?.cohortId || u.cohortId);
    setActiveModuleId(assigned[0]?.id || u.modules?.find(id=>data.modules.some(m=>m.id===id)) || data.modules[0]?.id);
    setActiveTab('guide');
    return { ok: true };
  };

  const logout = () => {
    setAuth(prev => ({ ...prev, session: null }));
    setIsNotificationsOpen(false);
    showToast('Logged out.', 'info');
  };

  const signup = ({ name, email, password, cohortId }) => {
    const mail = normalizeEmail(email);
    if (!isCampusEmail(mail)) return { ok: false, error: 'Use your Beaconhouse email (@bic.edu.pk).' };
    if (!name.trim() || password.length < 8) return { ok: false, error: 'Name and a password of at least 8 characters are required.' };
    const roster = studentForEmail(data.timetable, mail);
    const cohort = data.timetable.cohorts.find(c=>c.id===(roster?.cohortId || cohortId));
    if (!cohort) return { ok: false, error: 'Select your programme and year.' };
    const existing = auth.users.find(u => u.email.toLowerCase() === mail && !u.deleted);
    if (existing && !(existing.status === 'rejected' && !existing.reapplied)) return { ok: false, error: 'An account with this email already exists.' };
    const fresh = {
      id: uid('user'), name: roster?.name || name.trim(), email: mail, password, role: 'student', status: 'pending',
      studentId: roster?.studentId || studentIdFromEmail(mail), cohortId: cohort.id,
      programme: cohort.programme, year: cohort.year, studyMode: 'On campus', campus: 'Beaconhouse International College Karachi', bio: '',
      modules: scheduleModules(data.timetable,cohort.id).map(m=>m.id),
      karma: 0, strikes: 0, avatar: '', hideEmail: false, hideCampus: false, createdAt: new Date().toISOString()
    };
    setAuth(prev => ({
      ...prev,
      users: existing ? prev.users.map(u => u.id === existing.id ? { ...fresh, id: existing.id, reapplied: true } : u) : [...prev.users, fresh]
    }));
    const adminIds = auth.users.filter(u => u.role === 'admin').map(u => u.id);
    notify('New sign-up request', `${fresh.name} is waiting for approval.`, adminIds);
    return { ok: true };
  };

  // Approved contact information is kept separately from the timetable so
  // roster refreshes and saved-state migrations do not erase it.
  const saveFacultyContact = (id, fields) => {
    if (!adminOnly()) return {ok:false,error:'Only an Admin can edit faculty contacts.'};
    const faculty=data.facultyDirectory.find(f=>f.id===id);
    if(!faculty) return {ok:false,error:'Faculty member not found.'};
    const result=normalizeFacultyContact(fields);
    if(!result.ok)return result;
    setData(prev=>{
      const facultyContacts={...prev.facultyContacts,[id]:result.contact};
      return {...prev,facultyContacts,facultyDirectory:withFacultyContacts(buildFacultyDirectory(prev.timetable),publishedFacultyContacts,facultyContacts)};
    });
    logAction('Updated faculty contact',faculty.name);
    showToast('Faculty contact saved in this browser.','success');
    return {ok:true};
  };

  // ---- Admin: sign-up approval --------------------------------------------
  const approveUser = (id, silent) => {
    if (!adminOnly()) return;
    const u = userById(id); if (!u) return;
    patchUser(id, { status: 'active', approvedBy: sessionUser.name, approvedAt: new Date().toISOString() });
    logAction('Approved sign-up', `${u.name} (${u.email})`);
    notify('Welcome to FELLOW', 'Your account has been approved. You can log in now.', [id]);
    if (!silent) showToast(`${u.name} approved.`, 'success');
  };
  const rejectUser = (id, reason, silent) => {
    if (!adminOnly()) return;
    const u = userById(id); if (!u) return;
    patchUser(id, { status: 'rejected', rejectReason: reason || 'No reason given' });
    logAction('Rejected sign-up', `${u.name} (${u.email}) – ${reason || 'no reason'}`);
    if (!silent) showToast(`${u.name} rejected.`, 'info');
  };
  const requestMoreInfo = (id, message) => {
    if (!adminOnly()) return;
    const u = userById(id); if (!u) return;
    patchUser(id, { infoRequest: message });
    logAction('Requested more information', `${u.name}: ${message}`);
    showToast('Request recorded for the applicant.', 'info');
  };

  // ---- Admin: users --------------------------------------------------------
  const setUserStatus = (id, status) => {
    if (!adminOnly()) return;
    const u = userById(id); if (!u) return;
    if (u.role === 'admin' && status !== 'active' && activeAdminCount() <= 1) { showToast('The last active Admin cannot be suspended or banned.', 'error'); return; }
    patchUser(id, { status });
    logAction(`Set status to ${status}`, `${u.name}`);
    showToast(`${u.name} is now ${status}.`, 'info');
  };
  const deleteUser = (id) => {
    if (!adminOnly()) return;
    const u = userById(id); if (!u) return;
    if (u.id === sessionUser.id) { showToast('You cannot delete your own account.', 'error'); return; }
    if (u.role === 'admin' && activeAdminCount() <= 1) { showToast('The last Admin cannot be deleted.', 'error'); return; }
    patchUser(id, { deleted: true, deletedAt: new Date().toISOString() });
    setAuth(prev => ({ ...prev, assignments: prev.assignments.filter(a => a.menteeId !== id && a.mentorId !== id) }));
    logAction('Deleted user (restorable for 30 days)', `${u.name} (${u.email})`);
    showToast(`${u.name} deleted. Restorable for 30 days.`, 'info');
  };
  const restoreUser = (id) => {
    if (!adminOnly()) return;
    const u = userById(id); if (!u) return;
    patchUser(id, { deleted: false, deletedAt: null });
    logAction('Restored user', u.name);
    showToast(`${u.name} restored.`, 'success');
  };
  const setUserRole = (id, role) => {
    if (!adminOnly()) return;
    const u = userById(id); if (!u || u.role === role) return;
    if (u.role === 'admin' && activeAdminCount() <= 1) { showToast('There must be at least one Admin.', 'error'); return; }
    patchUser(id, { role });
    if (role !== 'mentor') setAuth(prev => ({ ...prev, assignments: prev.assignments.filter(a => a.mentorId !== id) }));
    if (role === 'admin') setAuth(prev => ({ ...prev, assignments: prev.assignments.filter(a => a.menteeId !== id) }));
    logAction(`Role changed to ${role}`, `${u.name} (was ${u.role})`);
    notify('Your role changed', `You are now a ${role}.`, [id]);
    showToast(`${u.name} is now a ${role}.`, 'success');
  };
  const setMentorModules = (id, modules) => {
    if (!adminOnly()) return;
    patchUser(id, { modules });
    logAction('Updated mentor modules', `${userById(id)?.name}: ${modules.join(', ') || 'none'}`);
  };
  const adminResetPassword = (id, newPassword) => {
    if (!adminOnly()) return;
    if (newPassword.length < 8) { showToast('Password must be at least 8 characters.', 'error'); return; }
    patchUser(id, { password: newPassword });
    logAction('Reset password', userById(id)?.name || id);
    showToast('Password reset.', 'success');
  };

  // ---- Mentors & mentees ---------------------------------------------------
  const assignMentor = (menteeId, mentorId) => {
    if (!adminOnly()) return;
    const mentee = userById(menteeId), mentor = userById(mentorId);
    if (!mentee || !mentor || mentor.role !== 'mentor') { showToast('Pick a valid Mentor.', 'error'); return; }
    setAuth(prev => ({ ...prev, assignments: [...prev.assignments.filter(a => a.menteeId !== menteeId), { menteeId, mentorId }] }));
    logAction('Assigned mentor', `${mentee.name} -> ${mentor.name}`);
    notify('Mentor assigned', `${mentor.name} is now your Mentor.`, [menteeId]);
    notify('New Mentee', `${mentee.name} was assigned to you.`, [mentorId]);
    showToast(`${mentee.name} assigned to ${mentor.name}.`, 'success');
  };
  const unassignMentee = (menteeId) => {
    if (!adminOnly()) return;
    setAuth(prev => ({ ...prev, assignments: prev.assignments.filter(a => a.menteeId !== menteeId) }));
    logAction('Removed mentor assignment', userById(menteeId)?.name || menteeId);
    showToast('Assignment removed.', 'info');
  };
  const requestMentor = (note) => {
    if (!sessionUser) return;
    if (auth.mentorRequests.some(r => r.studentId === sessionUser.id && r.status === 'pending')) { showToast('You already have a pending request.', 'info'); return; }
    setAuth(prev => ({ ...prev, mentorRequests: [{ id: uid('mreq'), studentId: sessionUser.id, note, status: 'pending', createdAt: new Date().toISOString() }, ...prev.mentorRequests] }));
    notify('Mentor request', `${sessionUser.name} asked for a Mentor.`, auth.users.filter(u => u.role === 'admin').map(u => u.id));
    showToast('Request sent to the Admin.', 'success');
  };
  const resolveMentorRequest = (reqId, accept, mentorId) => {
    if (!adminOnly()) return;
    const r = auth.mentorRequests.find(x => x.id === reqId); if (!r) return;
    if (accept) {
      if (!mentorId) { showToast('Choose a Mentor first.', 'error'); return; }
      assignMentor(r.studentId, mentorId);
    } else {
      notify('Mentor request declined', 'The Admin could not assign a Mentor right now.', [r.studentId]);
    }
    setAuth(prev => ({ ...prev, mentorRequests: prev.mentorRequests.map(x => x.id === reqId ? { ...x, status: accept ? 'accepted' : 'declined' } : x) }));
    logAction(accept ? 'Accepted mentor request' : 'Declined mentor request', userById(r.studentId)?.name || '');
  };
  const myMentor = sessionUser ? userById(auth.assignments.find(a => a.menteeId === sessionUser.id)?.mentorId) : null;
  const myMentees = sessionUser ? auth.assignments.filter(a => a.mentorId === sessionUser.id).map(a => userById(a.menteeId)).filter(Boolean) : [];

  // ---- Profiles ------------------------------------------------------------
  const updateProfile = (id, fields) => {
    const self = sessionUser?.id === id;
    if (!self && !isAdmin) { showToast('You can only edit your own profile.', 'error'); return false; }
    const allowedSelf = ['avatar', 'bio', 'studyMode', 'campus', 'hideEmail', 'hideCampus'];
    if (isAdmin && fields.email!==undefined && (!isCampusEmail(fields.email) || auth.users.some(u=>u.id!==id&&!u.deleted&&normalizeEmail(u.email)===normalizeEmail(fields.email)))) {
      showToast('Enter a unique Beaconhouse email (@bic.edu.pk).','error'); return false;
    }
    const patch = {};
    Object.keys(fields).forEach(k => {
      if (isAdmin || allowedSelf.includes(k)) patch[k] = k==='email'?normalizeEmail(fields[k]):fields[k];
    });
    patchUser(id, patch);
    if (!isAdmin || !self) logAction('Edited profile', userById(id)?.name || id);
    showToast('Profile saved.', 'success');
    return true;
  };
  const changeOwnPassword = (oldPw, newPw) => {
    if (!sessionUser || sessionUser.password !== oldPw) return { ok: false, error: 'Current password is wrong.' };
    if (newPw.length < 8) return { ok: false, error: 'New password must be at least 8 characters.' };
    patchUser(sessionUser.id, { password: newPw });
    return { ok: true };
  };

  // ---- Admin: content & settings ------------------------------------------
  const adminDeleteContent = (kind, ids, reason, authorName) => {
    if (!adminOnly()) return;
    if (kind==='chat') { const m=data.chatMessages[ids.channel]?.find(x=>x.id===ids.id); if(m?.attachment?.id)removeFile(m.attachment.id).catch(()=>{}); }
    if (kind==='paper') { const p=data.pastPapers.find(x=>x.id===ids.id); if(p?.fileId) removeFile(p.fileId).catch(()=>{}); }
    if (kind==='banner') { const b=data.carouselEvents.find(x=>x.id===ids.id); if(b?.imageId) removeFile(b.imageId).catch(()=>{}); }
    setData(prev => {
      if (kind === 'post') return { ...prev, posts: prev.posts.filter(p => p.id !== ids.id) };
      if (kind === 'answer') return { ...prev, posts: prev.posts.map(p => p.id === ids.postId ? { ...p, answers: p.answers.filter(a => a.id !== ids.id) } : p) };
      if (kind === 'chat') return { ...prev, chatMessages: { ...prev.chatMessages, [ids.channel]: (prev.chatMessages[ids.channel] || []).filter(m => m.id !== ids.id) } };
      if (kind === 'paper') return { ...prev, pastPapers: prev.pastPapers.filter(p => p.id !== ids.id) };
      if (kind === 'announcement') return { ...prev, societies: prev.societies.map(s => s.id === ids.societyId ? { ...s, announcements: (s.announcements || []).filter(a => a.id !== ids.id) } : s) };
      if (kind === 'position') return { ...prev, societies: prev.societies.map(s => s.id === ids.societyId ? { ...s, openPositions: (s.openPositions || []).filter(a => a.id !== ids.id) } : s) };
      if (kind === 'banner') return { ...prev, carouselEvents: prev.carouselEvents.filter(b => b.id !== ids.id) };
      return prev;
    });
    logAction(`Deleted ${kind}`, `${ids.label || ids.id}${reason ? ' – ' + reason : ''}`);
    const author = authorName && userByName(authorName);
    if (author && author.id !== sessionUser.id) notify('Your content was removed', reason || 'Removed by an Admin.', [author.id]);
    showToast('Deleted.', 'info');
  };
  const reviewPaper = (paperId, approve) => {
    if (!adminOnly()) return;
    const paper = data.pastPapers.find(p => p.id === paperId); if (!paper) return;
    if (approve) {
      setData(prev => ({ ...prev, pastPapers: prev.pastPapers.map(p => p.id === paperId ? { ...p, status: 'approved' } : p) }));
      logAction('Approved paper', paper.title);
    } else {
      if (paper.fileId) removeFile(paper.fileId).catch(()=>{});
      setData(prev => ({ ...prev, pastPapers: prev.pastPapers.filter(p => p.id !== paperId) }));
      logAction('Rejected paper', paper.title);
    }
    if (paper.uploadedBy) notify(approve ? 'Paper approved' : 'Paper rejected', paper.title, [paper.uploadedBy]);
    showToast(approve ? 'Paper approved.' : 'Paper rejected.', approve ? 'success' : 'info');
  };
  const addBannedWord = (w) => {
    if (!adminOnly() || !w.trim()) return;
    setData(prev => prev.bannedWords.includes(w.trim()) ? prev : ({ ...prev, bannedWords: [...prev.bannedWords, w.trim()] }));
    logAction('Added banned word', w.trim());
  };
  const removeBannedWord = (w) => {
    if (!adminOnly()) return;
    setData(prev => ({ ...prev, bannedWords: prev.bannedWords.filter(x => x !== w) }));
    logAction('Removed banned word', w);
  };
  const saveModule = (mod) => {
    if (!adminOnly()) return;
    setData(prev => {
      const exists = prev.modules.some(m => m.id === mod.id);
      const modules = exists ? prev.modules.map(m => m.id === mod.id ? { ...m, ...mod } : m) : [...prev.modules, {
        activeStudents: 0, mentorsCount: 0, guide: { author: '', updated: '', overview: '', examStructure: '', pitfalls: [], recommendedResources: [] }, ...mod
      }];
      return { ...prev, modules };
    });
    logAction('Saved module', mod.code);
    showToast(`Module ${mod.code} saved.`, 'success');
  };
  const importStudentRoster = rows => {
    if (!adminOnly()) return false;
    const students = validateStudents(rows, data.timetable.cohorts);
    if (!students.length) throw new Error('No student records found. Enter students in the workbook first.');
    // Merge by email; explicitly reject ID collisions with existing roster rows.
    const emails = new Set(students.map(s=>s.email));
    const merged = validateStudents([...data.timetable.students.filter(s=>!emails.has(s.email)),...students], data.timetable.cohorts);
    setData(prev=>({...prev,timetable:{...prev.timetable,students:merged}}));
    setAuth(prev=>({...prev,users:prev.users.map(u=>{
      const row=merged.find(r=>r.email===normalizeEmail(u.email));
      if (!row || u.role==='admin') return u;
      const c=data.timetable.cohorts.find(x=>x.id===row.cohortId);
      return {...u,studentId:row.studentId,cohortId:c.id,programme:c.programme,year:c.year,modules:scheduleModules(data.timetable,c.id).map(m=>m.id)};
    })}));
    logAction('Imported student roster',students.length+' student records');
    showToast(students.length+' student records imported.', 'success');
    return true;
  };
  const assignCohort = (userId,cohortId) => {
    if (!adminOnly()) return false;
    const c=data.timetable.cohorts.find(x=>x.id===cohortId),u=userById(userId);
    if (!c || !u || u.role==='admin') return false;
    patchUser(userId,{cohortId:c.id,programme:c.programme,year:c.year,modules:scheduleModules(data.timetable,c.id).map(m=>m.id)});
    setData(prev=>({...prev,timetable:{...prev.timetable,students:prev.timetable.students.map(r=>r.email===normalizeEmail(u.email)?{...r,cohortId}:r)}}));
    logAction('Assigned student cohort',u.name+' → '+c.id); showToast('Timetable assigned.','success'); return true;
  };
  const addBanner = async (b, imageFile, editingId) => {
    if (!adminOnly()) return false;
    const title=b.title.trim(), details=b.details.trim(), description=b.description.trim();
    if (!title || !description || !details) throw new Error('Enter a title, summary and event details.');
    if (b.registrationMode==='external' && !safeHttpUrl(b.registrationUrl)) throw new Error('Enter a valid HTTP or HTTPS registration form URL.');
    const old=data.carouselEvents.find(x=>x.id===editingId);
    let imageId=old?.imageId || '', image=old?.image || '';
    if (imageFile) {
      if (!['image/png','image/jpeg','image/webp','image/gif'].includes(imageFile.type) || imageFile.size>5*1024*1024) throw new Error('Choose a JPG, PNG, WebP or GIF image up to 5 MB.');
      imageId=uid('banner-image'); await saveFile(imageId,imageFile); image='';
      if (old?.imageId) removeFile(old.imageId).catch(()=>{});
    }
    const banner={...b,id:editingId||uid('evt'),title,description,details,imageId,image,imageCrop:b.imageCrop?normalizeBannerCrop(b.imageCrop):null,registrationUrl:b.registrationMode==='external'?safeHttpUrl(b.registrationUrl):'',linkText:b.actionType||'Register'};
    setData(prev=>({...prev,carouselEvents:editingId?prev.carouselEvents.map(x=>x.id===editingId?banner:x):[banner,...prev.carouselEvents]}));
    logAction(editingId?'Updated banner':'Added banner', title);
    showToast('Banner saved.', 'success'); return true;
  };
  const registerEvent = (eventId, statement='') => {
    const event=data.carouselEvents.find(e=>e.id===eventId);
    if (!sessionUser || !event || event.registrationMode!=='internal' || !event.registrationsOpen) return {ok:false,error:'Registration is closed.'};
    if (data.eventRegistrations.some(r=>r.eventId===eventId && r.userId===sessionUser.id)) return {ok:false,error:'You have already registered.'};
    const entry={id:uid('reg'),eventId,eventTitle:event.title,action:event.actionType||'Register',userId:sessionUser.id,studentId:sessionUser.studentId||studentIdFromEmail(sessionUser.email),name:sessionUser.name,email:sessionUser.email,programme:sessionUser.programme,year:sessionUser.year,statement:String(statement).trim().slice(0,2000),registeredAt:new Date().toISOString()};
    setData(prev=>({...prev,eventRegistrations:prev.eventRegistrations.some(r=>r.eventId===eventId&&r.userId===entry.userId)?prev.eventRegistrations:[...prev.eventRegistrations,entry]}));
    showToast('Your response was recorded.', 'success'); return {ok:true};
  };
  const sendAnnouncement = ({ title, message, audience }) => {
    if (!adminOnly()) return;
    let ids = null;
    if (audience.startsWith('role:')) ids = auth.users.filter(u => u.role === audience.slice(5) && u.status === 'active').map(u => u.id);
    if (audience.startsWith('module:')) ids = auth.users.filter(u => (u.modules || []).includes(audience.slice(7)) && u.status === 'active').map(u => u.id);
    notify(title, message, ids);
    logAction('Sent announcement', `${title} -> ${audience}`);
    showToast('Announcement sent.', 'success');
  };
  const markNotificationsRead = () => {
    setData(prev => ({ ...prev, notifications: (prev.notifications || []).map(n => ({ ...n, read: true })) }));
  };
  const visibleNotifications = (data.notifications || []).filter(n => !n.toIds || (sessionUser && n.toIds.includes(sessionUser.id)));

  const votePost = (postId, direction) => {
    setData(prev => {
      const posts = prev.posts.map(post => {
        if (post.id !== postId) return post;
        let currentVote = post.userVoted || 0;
        let newVote = currentVote === direction ? 0 : direction;
        let voteDiff = newVote - currentVote;
        return { ...post, votes: post.votes + voteDiff, userVoted: newVote };
      });
      return { ...prev, posts };
    });
  };

  const voteAnswer = (postId, answerId, direction) => {
    setData(prev => {
      const posts = prev.posts.map(post => {
        if (post.id !== postId) return post;
        const answers = post.answers.map(ans => {
          if (ans.id !== answerId) return ans;
          let currentVote = ans.userVoted || 0;
          let newVote = currentVote === direction ? 0 : direction;
          let voteDiff = newVote - currentVote;
          return { ...ans, votes: ans.votes + voteDiff, userVoted: newVote };
        });
        return { ...post, answers };
      });
      return { ...prev, posts };
    });
  };

  const markAcceptedAnswer = (postId, answerId) => {
    setData(prev => {
      const posts = prev.posts.map(post => {
        if (post.id !== postId) return post;
        const answers = post.answers.map(ans => ({
          ...ans,
          isAccepted: ans.id === answerId ? !ans.isAccepted : false
        }));
        return { ...post, answers };
      });
      return { ...prev, posts };
    });
    showToast("Solution marked as accepted answer!", "success");
  };

  const deleteAnswer = (postId, answerId) => {
    setData(prev => ({
      ...prev,
      posts: prev.posts.map(p => {
        if (p.id !== postId) return p;
        return {
          ...p,
          answers: p.answers.filter(a => a.id !== answerId)
        };
      })
    }));
    if (isAdmin) logAction('Deleted answer', `${postId}/${answerId}`);
    showToast("Answer deleted from query thread.", "info");
  };

  const deletePost = (postId) => {
    setData(prev => ({
      ...prev,
      posts: prev.posts.filter(p => p.id !== postId)
    }));
    setSelectedPostId(null);
    if (isAdmin) logAction('Deleted query', postId);
    showToast("Query deleted permanently.", "info");
  };

  const createPost = ({ title, body, category, askSenior, paperId, paperTitle, isAnonymous }) => {
    if (containsProfanity(title) || containsProfanity(body)) {
      showToast("Post contains flagged language. Please revise.", "error");
      return false;
    }

    const newPost = {
      id: `post-${Date.now()}`,
      moduleId: activeModuleId,
      title,
      body,
      authorId: data.currentUser.id,
      author: isAnonymous ? "Anonymous Student" : data.currentUser.name,
      authorRole: isAnonymous ? "student" : data.currentUser.role,
      authorAvatar: isAnonymous 
        ? "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80"
        : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80",
      createdAt: "Just now",
      semester: data.modules.find(m => m.id === activeModuleId)?.currentSemester || "Spring 2026",
      category,
      votes: 1,
      userVoted: 1,
      askSenior: Boolean(askSenior),
      paperId: paperId || null,
      paperTitle: paperTitle || null,
      answers: []
    };

    setData(prev => ({
      ...prev,
      posts: [newPost, ...prev.posts],
      currentUser: { ...prev.currentUser, karma: prev.currentUser.karma + 5 }
    }));

    showToast("Query published directly into Queries / Doubts! +5 Karma", "success");
    setIsCreatePostModalOpen(false);
    return true;
  };

  // Convert a Live Chat Message directly into an Archived Query
  const convertChatToQuery = (chatMessageText) => {
    return createPost({
      title: chatMessageText.length > 60 ? chatMessageText.substring(0, 60) + '...' : chatMessageText,
      body: chatMessageText,
      category: 'Q&A',
      askSenior: true
    });
  };

  const createAnswer = (postId, body) => {
    if (containsProfanity(body)) {
      showToast("Answer contains flagged language. Please revise.", "error");
      return false;
    }

    const newAnswer = {
      id: `ans-${Date.now()}`,
      author: data.currentUser.name,
      authorRole: data.currentUser.role,
      authorBadge: data.currentUser.role === 'senior' ? "Senior Mentor" : "Student",
      authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80",
      body,
      createdAt: "Just now",
      votes: 1,
      userVoted: 1,
      isAccepted: false
    };

    setData(prev => ({
      ...prev,
      posts: prev.posts.map(p => p.id === postId ? { ...p, answers: [...p.answers, newAnswer] } : p),
      currentUser: { ...prev.currentUser, karma: prev.currentUser.karma + 10 }
    }));

    showToast("Answer posted! +10 Karma", "success");
    return true;
  };

  const validChatChannel=key=>key==='GENERAL_LOUNGE'||data.modules.some(m=>m.id===key);
  const sendChatMessage = (channelKey, text, attachmentType = null, attachmentName = null, attachment = null, replyToId = null) => {
    if (!sessionUser || !validChatChannel(channelKey)) return false;
    const messageText=String(text||'').trim();
    if (!messageText && !attachmentName && !attachment) return false;
    if (messageText.length>MAX_CHAT_LENGTH) {showToast('Message is too long.','error');return false;}
    if (containsProfanity(messageText)) {
      showToast("Message blocked: Contains flagged words.", "error");
      return false;
    }
    let attachmentText = "";
    if (!attachment && attachmentType === 'image') attachmentText = ` [Attached Image: ${attachmentName}]`;
    if (!attachment && attachmentType === 'pdf') attachmentText = ` [Attached PDF: ${attachmentName}]`;
    const createdAt=new Date().toISOString();
    const target=(data.chatMessages[channelKey]||[]).find(m=>m.id===replyToId&&!m.deletedAt);
    const newMessage = {
      id: uid('c'), authorId:sessionUser.id, author:sessionUser.name,
      authorAvatar:sessionUser.avatar||'', authorRole:LEGACY_ROLE[sessionUser.role],
      text: messageText + attachmentText,
      ...(attachment ? { attachment } : {}),
      ...(target?{replyToId:target.id}:{}),
      createdAt, timestamp:new Date(createdAt).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}), reactions:[]
    };
    setData(prev => ({
      ...prev,
      chatMessages: {...prev.chatMessages,[channelKey]:[...(prev.chatMessages[channelKey]||[]),newMessage]}
    }));
    return true;
  };

  const deleteChatMessage=(channelKey,id)=>{
    const message=data.chatMessages[channelKey]?.find(m=>m.id===id);
    if(!sessionUser||!isOwnChatMessage(message,sessionUser.id)||message.deletedAt){showToast('You can only delete your own messages.','error');return false;}
    const deletedAt=new Date().toISOString();
    setData(prev=>({...prev,chatMessages:{...prev.chatMessages,[channelKey]:deleteOwnedMessage(prev.chatMessages[channelKey]||[],id,sessionUser.id,deletedAt)}}));
    if(message.attachment?.id)removeFile(message.attachment.id).catch(()=>showToast('Message removed, but local attachment cleanup failed.','error'));
    return true;
  };

  const reactToChatMessage=(channelKey,id,emoji)=>{
    if(!sessionUser||!validChatChannel(channelKey)||!CHAT_REACTIONS.includes(emoji))return false;
    setData(prev=>({...prev,chatMessages:{...prev.chatMessages,[channelKey]:toggleMessageReaction(prev.chatMessages[channelKey]||[],id,sessionUser.id,emoji)}}));
    return true;
  };

  // FELLOW AI Assistant Chat Response Simulation
  const askFellowAI = (queryText) => {
    if (!queryText.trim()) return;

    const userMsg = { id: `ai-u-${Date.now()}`, sender: 'user', text: queryText };
    setAiChat(prev => [...prev, userMsg]);

    setTimeout(() => {
      let aiResponseText = `Based on your request regarding "${queryText}": I found relevant exam topics in CM1010 (Matrix Inverses & Bayes Theorem) and 2 solved query threads in Queries / Doubts. Check the Past Papers tab for Oct 2025 exam solution keys!`;
      
      if (queryText.toLowerCase().includes('matrix')) {
        aiResponseText = "For 3x3 Matrix Inversion: 1) Find determinant |A|, 2) Form cofactor matrix with checkerboard signs (+ - + / - + - / + - +), 3) Transpose to adjugate matrix, 4) Multiply by 1/|A|. See the top-voted solution by Senior Mentor Alex Chen in CM1010!";
      } else if (queryText.toLowerCase().includes('hackathon')) {
        aiResponseText = "The UoL Virtual Hackathon 2026 is scheduled for Oct 12-14 with $5,000 in prizes! You can register or apply for technical mentor roles under the Societies section.";
      }

      const aiMsg = { id: `ai-res-${Date.now()}`, sender: 'ai', text: aiResponseText };
      setAiChat(prev => [...prev, aiMsg]);
    }, 600);
  };

  const addCalendarEvent = (title, date, type) => {
    const newEvt = {
      id: `cal-${Date.now()}`,
      title,
      date,
      type: type || "reminder",
      module: activeModuleId
    };

    setData(prev => ({
      ...prev,
      calendarEvents: [...prev.calendarEvents, newEvt]
    }));
    showToast(`Added "${title}" to your Student Calendar! `, "success");
  };

  const createSocietyOpportunity = (societyId, { postType, title, department, deadline, description, requirements }) => {
    if (containsProfanity(title) || containsProfanity(description)) {
      showToast("Post contains flagged language.", "error");
      return false;
    }

    setData(prev => {
      const societies = prev.societies.map(soc => {
        if (soc.id !== societyId) return soc;
        if (postType === 'position') {
          const newPos = {
            id: `pos-${Date.now()}`,
            title,
            type: "Recruitment / Open Seat",
            department: department || "General Team",
            seatsAvailable: 1,
            deadline: deadline || "Open Until Filled",
            description,
            requirements: requirements || "Open to verified UoL students."
          };
          return { ...soc, openPositions: [newPos, ...(soc.openPositions || [])] };
        } else {
          const newAnn = {
            id: `ann-${Date.now()}`,
            title,
            date: "Just now",
            author: prev.currentUser.name,
            content: description
          };
          return { ...soc, announcements: [newAnn, ...(soc.announcements || [])] };
        }
      });
      return { ...prev, societies };
    });

    showToast("Society Post published!", "success");
    setIsCreateSocietyPostModalOpen(false);
    return true;
  };

  const applySocietyPosition = (societyId, positionId, statement) => {
    showToast("Application submitted to Society Executives!", "success");
    setIsApplySocietyModalOpen(false);
  };

  const reportContent = (contentType, targetId, text, user) => {
    const newReport = {
      id: `rep-${Date.now()}`,
      contentType,
      targetId,
      targetText: text.length > 80 ? text.substring(0, 80) + '...' : text,
      reportedBy: data.currentUser.name,
      reason: "User flagged for review",
      timestamp: "Just now",
      status: "Pending Action",
      reportedUser: user || "Unknown User"
    };

    setData(prev => ({ ...prev, reports: [newReport, ...prev.reports] }));
    showToast("Report submitted to Moderator Queue.", "info");
  };

  const resolveReport = (reportId, action) => {
    if (!isAdmin) { showToast('Only an Admin can resolve reports.', 'error'); return; }
    const rep = data.reports.find(r => r.id === reportId);
    if (!rep) return;
    const offender = userByName(rep.reportedUser);

    if (action === 'strike' && offender) {
      const strikes = (offender.strikes || 0) + 1;
      patchUser(offender.id, { strikes, ...(strikes >= 3 ? { status: 'suspended' } : {}) });
      notify(strikes >= 3 ? 'Account suspended' : `Strike ${strikes} of 3`, 'Your content broke the community rules.', [offender.id]);
      if (strikes >= 3) showToast(`${offender.name} reached 3 strikes and is suspended.`, 'info');
    }
    if (action === 'warn' && offender) notify('Warning from Admin', 'Please follow the community rules.', [offender.id]);
    if (action === 'remove') {
      const target=Object.values(data.chatMessages).flat().find(m=>m.id===rep.targetId);
      if(target?.attachment?.id)removeFile(target.attachment.id).catch(()=>{});
      setData(prev => ({
        ...prev,
        posts: prev.posts.filter(p => p.id !== rep.targetId).map(p => ({ ...p, answers: p.answers.filter(a => a.id !== rep.targetId) })),
        chatMessages: Object.fromEntries(Object.entries(prev.chatMessages).map(([k, v]) => [k, v.filter(m => m.id !== rep.targetId)]))
      }));
    }
    logAction(`Report ${action}`, `${rep.contentType}: ${rep.targetText}`);
    setData(prev => ({
      ...prev,
      reports: prev.reports.map(r => r.id === reportId ? { ...r, status: action === 'dismiss' ? 'Dismissed' : `Resolved (${action})` } : r)
    }));
    showToast(`Report marked as ${action}.`, "info");
  };

  const addPastPaper = async (moduleId, { title, year, session, topics, kind, file }) => {
    if (!sessionUser || !title.trim()) throw new Error('Sign in and enter a document title.');
    await validatePdf(file);
    const id=uid('paper');
    await saveFile(id,file);
    const newPaper={id,moduleId,year,session,title:title.trim(),kind,fileId:id,fileName:file.name,fileSize:prettySize(file.size),sizeBytes:file.size,linkedPostsCount:0,uploadedBy:sessionUser.id,status:sessionUser.role==='student'?'pending':'approved',topics:topics.split(',').map(t=>t.trim()).filter(Boolean)};
    setData(prev=>({...prev,pastPapers:[newPaper,...prev.pastPapers]}));
    showToast(newPaper.status==='pending'?'PDF saved. Waiting for admin approval.':'PDF uploaded.', 'success');
    return newPaper;
  };

  const submitFacultyMentorshipRequest = (facultyId, topic, message) => {
    showToast("Faculty mentorship delivery is not configured. No message was sent.", "info");
    setIsFacultyRequestModalOpen(false);
  };

  const resetDemoData = () => {
    localStorage.removeItem('fellow_app_data');
    localStorage.removeItem('fellow_bookmarks');
    setData(hydrate(initialData));
    setBookmarks(['post-1', 'paper-cm1010-2025-oct']);
    showToast("Demo state reset to FELLOW baseline", "info");
  };

  const selectedPost = data.posts.find(p => p.id === selectedPostId);
  const activeModule = data.modules.find(m => m.id === activeModuleId);
  const selectedSociety = data.societies?.find(s => s.id === selectedSocietyId) || data.societies?.[0];

  return (
    <AppContext.Provider
      value={{
        data,
        activeModuleId,
        setActiveModuleId,
        activeTab,
        setActiveTab,
        activeView,
        setActiveView,
        theme,
        toggleTheme,
        bookmarks,
        toggleBookmark,
        searchQuery,
        setSearchQuery,
        selectedPostId,
        setSelectedPostId,
        selectedPost,
        activeModule,
        selectedSocietyId,
        setSelectedSocietyId,
        selectedSociety,
        isCreateSocietyPostModalOpen,
        setIsCreateSocietyPostModalOpen,
        isApplySocietyModalOpen,
        setIsApplySocietyModalOpen,
        selectedPosition,
        setSelectedPosition,
        isVerificationModalOpen,
        setIsVerificationModalOpen,
        isCreatePostModalOpen,
        setIsCreatePostModalOpen,
        isFacultyRequestModalOpen,
        setIsFacultyRequestModalOpen,
        selectedFaculty,
        setSelectedFaculty,
        isBookmarksDrawerOpen,
        setIsBookmarksDrawerOpen,
        isNotificationsOpen,
        setIsNotificationsOpen,
        isAIAssistantOpen,
        setIsAIAssistantOpen,
        isCalendarModalOpen,
        setIsCalendarModalOpen,
        aiChat,
        askFellowAI,
        addCalendarEvent,
        convertChatToQuery,
        deleteAnswer,
        deletePost,
        notification,
        showToast,
        auth, sessionUser, isAdmin, isMentor, myMentor, myMentees, userById, visibleNotifications,
        login, logout, signup, approveUser, rejectUser, requestMoreInfo, setUserStatus, deleteUser, restoreUser,
        setUserRole, setMentorModules, adminResetPassword, assignMentor, unassignMentee, requestMentor,
        resolveMentorRequest, updateProfile, changeOwnPassword, adminDeleteContent, reviewPaper,
        addBannedWord, removeBannedWord, saveModule, addBanner, registerEvent, importStudentRoster, assignCohort, sendAnnouncement, saveFacultyContact,
        markNotificationsRead, notify, logAction,
        votePost,
        voteAnswer,
        markAcceptedAnswer,
        createPost,
        createAnswer,
        sendChatMessage, deleteChatMessage, reactToChatMessage,
        createSocietyOpportunity,
        applySocietyPosition,
        reportContent,
        resolveReport,
        addPastPaper,
        submitFacultyMentorshipRequest,
        resetDemoData
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
