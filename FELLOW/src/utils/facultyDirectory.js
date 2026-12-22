// The timetable is the source of truth. Match by cohort AND subject, not
// by a similar subject name or a guessed exam code.
export const timetableModuleId=(cohortId,title)=>'timetable:'+cohortId+':'+title;

const dayOrder=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
export const buildFacultyDirectory = timetable => {
  const directory=new Map();
  const cohorts=new Map(timetable.cohorts.map(c=>[c.id,c]));
  for(const lesson of timetable.classes){
    const {faculty:name,cohortId,subject}=lesson;
    if(!name||!cohorts.has(cohortId)||!subject)continue;
    const moduleId=timetableModuleId(cohortId,subject);
    if(!directory.has(name))directory.set(name,{
      id:'faculty:'+encodeURIComponent(name),
      name,campus:'Beaconhouse International College Karachi',title:'Lecturer',
      assignments:new Map(),classes:[],
      // The supplied document contains teaching schedules, not office hours,
      // email addresses, biographies, photos or mentorship consent.
      avatar:'',officeHours:null,email:null,bio:null,acceptingMentees:false
    });
    const member=directory.get(name);
    if(!member.assignments.has(moduleId))member.assignments.set(moduleId,{
      moduleId,cohortId,subject,cohort:cohorts.get(cohortId),classesPerWeek:0
    });
    member.assignments.get(moduleId).classesPerWeek++;
    member.classes.push({...lesson,moduleId});
  }
  return [...directory.values()].map(member=>{
    const assignments=[...member.assignments.values()].sort((a,b)=>
      a.cohort.programme.localeCompare(b.cohort.programme)||a.cohort.year.localeCompare(b.cohort.year)||a.subject.localeCompare(b.subject));
    return {...member,assignments,moduleIds:assignments.map(a=>a.moduleId),modulesTaught:[...new Set(assignments.map(a=>a.subject))],
      classes:member.classes.sort((a,b)=>dayOrder.indexOf(a.day)-dayOrder.indexOf(b.day)||a.start.localeCompare(b.start))};
  }).sort((a,b)=>a.name.replace(/^(Mr\.|Ms\.|M)\s+/,'').localeCompare(b.name.replace(/^(Mr\.|Ms\.|M)\s+/,'')));
};
export const facultyForModule=(directory,moduleId)=>directory.filter(f=>f.moduleIds.includes(moduleId));
