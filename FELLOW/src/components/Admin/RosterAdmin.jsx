import React,{useState} from 'react';
import { useApp } from '../../context/AppContext';
import { readStudentWorkbook,exportWorkbook } from '../../utils/excel';
import { cohortLabel } from '../../utils/timetable';
import { Download,Upload } from 'lucide-react';
export function RosterAdmin(){
  const {data,auth,importStudentRoster,assignCohort,showToast}=useApp();
  const [file,setFile]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  const t=data.timetable;
  const users=auth.users.filter(u=>!u.deleted&&u.role!=='admin');
  const doImport=async e=>{e.preventDefault();setBusy(true);setError('');try{const rows=await readStudentWorkbook(file);if(importStudentRoster(rows))setFile(null);}catch(err){setError(err.message);}finally{setBusy(false);}};
  const doExport=async()=>{try{
    await exportWorkbook('fellow-student-database.xlsx',[
      {name:'Students',headers:['Student ID','Name','Email','Cohort ID'],rows:t.students.map(r=>[r.studentId,r.name,r.email,r.cohortId])},
      {name:'Cohorts',headers:['Cohort ID','Institution','Programme','Year','Intake','Section','Source','Status'],rows:t.cohorts.map(c=>[c.id,c.institution,c.programme,c.year,c.intake,c.section,c.source,c.available?'Available':'Not supplied'])},
      {name:'Classes',headers:['Cohort ID','Day','Period','Start (PKT)','End (PKT)','Subject','Room','Faculty','Source'],rows:t.classes.map(c=>[c.cohortId,c.day,c.period,c.start,c.end,c.subject,c.room,c.faculty,c.source])},
      {name:'Faculty timetable',headers:['Faculty','Day','Period','Start (PKT)','End (PKT)','Cohort ID','Subject','Room'],rows:[...t.classes].sort((a,b)=>a.faculty.localeCompare(b.faculty)).map(c=>[c.faculty,c.day,c.period,c.start,c.end,c.cohortId,c.subject,c.room])}
    ]);
    }catch(e){showToast(e.message,'error');}};
  return <section className="academic-section">
    <div className="section-toolbar"><div><h2>Student database & timetables</h2><p className="subtle">{t.students.length} roster records · {t.cohorts.filter(c=>c.available).length} loaded cohorts · {t.classes.length} weekly classes</p></div><button className="btn btn-secondary btn-sm" onClick={doExport}><Download size={15}/> Export Excel</button></div>
    <form className="clean-card academic-form" onSubmit={doImport}><h3>Import student roster</h3><a className="btn btn-secondary btn-sm" href="/templates/FELLOW_Student_Database.xlsx" download><Download size={15}/> Download roster template</a><p className="subtle">Use the Students sheet with Student ID, Name, Email and Cohort ID. The institutional email links each student to the official cohort timetable. Existing matching email records are updated; duplicate IDs are rejected.</p><label>Excel workbook<input className="input-field" type="file" accept=".xlsx" required onChange={e=>setFile(e.target.files?.[0]||null)}/></label>{error&&<p className="form-error" role="alert">{error}</p>}<button className="btn btn-lime btn-sm" disabled={!file||busy}><Upload size={15}/>{busy?'Importing…':'Import roster'}</button></form>
    <div className="clean-card roster-panel"><h3>Available cohorts</h3><div className="table-wrap"><table className="academic-table"><thead><tr><th>Cohort ID</th><th>Programme</th><th>Classes/week</th><th>Source</th></tr></thead><tbody>{t.cohorts.map(c=><tr key={c.id}><td>{c.id}</td><td>{cohortLabel(c)}</td><td>{c.available?t.classes.filter(x=>x.cohortId===c.id).length:'Not supplied'}</td><td>{c.source}</td></tr>)}</tbody></table></div></div>
    <div className="clean-card roster-panel"><h3>Assign registered accounts</h3><div className="table-wrap"><table className="academic-table"><thead><tr><th>Name</th><th>Email</th><th>Student ID</th><th>Status</th><th>Cohort</th></tr></thead><tbody>{users.map(u=><tr key={u.id}><td>{u.name}</td><td>{u.email}</td><td>{u.studentId||'—'}</td><td>{u.status}</td><td><select aria-label={'Cohort for '+u.name} className="input-field" value={u.cohortId||''} onChange={e=>assignCohort(u.id,e.target.value)}><option value="" disabled>Not assigned</option>{t.cohorts.map(c=><option key={c.id} value={c.id}>{cohortLabel(c)}</option>)}</select></td></tr>)}</tbody></table></div></div>
    <div className="clean-card roster-panel"><h3>Imported students</h3>{t.students.length===0?<p className="subtle">No individual student roster has been supplied.</p>:<div className="table-wrap"><table className="academic-table"><thead><tr><th>Student ID</th><th>Name</th><th>Email</th><th>Cohort</th></tr></thead><tbody>{t.students.map(r=><tr key={r.email}><td>{r.studentId}</td><td>{r.name}</td><td>{r.email}</td><td>{r.cohortId}</td></tr>)}</tbody></table></div>}</div>
  </section>;
}
