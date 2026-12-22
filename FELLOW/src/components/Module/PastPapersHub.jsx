import React,{useState} from 'react';
import { useApp } from '../../context/AppContext';
import { ModalBackdrop } from '../common/ModalBackdrop';
import { Download,Upload,Bookmark,FileText,X } from 'lucide-react';
import { downloadPaper,prettySize } from '../../utils/fileStore';

export const PastPapersHub = () => {
  const {data,activeModuleId,addPastPaper,sessionUser,isAdmin,bookmarks,toggleBookmark,showToast}=useApp();
  const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const [f,setF]=useState({title:'',kind:'Past paper',year:String(new Date().getFullYear()),session:'October / November',topics:'',file:null});
  const [filter,setFilter]=useState('All'),[query,setQuery]=useState('');
  const papers=data.pastPapers.filter(p=>p.moduleId===activeModuleId && (p.status!=='pending'||isAdmin||p.uploadedBy===sessionUser.id))
    .filter(p=>(filter==='All'||(p.kind||'Past paper')===filter)&&p.title.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a,b)=>Number(!!b.isTopRated)-Number(!!a.isTopRated));
  const set=(k,v)=>setF(prev=>({...prev,[k]:v}));
  const upload=async e=>{
    e.preventDefault(); setError(''); setBusy(true);
    try { await addPastPaper(activeModuleId,f); setOpen(false); setF(prev=>({...prev,title:'',topics:'',file:null})); }
    catch(err){ setError(err.message||'Unable to save this PDF.'); } finally {setBusy(false);}
  };
  const download=async p=>{try{await downloadPaper(p);}catch(e){showToast(e.message,'error');}};
  return <section className="academic-section">
    <div className="section-toolbar"><div><h2>Past papers & notes</h2><p className="subtle">Share PDFs or download approved documents for this module.</p></div>
      <button className="btn btn-lime btn-sm" onClick={()=>{setError('');setOpen(true);}}><Upload size={16}/> Upload PDF</button></div>
    <div className="section-toolbar">
      <input className="input-field resource-search" aria-label="Search documents" placeholder="Search documents" value={query} onChange={e=>setQuery(e.target.value)}/>
      <select className="input-field small-select" aria-label="Document type" value={filter} onChange={e=>setFilter(e.target.value)}>{['All','Past paper','Notes','Solved paper'].map(x=><option key={x}>{x}</option>)}</select>
    </div>
    {open&&<ModalBackdrop label="Upload past paper or notes" onClose={()=>!busy&&setOpen(false)}>
      <form className="modal-content academic-form" onSubmit={upload}>
        <div className="section-toolbar"><h2>Upload PDF</h2><button type="button" className="plain-icon" aria-label="Close upload" disabled={busy} onClick={()=>setOpen(false)}><X/></button></div>
        {sessionUser.role==='student'&&<p className="subtle">An admin will review the document before other students can download it.</p>}
        <label>Document title<input className="input-field" required maxLength={180} value={f.title} onChange={e=>set('title',e.target.value)}/></label>
        <div className="academic-grid">
          <label>Type<select className="input-field" value={f.kind} onChange={e=>set('kind',e.target.value)}>{['Past paper','Notes','Solved paper'].map(x=><option key={x}>{x}</option>)}</select></label>
          <label>Year<input className="input-field" type="number" min="1990" max="2100" required value={f.year} onChange={e=>set('year',e.target.value)}/></label>
        </div>
        {f.kind!=='Notes'&&<label>Exam session<select className="input-field" value={f.session} onChange={e=>set('session',e.target.value)}><option>October / November</option><option>May / June</option><option>Other</option></select></label>}
        <label>Topics (optional)<input className="input-field" value={f.topics} onChange={e=>set('topics',e.target.value)}/></label>
        <label className="file-field">PDF document<input className="input-field" type="file" accept=".pdf,application/pdf" required onChange={e=>set('file',e.target.files?.[0]||null)}/><small>{f.file?f.file.name+' · '+prettySize(f.file.size):'PDF only, maximum 15 MB'}</small></label>
        {error&&<p className="form-error" role="alert">{error}</p>}
        <div className="form-actions"><button className="btn btn-secondary btn-sm" type="button" disabled={busy} onClick={()=>setOpen(false)}>Cancel</button><button className="btn btn-lime btn-sm" disabled={busy} type="submit">{busy?'Saving…':'Upload file'}</button></div>
      </form></ModalBackdrop>}
    {papers.length===0&&<div className="clean-card empty-state">No matching documents yet.</div>}
    <div className="resource-list">{papers.map(p=><article key={p.id} className="clean-card resource-row">
      <FileText size={24} className="resource-icon" aria-hidden="true"/>
      <div className="resource-details"><div className="subtle">{p.kind||'Past paper'} · {p.year}{p.kind!=='Notes'&&p.session?' · '+p.session:''}</div><h3>{p.title}</h3><div className="subtle">{p.fileId?p.fileSize:'PDF not attached'}{p.status==='pending'?' · Awaiting approval':''}</div>{p.topics?.length>0&&<div className="subtle">{p.topics.join(', ')}</div>}</div>
      <div className="resource-actions"><button className="plain-icon" title="Save paper / note" aria-label="Save paper or note" onClick={()=>toggleBookmark(p.id)}><Bookmark size={18} fill={bookmarks.includes(p.id)?'currentColor':'none'}/></button><button className="btn btn-lime btn-sm" disabled={!p.fileId} onClick={()=>download(p)}><Download size={15}/> Download PDF</button></div>
    </article>)}</div>
  </section>;
};
