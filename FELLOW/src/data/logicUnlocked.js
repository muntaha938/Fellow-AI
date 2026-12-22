// The revised announcement and supplied official event poster.
export const logicUnlockedEvent = {
  id: 'evt-logic-unlocked-26',
  title: "LOGIC UNLOCKED ’26",
  tag: 'Student project exhibition · Date changed',
  date: 'Tuesday, 22 December 2026 · 11 AM – 1 PM (PKT)',
  image: '/events/logic-unlocked-26.webp',
  description: 'Communal Area, BIC Karachi · Attendance mandatory for all department students. Participants receive an e-certificate.',
  details: 'The exhibition has moved from Wednesday, 23 December to Tuesday, 22 December 2026.\n\nTime: 11 AM – 1 PM (PKT)\nVenue: Communal Area, BIC Karachi\nOrganised by the School of AI and Computing. Selected student projects will be demonstrated live. Free entry; all welcome.\n\nParticipants: have everything ready by Monday, 21 December. A run-down will take place on Monday at 3 PM in the Communal Area.\n\nAttendance is mandatory for all students of the department. Everyone who participates will receive an e-certificate of participation.',
  registrationMode: 'none',
  registrationsOpen: false
};

// Upgrade existing local demo data once, without resetting custom banners
// or reintroducing the event after an administrator removes it.
export const withLogicUnlocked = data => {
  if (data.logicUnlockedBannerVersion === 1) return data;
  const events = data.carouselEvents || [];
  return { ...data, logicUnlockedBannerVersion: 1,
    carouselEvents: events.some(e=>e.id===logicUnlockedEvent.id) ? events : [logicUnlockedEvent,...events] };
};
