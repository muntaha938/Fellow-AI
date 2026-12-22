import timetableSeed from '../data/timetableData.json';
import { normalizeEmail, isCampusEmail, studentIdFromEmail } from './campus';
import { timetableModuleId } from './facultyDirectory';
import { guideForTimetableModule } from '../data/timetableGuides';
export const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
export const initialTimetable = timetableSeed;
export const todayInKarachi = () => new Intl.DateTimeFormat('en-GB',{weekday:'long',timeZone:'Asia/Karachi'}).format(new Date());
export const cohortLabel = c => c ? [c.programme,c.year,c.intake,c.section].filter(Boolean).join(' · ') : 'Not assigned';
export const studentForEmail = (timetable,email) => timetable.students.find(s => normalizeEmail(s.email) === normalizeEmail(email));
export const scheduleFor = (timetable,user) => {
  const roster = studentForEmail(timetable,user?.email);
  const cohort = timetable.cohorts.find(c => c.id === (roster?.cohortId || user?.cohortId));
  return { roster, cohort, classes: cohort ? timetable.classes.filter(c => c.cohortId === cohort.id) : [] };
};
export const validateStudents = (rows,cohorts) => {
  const emails=new Set(), ids=new Set();
  return rows.map((r,index) => {
    const studentId=String(r.studentId||'').trim(), name=String(r.name||'').trim(),email=normalizeEmail(r.email),cohortId=String(r.cohortId||'').trim();
    const error = msg => { throw new Error('Student record '+(index+1)+': '+msg); };
    if (!studentId || !/^\d+$/.test(studentId)) error('A numeric student ID is required (store as text in Excel).');
    if (!name || !isCampusEmail(email)) error('Full name and @bic.edu.pk email are required.');
    if (studentIdFromEmail(email) && studentIdFromEmail(email)!==studentId) error('Email student ID does not match the roster ID.');
    if (!cohorts.some(c=>c.id===cohortId)) error('Unknown cohort ID: '+cohortId);
    if (emails.has(email) || ids.has(studentId)) error('Duplicate email or student ID.');
    emails.add(email); ids.add(studentId);
    return {studentId,name,email,cohortId};
  });
};
export const scheduleModules = (timetable,cohortId) => {
  const subjects=[...new Set(timetable.classes.filter(c=>c.cohortId===cohortId).map(c=>c.subject))];
  return subjects.map((title,i) => ({id:timetableModuleId(cohortId,title),code:cohortId.replace('-FA26','')+'-'+String(i+1).padStart(2,'0'),title,level:timetable.cohorts.find(c=>c.id===cohortId)?.year||'',description:'',currentSemester:'FA26',cohortId,activeStudents:0,mentorsCount:0,guide:guideForTimetableModule(cohortId,title)}));
};
export const withTimetableModules = (modules,timetable) => [...modules.filter(m=>!m.cohortId),...timetable.cohorts.flatMap(c=>scheduleModules(timetable,c.id))];
