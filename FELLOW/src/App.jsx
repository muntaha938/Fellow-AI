import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navigation/Navbar';
import { EventCarousel } from './components/Banner/EventCarousel';
import { ModuleHeader } from './components/Module/ModuleHeader';
import { ModuleTabs } from './components/Module/ModuleTabs';
import { PostArchive } from './components/Module/PostArchive';
import { LiveChat } from './components/Module/LiveChat';
import { PastPapersHub } from './components/Module/PastPapersHub';
import { AssignmentHub } from './components/Module/AssignmentHub';
import { ModuleGuide } from './components/Module/ModuleGuide';
import { MentorPipeline } from './components/Mentorship/MentorPipeline';
import { FacultyDirectory, MentorshipRequestModal } from './components/Mentorship/FacultyDirectory';
import { SocietiesHub } from './components/Societies/SocietiesHub';
import { AdminConsole } from './components/Admin/AdminConsole';
import { AuthScreen } from './components/Auth/AuthScreen';
import { MentoringView } from './components/Mentorship/MentoringView';
import { ProfileView } from './components/Profile/ProfileView';
import { TimetableView } from './components/Timetable/TimetableView';
import { PostDetailModal } from './components/Module/PostDetailModal';
import { CreatePostModal } from './components/Module/CreatePostModal';
import { VerificationModal } from './components/Auth/VerificationModal';
import { FellowAIAssistant } from './components/AI/FellowAIAssistant';
import { StudentCalendar } from './components/Calendar/StudentCalendar';
import { BookmarksDrawer } from './components/Bookmarks/BookmarksDrawer';
import './styles/main.css';

const MainContent = () => {
  const { activeView, activeTab, activeModuleId, notification, sessionUser } = useApp();

  // The login screen stays mounted while signing in so the word "fellow" can glide into the navbar logo.
  const [authVisible, setAuthVisible] = useState(!sessionUser);
  useEffect(() => { if (!sessionUser) setAuthVisible(true); }, [sessionUser]);
  const entering = !!sessionUser && authVisible;
  const authLayer = authVisible && <AuthScreen exiting={!!sessionUser} onExited={() => setAuthVisible(false)} />;

  if (!sessionUser) {
    return (
      <>
        {authLayer}
        {notification && (
          <div className={`toast-notification toast-${notification.type}`}>
            <span>{notification.message}</span>
          </div>
        )}
      </>
    );
  }

  return (
    <>
    {authLayer}
    <div className={`app-layout${entering ? ' entering' : ''}`} inert={entering ? true : undefined}>
      <div className="app-bg" aria-hidden="true" />
      {/* Top navbar */}
      <Navbar />

      {/* Main Container */}
      <main className="main-body">
        
        {/* Full-width, centered workspace; the header is the only navigation. */}
        <div className="workspace-content">
          
          {/* Top Event Banner Carousel */}
          {(activeView === 'module' || activeView === 'lounge') && <EventCarousel />}

          {activeView === 'module' && (
            <>
              <ModuleHeader />
              <ModuleTabs />
              {activeTab === 'archive' && <PostArchive />}
              {activeTab === 'papers' && <PastPapersHub />}
              {activeTab === 'chat' && <LiveChat />}
              {activeTab === 'faculty' && <FacultyDirectory moduleId={activeModuleId} />}
              {activeTab === 'guide' && (
                <>
                  <ModuleGuide />
                  <MentorPipeline />
                </>
              )}
            </>
          )}

          {activeView === 'lounge' && (
            <LiveChat 
              channelKeyOverride="GENERAL_LOUNGE" 
              titleOverride="Common Room (Campus-Wide Chat)" 
            />
          )}

          {activeView === 'societies' && <SocietiesHub />}

          {activeView === 'faculty' && <FacultyDirectory />}

          {activeView === 'admin' && <AdminConsole />}

          {activeView === 'mentoring' && <MentoringView />}

          {activeView === 'profile' && <ProfileView />}
          {activeView === 'timetable' && <TimetableView />}

        </div>
      </main>

      {/* Modals, Drawers & AI Assistant */}
      <FellowAIAssistant />
      <StudentCalendar />
      <BookmarksDrawer />
      <PostDetailModal />
      <CreatePostModal />
      <MentorshipRequestModal />
      <VerificationModal />

      {/* Toast Notification */}
      {notification && (
        <div className={`toast-notification toast-${notification.type}`}>
          <span>{notification.message}</span>
        </div>
      )}
    </div>
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
