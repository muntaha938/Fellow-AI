import React,{useState} from 'react';
import {Download,Mail,Link2,Save} from 'lucide-react';
import {useApp} from '../../context/AppContext';
import {normalizeFacultyContact} from '../../utils/facultyContacts';

function FacultyContactEditor({faculty}){
  const {saveFacultyContact}=useApp();
  const [email,setEmail]=useState(faculty.email||'');
  const [linkedin,setLinkedin]=useState(faculty.linkedin||'');
  const [status,setStatus]=useState(null);
  const dirty=email!==(faculty.email||'')||linkedin!==(faculty.linkedin||'');
  function submit(e){
    e.preventDefault();
    const result=saveFacultyContact(faculty.id,{email,linkedin});
    if(result.ok){
      const {contact}=normalizeFacultyContact({email,linkedin});
      setEmail(contact.email);setLinkedin(contact.linkedin);
      setStatus({ok:true,text:'Saved.'});
    }else setStatus({ok:false,text:result.error});
  }
  return <form className="clean-card academic-form faculty-contact-editor" onSubmit={submit} aria-label={'Contact details for '+faculty.name}>
    <div><h3>{faculty.name}</h3><p className="subtle">{faculty.assignments.length} module assignments</p></div>
    <label><span><Mail size={14}/> Faculty email</span><input type="email" className="input-field" value={email} maxLength={254} placeholder="Official email address" onChange={e=>{setEmail(e.target.value);setStatus(null);}}/></label>
    <label><span><Link2 size={14}/> LinkedIn profile</span><input type="url" className="input-field" value={linkedin} maxLength={512} placeholder="https://www.linkedin.com/in/…" onChange={e=>{setLinkedin(e.target.value);setStatus(null);}}/></label>
    <div className="faculty-editor-footer"><button className="btn btn-lime btn-sm" type="submit" disabled={!dirty}><Save size={14}/> Save contact</button>
      {status&&<span className={status.ok?'subtle':'faculty-contact-error'} role={status.ok?'status':'alert'}>{status.text}</span>}
    </div>
  </form>;
}

export function FacultyContactsAdmin(){
  const {data,isAdmin}=useApp();
  if(!isAdmin)return null;
  function exportContacts(){
    const contacts=Object.fromEntries(data.facultyDirectory.map(f=>[f.id,{email:f.email||'',linkedin:f.linkedin||''}]));
    const blob=new Blob([JSON.stringify(contacts,null,2)+'\n'],{type:'application/json'});
    const url=URL.createObjectURL(blob);
    const link=document.createElement('a');link.href=url;link.download='facultyContacts.json';
    document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <section className="academic-section faculty-contacts-admin">
    <div className="section-toolbar"><div><h2>Faculty contacts</h2><p className="subtle">Add approved professional email addresses and LinkedIn profiles for students to use.</p></div><button type="button" className="btn btn-secondary btn-sm" onClick={exportContacts}><Download size={15}/> Export contacts</button></div>
    <p className="subtle">Changes are saved in this browser. To publish the directory for every student, export your saved contacts, replace <code>src/data/facultyContacts.json</code>, and redeploy. Leave any unconfirmed details blank.</p>
    <div className="faculty-contact-editors">{data.facultyDirectory.map(f=><FacultyContactEditor faculty={f} key={f.id}/>)}</div>
  </section>;
}
