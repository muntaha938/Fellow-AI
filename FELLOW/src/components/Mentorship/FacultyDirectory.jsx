import React,{useState} from 'react';
import {ModalBackdrop} from '../common/ModalBackdrop';
import {useApp} from '../../context/AppContext';
import {facultyForModule} from '../../utils/facultyDirectory';
import {facultyMessageLink} from '../../utils/facultyContacts';
import {cohortLabel,DAYS} from '../../utils/timetable';
import {CalendarDays,MapPin,Search,X,ChevronRight,Mail,Link2,ExternalLink,Copy,MessageSquare} from 'lucide-react';

const FacultyInitials=({name})=><span className="faculty-initials" aria-hidden="true">{name.replace(/^(Mr\.|Ms\.)\s+/,'').split(/\s+/).map(s=>s[0]).slice(0,2).join('').toUpperCase()}</span>;

const LinkedinButton=({faculty})=>faculty.linkedin&&<a className="btn btn-secondary btn-sm" href={faculty.linkedin} target="_blank" rel="noopener noreferrer" aria-label={'LinkedIn profile for '+faculty.name}><Link2 size={15}/> LinkedIn <ExternalLink size={12}/></a>;

function FacultyMessage({faculty,onClose}){
  const {sessionUser}=useApp();
  const [subject,setSubject]=useState('');
  const [body,setBody]=useState('');
  const [copyStatus,setCopyStatus]=useState('');
  const link=facultyMessageLink(faculty.email,subject,body);
  async function copyDraft(){
    try{
      await navigator.clipboard.writeText('To: '+faculty.email+'\nSubject: '+subject.trim()+'\n\n'+body.trim());
      setCopyStatus('Draft copied.');
    }catch{setCopyStatus('Could not copy automatically. You can select and copy the fields instead.');}
  }
  return <ModalBackdrop label={'Message '+faculty.name} onClose={onClose}>
    <article className="modal-content academic-form faculty-message-modal">
      <header className="faculty-profile-header"><FacultyInitials name={faculty.name}/><div><h2>Message {faculty.name}</h2><p className="subtle">Faculty contact</p></div><button className="plain-icon" aria-label="Close message" onClick={onClose}><X size={20}/></button></header>
      {faculty.email?<><div className="faculty-message-recipient"><span className="subtle">To</span><strong>{faculty.name}</strong><span className="faculty-email">{faculty.email}</span></div>
        <label>Subject<input className="input-field" data-modal-autofocus required value={subject} maxLength={120} onChange={e=>setSubject(e.target.value)} placeholder="What would you like to discuss?"/></label>
        <label>Message<textarea className="input-field" rows={7} required maxLength={1600} value={body} onChange={e=>setBody(e.target.value)} placeholder="Introduce yourself and explain what you need help with."/></label>
        <p className="subtle">This opens an email draft, which you can send from your Beaconhouse account{sessionUser?.email?' ('+sessionUser.email+')':''}. FELLOW does not send or store your message.</p>
        <div className="faculty-message-actions">{link?<a className="btn btn-lime btn-sm" href={link}><Mail size={16}/> Open email draft</a>:<button type="button" className="btn btn-lime btn-sm" disabled><Mail size={16}/> Open email draft</button>}
          <button className="btn btn-secondary btn-sm" type="button" disabled={!link} onClick={copyDraft}><Copy size={14}/> Copy draft</button>
        </div>{copyStatus&&<div role="status" className="subtle">{copyStatus}</div>}
      </>:<div className="faculty-message-unavailable"><h3>Email address not available yet</h3><p className="subtle">An admin needs to add this lecturer’s approved contact address before you can compose an email.</p>{faculty.linkedin&&<LinkedinButton faculty={faculty}/>}</div>}
    </article>
  </ModalBackdrop>;
}

function FacultyProfile({faculty,cohorts,onClose,onMessage}){
  return <ModalBackdrop label={'Faculty profile: '+faculty.name} onClose={onClose}>
    <article className="modal-content faculty-modal" >
      <header className="faculty-profile-header">
        <FacultyInitials name={faculty.name}/>
        <div><h2>{faculty.name}</h2><p className="subtle">{faculty.title} · {faculty.campus}</p></div>
        <button className="plain-icon" aria-label="Close faculty profile" onClick={onClose}><X size={20}/></button>
      </header>
      <div className="faculty-profile-summary"><span><strong>{faculty.assignments.length}</strong> module assignments</span><span><strong>{faculty.classes.length}</strong> weekly classes</span></div>
      <section className="faculty-profile-section faculty-profile-contact">
        <h3>Contact</h3>
        {faculty.email?<div className="faculty-email"><Mail size={15}/><a href={'mailto:'+faculty.email.replace(/\+/g,'%2B')}>{faculty.email}</a></div>:<p className="subtle">Email not added yet.</p>}
        <div className="faculty-contact-actions"><button type="button" className="btn btn-lime btn-sm" onClick={onMessage}><MessageSquare size={15}/> Message faculty</button><LinkedinButton faculty={faculty}/></div>
        {!faculty.linkedin&&<p className="subtle">LinkedIn profile not added yet.</p>}
      </section>
      <section className="faculty-profile-section">
        <h3>Modules taught</h3>
        <ul className="faculty-assignment-list">{faculty.assignments.map(a=><li key={a.moduleId}><strong>{a.subject}</strong><span className="subtle">{cohortLabel(a.cohort)} · {a.classesPerWeek} {a.classesPerWeek===1?'class':'classes'}/week</span></li>)}</ul>
      </section>
      <section className="faculty-profile-section">
        <div className="section-toolbar"><h3>Weekly teaching timetable</h3><span className="subtle">FA26 · PKT</span></div>
        {DAYS.map(day=>{
          const classes=faculty.classes.filter(c=>c.day===day);
          if(!classes.length)return null;
          return <div className="faculty-schedule-day" key={day}>
            <h4>{day}</h4>
            {classes.map(c=><div className="faculty-schedule-row" key={c.moduleId+c.day+c.period}>
              <time>{c.start} – {c.end}</time>
              <div><strong>{c.subject}</strong><span className="subtle">{cohortLabel(cohorts.find(x=>x.id===c.cohortId))}</span><span className="subtle faculty-room"><MapPin size={13}/>{c.room} · Period {c.period}</span></div>
            </div>)}
          </div>;
        })}
      </section>
      <p className="subtle">Office hours and mentorship availability have not been provided. Class times are not office hours.</p>
      <div className="form-actions"><button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>Close</button></div>
    </article>
  </ModalBackdrop>;
}

export const FacultyDirectory=({moduleId})=>{
  const {data,setActiveView}=useApp();
  const scopedModule=moduleId?data.modules.find(m=>m.id===moduleId):null;
  const [query,setQuery]=useState(''),[cohortId,setCohortId]=useState(''),[activeFaculty,setActiveFaculty]=useState(null),[messageFaculty,setMessageFaculty]=useState(null);
  const base=scopedModule?facultyForModule(data.facultyDirectory,scopedModule.id):data.facultyDirectory;
  const term=query.trim().toLowerCase();
  const facultyList=base.filter(f=>{
    const assignments=cohortId?f.assignments.filter(a=>a.cohortId===cohortId):f.assignments;
    return assignments.length>0&&(!term||f.name.toLowerCase().includes(term)||assignments.some(a=>[a.subject,a.cohort.programme,a.cohort.institution,a.cohort.year].join(' ').toLowerCase().includes(term)));
  });
  const profile=data.facultyDirectory.find(f=>f.id===activeFaculty);
  const recipient=data.facultyDirectory.find(f=>f.id===messageFaculty);
  return <section className="academic-section faculty-directory">
    <div className="section-toolbar">
      <div><h1 className={scopedModule?'faculty-section-heading':'page-heading'}>{scopedModule?'Faculty teaching '+scopedModule.title:'Faculty'}</h1><p className="subtle">{scopedModule?'Lecturers assigned to this module and cohort.':'Beaconhouse International College Karachi · FA26 teaching assignments'}</p></div>
      <span className="subtle">{facultyList.length} {facultyList.length===1?'lecturer':'lecturers'}</span>
    </div>
    {!scopedModule&&<div className="academic-grid faculty-filters">
      <label><span>Search faculty or subject</span><div className="faculty-search"><Search size={17}/><input className="input-field" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Name or module"/></div></label>
      <label>Filter by cohort<select className="input-field" value={cohortId} onChange={e=>setCohortId(e.target.value)}><option value="">All cohorts</option>{data.timetable.cohorts.filter(c=>c.available).map(c=><option key={c.id} value={c.id}>{cohortLabel(c)}</option>)}</select></label>
    </div>}
    {!facultyList.length?<div className="clean-card empty-state"><h3>{scopedModule?'No lecturer assigned in the supplied timetable':'No matching faculty'}</h3><p className="subtle">{scopedModule?'The available timetable does not identify a teacher for this module.':'Try a different name, subject or cohort.'}</p>{scopedModule&&<button className="btn btn-secondary btn-sm" onClick={()=>{setActiveView('faculty');window.scrollTo({top:0});}}>View all faculty</button>}</div>:
      <div className="faculty-cards">{facultyList.map(fac=>{
        const assignments=fac.assignments.filter(a=>(!scopedModule||a.moduleId===scopedModule.id)&&(!cohortId||a.cohortId===cohortId));
        return <article className="clean-card faculty-card" key={fac.id} data-faculty={fac.name}>
          <div className="faculty-card-head"><FacultyInitials name={fac.name}/><div><h2>{fac.name}</h2><p className="subtle">Lecturer · {fac.classes.length} weekly classes</p></div></div>
          <ul className="faculty-assignment-list">{assignments.map(a=><li key={a.moduleId}><strong>{a.subject}</strong><span className="subtle">{cohortLabel(a.cohort)}</span></li>)}</ul>
          <div className="faculty-card-contact">{fac.email&&<span className="faculty-email"><Mail size={14}/>{fac.email}</span>}<div className="faculty-contact-actions"><button type="button" className="btn btn-secondary btn-sm" aria-label={'Message '+fac.name} onClick={()=>setMessageFaculty(fac.id)}><MessageSquare size={15}/> Message</button><LinkedinButton faculty={fac}/></div>{!fac.email&&!fac.linkedin&&<span className="subtle">Contact details not added yet</span>}</div>
          <button type="button" className="btn btn-secondary btn-sm faculty-profile-button" aria-label={'View profile and timetable for '+fac.name} onClick={()=>setActiveFaculty(fac.id)}><CalendarDays size={15}/> View profile &amp; timetable <ChevronRight size={15}/></button>
        </article>;
      })}</div>}
    {profile&&<FacultyProfile faculty={profile} cohorts={data.timetable.cohorts} onClose={()=>setActiveFaculty(null)} onMessage={()=>setMessageFaculty(profile.id)}/>}
    {recipient&&<FacultyMessage key={recipient.id} faculty={recipient} onClose={()=>setMessageFaculty(null)}/>}
  </section>;
};

// The original request dialog used a simulated email success toast. Do not
// represent a lecturer as accepting mentorship or claim delivery without the
// supplied consent, verified mailbox, and a real delivery service.
export const MentorshipRequestModal=()=>{
  const {isFacultyRequestModalOpen,setIsFacultyRequestModalOpen,selectedFaculty}=useApp();
  if(!isFacultyRequestModalOpen||!selectedFaculty)return null;
  return <ModalBackdrop label="Faculty mentorship request" onClose={()=>setIsFacultyRequestModalOpen(false)}>
    <div className="modal-content academic-form"><h2>Mentorship requests</h2><p className="subtle">Mentorship contact and availability have not been configured for {selectedFaculty.name}. No request has been sent.</p><button className="btn btn-secondary btn-sm" type="button" onClick={()=>setIsFacultyRequestModalOpen(false)}>Close</button></div>
  </ModalBackdrop>;
};
