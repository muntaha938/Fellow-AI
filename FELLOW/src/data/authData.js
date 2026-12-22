// Seed accounts for the FELLOW front-end prototype.
// NOTE: passwords are stored in plain text in localStorage ONLY because this build has no server.
// In production, authentication, hashing and role checks MUST move to a back end (see FRD NFR-SEC-01..03).

const av = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=120&q=80`;

export const seedAuth = {
  session: null,
  users: [
    {
      id: 'user-001', name: 'Site Admin', email: 'demo.admin@bic.edu.pk', password: 'admin123',
      role: 'admin', status: 'active', programme: 'BSc Computer Science', year: 'Staff',
      studyMode: 'Administration', campus: 'London', bio: 'Platform administrator for FELLOW.',
      modules: [], karma: 0, strikes: 0, avatar: av('photo-1519085360753-af0119f7cbe7'),
      hideEmail: false, hideCampus: false, createdAt: '2026-01-05T09:00:00Z'
    },
    {
      id: 'user-101', name: 'Hasan Tariq', email: 'demo.student@bic.edu.pk', password: 'student123',
      role: 'student', status: 'active', programme: 'BS CS - UoL', year: 'Year 2',
      cohortId: 'UOL-CS-Y2-FA26', demoScheduleVersion: 1,
      studyMode: 'International Programmes', campus: 'Karachi',
      bio: 'University of London Year 2 student, interested in algorithms and software development.',
      modules: [
        'timetable:UOL-CS-Y2-FA26:Algorithms and Data Structures 2',
        'timetable:UOL-CS-Y2-FA26:Object Oriented Programming',
        'timetable:UOL-CS-Y2-FA26:Software Design and Development',
        'timetable:UOL-CS-Y2-FA26:Computer Security'
      ], karma: 142, strikes: 0,
      avatar: av('photo-1534528741775-53994a69daeb'), hideEmail: false, hideCampus: false,
      createdAt: '2026-01-12T10:00:00Z'
    },
    {
      id: 'user-102', name: 'Alex Chen', email: 'demo.mentor@bic.edu.pk', password: 'mentor123',
      role: 'mentor', status: 'active', programme: 'BSc Computer Science', year: 'Year 3',
      studyMode: 'International Programmes', campus: 'London',
      bio: 'Final-year student. Distinction in CM1010 and CM2005. Happy to help with maths.',
      modules: ['CM1010', 'CM1020', 'CM2005'], karma: 890, strikes: 0,
      avatar: av('photo-1507003211169-0a1dd7228f2d'), hideEmail: false, hideCampus: false,
      createdAt: '2026-01-06T10:00:00Z'
    },
    {
      id: 'user-103', name: 'Sarah Jenkins', email: 'demo.mentor2@bic.edu.pk', password: 'mentor123',
      role: 'mentor', status: 'active', programme: 'BSc Computer Science', year: 'Year 3',
      studyMode: 'On campus', campus: 'London',
      bio: 'Senior student and module moderator. Ask me about programming modules.',
      modules: ['CM1005', 'CM1015'], karma: 1250, strikes: 0,
      avatar: av('photo-1494790108377-be9c29b29330'), hideEmail: false, hideCampus: false,
      createdAt: '2026-01-06T11:00:00Z'
    },
    {
      id: 'user-104', name: 'Bilal Ahmed', email: 'demo.student2@bic.edu.pk', password: 'student123',
      role: 'student', status: 'active', programme: 'BSc Computer Science', year: 'Year 1',
      studyMode: 'International Programmes', campus: 'Distance',
      bio: 'Learning Python and discrete maths.', modules: ['CM1020', 'CM1015'], karma: 35, strikes: 0,
      avatar: av('photo-1500648767791-00dcc994a43e'), hideEmail: false, hideCampus: false,
      createdAt: '2026-02-03T10:00:00Z'
    },
    {
      id: 'user-201', name: 'Ayesha Khan', email: 'demo.pending@bic.edu.pk', password: 'student123',
      role: 'student', status: 'pending', programme: 'BSc Computer Science', year: 'Year 1',
      studyMode: 'International Programmes', campus: 'Distance', bio: '',
      modules: ['CM1010', 'CM1005'], karma: 0, strikes: 0, avatar: '',
      hideEmail: false, hideCampus: false, createdAt: '2026-10-28T08:30:00Z'
    },
    {
      id: 'user-202', name: 'Omar Farooq', email: 'demo.pending2@bic.edu.pk', password: 'student123',
      role: 'student', status: 'pending', programme: 'BSc Computer Science', year: 'Year 2',
      studyMode: 'On campus', campus: 'London', bio: '',
      modules: ['CM2005'], karma: 0, strikes: 0, avatar: '',
      hideEmail: false, hideCampus: false, createdAt: '2026-10-29T14:10:00Z'
    },
    {
      id: 'user-203', name: 'Lina Haddad', email: 'demo.pending3@bic.edu.pk', password: 'student123',
      role: 'student', status: 'pending', programme: 'BSc Computer Science', year: 'Year 1',
      studyMode: 'International Programmes', campus: 'Distance', bio: '',
      modules: ['CM1020', 'CM1015'], karma: 0, strikes: 0, avatar: '',
      hideEmail: false, hideCampus: false, createdAt: '2026-10-30T07:45:00Z'
    }
  ],
  // One Mentor per Mentee (open question in the FRD). { menteeId, mentorId }
  assignments: [{ menteeId: 'user-101', mentorId: 'user-102' }],
  mentorRequests: [
    { id: 'mreq-1', studentId: 'user-104', note: 'Struggling with discrete maths proofs.', status: 'pending', createdAt: '2026-10-29T12:00:00Z' }
  ],
  audit: []
};

// One-time upgrade of the original demo student, without resetting other account data.
export function upgradeShowcaseStudent(user) {
  if (user.id !== 'user-101' || user.demoScheduleVersion === 1) return user;
  const demo = seedAuth.users.find(u => u.id === user.id);
  return { ...user, cohortId: demo.cohortId, year: demo.year,
    programme: demo.programme, modules: [...demo.modules], campus: demo.campus,
    bio: user.bio === 'First-year student, interested in algorithms and web development.' ? demo.bio : user.bio,
    demoScheduleVersion: 1 };
}
