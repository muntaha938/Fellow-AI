import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../common/Avatar';
import { SearchDialog } from './SearchDialog';
import {
  Search, ChevronDown, Bell, Bookmark, Bot, Calendar, Sun, Moon, LogOut, UserCircle
} from 'lucide-react';

export const Navbar = () => {
  const {
    data, activeModuleId, setActiveModuleId, activeView, setActiveView,
    theme, toggleTheme, bookmarks, sessionUser, isAdmin, logout,
    visibleNotifications, markNotificationsRead, setIsBookmarksDrawerOpen,
    isNotificationsOpen, setIsNotificationsOpen, setIsAIAssistantOpen,
    setIsCalendarModalOpen
  } = useApp();

  const [isPersonaMenuOpen, setIsPersonaMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const notificationsRef = useRef(null);
  const accountRef = useRef(null);
  const unreadNotificationsCount = visibleNotifications.filter(n => !n.read).length;

  const closeNotifications = () => {
    if (isNotificationsOpen) markNotificationsRead();
    setIsNotificationsOpen(false);
  };
  const closeMenus = () => {
    closeNotifications();
    setIsPersonaMenuOpen(false);
  };

  useEffect(() => {
    if (!isNotificationsOpen && !isPersonaMenuOpen) return;
    const outside = event => {
      if (isNotificationsOpen && !notificationsRef.current?.contains(event.target)) closeNotifications();
      if (isPersonaMenuOpen && !accountRef.current?.contains(event.target)) setIsPersonaMenuOpen(false);
    };
    const escape = event => {
      if (event.key !== 'Escape') return;
      if (isNotificationsOpen) notificationsRef.current?.querySelector('button')?.focus({ preventScroll: true });
      if (isPersonaMenuOpen) accountRef.current?.querySelector('button')?.focus({ preventScroll: true });
      closeMenus();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [isNotificationsOpen, isPersonaMenuOpen]);

  const navigate = view => {
    closeMenus();
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };
  const openTool = action => {
    closeMenus();
    action(true);
  };

  const availableModules=data.modules.filter(m=>isAdmin || (sessionUser.cohortId ? m.cohortId===sessionUser.cohortId : !m.cohortId));
  const moduleOptions=availableModules.length?availableModules:data.modules.filter(m=>!m.cohortId);
  useEffect(()=>{if(!moduleOptions.some(m=>m.id===activeModuleId)&&moduleOptions[0])setActiveModuleId(moduleOptions[0].id);},[activeModuleId,sessionUser.cohortId,data.modules]);
  const destinations = [
    { view: 'module', label: 'Modules' },
    { view: 'timetable', label: 'Timetable' },
    { view: 'lounge', label: 'Common Room' },
    { view: 'mentoring', label: sessionUser.role === 'mentor' ? 'My Mentees' : 'My Mentor', hidden: isAdmin },
    { view: 'faculty', label: 'Faculty' },
    { view: 'societies', label: 'Societies & Hiring' },
    { view: 'admin', label: 'Admin Console', hidden: !isAdmin },
  ].filter(item => !item.hidden);

  return (
    <header className="fellow-header">
      <div className="header-primary">
        <button type="button" className="header-brand" onClick={() => navigate('module')} aria-label="FELLOW home">
          {/* Retain the ID and explicit image bounds used by the sign-in handoff. */}
          <img id="fellow-logo-slot" src={theme === 'dark' ? '/fellow/fellow-logo-light.png' : '/fellow/fellow-logo.png'} alt="Fellow" title="The Mentor You Didn't Have" width={560} height={254} style={{ height: '46px', width: '101.42px', aspectRatio: '560 / 254', display: 'block' }} />
        </button>

        <div className="header-module">
          <label htmlFor="header-module-selector">Current module</label>
          <div className="header-module-control">
            <select id="header-module-selector" value={activeModuleId} onChange={event => {
              setActiveModuleId(event.target.value);
              navigate('module');
            }}>
              {moduleOptions.map(module => (
                <option key={module.id} value={module.id}>{module.code} — {module.title}</option>
              ))}
            </select>
            <ChevronDown size={15} aria-hidden="true" />
          </div>
        </div>

        <div className="header-tools" aria-label="Workspace tools">
          <button type="button" className="header-search" aria-label="Search queries, notes, papers..." title="Search queries, notes, papers..." aria-haspopup="dialog" aria-expanded={isSearchOpen} onClick={() => openTool(setIsSearchOpen)}>
            <Search size={18} aria-hidden="true" />
            <span>Search</span>
          </button>
          {isSearchOpen && <SearchDialog onClose={() => setIsSearchOpen(false)} />}

          <button type="button" className="header-ai" aria-label="FELLOW AI" aria-haspopup="dialog" title="Launch FELLOW AI Assistant & Data Fetcher" onClick={() => openTool(setIsAIAssistantOpen)}>
            <Bot size={18} aria-hidden="true" /><span>Fellow AI</span>
          </button>
          <button type="button" className="header-icon" aria-label="Calendar" aria-haspopup="dialog" title="Open Student Deadline & Exam Calendar" onClick={() => openTool(setIsCalendarModalOpen)}>
            <Calendar size={19} aria-hidden="true" />
          </button>
          <button type="button" className="header-icon" aria-label={`Bookmarks (${bookmarks.length} saved)`} aria-haspopup="dialog" title="View Saved Bookmarks" onClick={() => openTool(setIsBookmarksDrawerOpen)}>
            <Bookmark size={19} aria-hidden="true" />
            {bookmarks.length > 0 && <span className="header-indicator" aria-hidden="true" />}
          </button>
          <div className="header-popover-anchor" ref={notificationsRef}>
            <button type="button" className="header-icon" aria-label={`Notifications (${unreadNotificationsCount} unread)`} aria-expanded={isNotificationsOpen} title="Notifications" onClick={() => {
              setIsPersonaMenuOpen(false);
              if (isNotificationsOpen) closeNotifications(); else setIsNotificationsOpen(true);
            }}>
              <Bell size={19} aria-hidden="true" />
              {unreadNotificationsCount > 0 && <span className="header-indicator header-indicator-unread" aria-hidden="true" />}
            </button>
            {isNotificationsOpen && (
              <section className="navbar-popover header-notifications" aria-label="Notifications">
                <div className="header-popover-title">
                  <strong>Notifications</strong><span>{unreadNotificationsCount} new</span>
                </div>
                {visibleNotifications.length === 0 && <p className="header-empty">Nothing new.</p>}
                {visibleNotifications.map(notification => (
                  <article className="header-notification" key={notification.id}>
                    <strong>{notification.title}</strong>
                    <p>{notification.message}</p>
                    <time>{notification.time}</time>
                  </article>
                ))}
              </section>
            )}
          </div>
          <button type="button" className="header-icon" aria-label="Toggle light or dark theme" title="Toggle Light / Dark Theme" onClick={() => { closeMenus(); toggleTheme(); }}>
            {theme === 'light' ? <Moon size={19} aria-hidden="true" /> : <Sun size={19} aria-hidden="true" />}
          </button>

          <div className="header-popover-anchor header-account" ref={accountRef}>
            <button type="button" aria-label="Account menu" aria-expanded={isPersonaMenuOpen} title="Account menu" className="header-account-button" onClick={() => {
              closeNotifications();
              setIsPersonaMenuOpen(value => !value);
            }}>
              <Avatar user={sessionUser} size={28} />
              <span className="header-account-name">{sessionUser.name}</span>
              <ChevronDown className="header-account-chevron" size={14} aria-hidden="true" />
            </button>
            {isPersonaMenuOpen && (
              <section className="navbar-popover header-account-menu" aria-label="Account">
                <div className="header-account-summary"><strong>{sessionUser.name}</strong><span>{sessionUser.role}</span></div>
                <button type="button" onClick={() => navigate('profile')}><UserCircle size={17} aria-hidden="true" /> My profile</button>
                <button type="button" className="header-logout" onClick={() => { closeMenus(); logout(); }}><LogOut size={17} aria-hidden="true" /> Log out</button>
              </section>
            )}
          </div>
        </div>
      </div>
      <nav className="header-navigation" aria-label="Campus navigation">
        {destinations.map(item => (
          <button key={item.view} type="button" aria-current={activeView === item.view ? 'page' : undefined} className={activeView === item.view ? 'active' : undefined} onClick={() => navigate(item.view)}>
            {item.label}
          </button>
        ))}
      </nav>
    </header>
  );
};
