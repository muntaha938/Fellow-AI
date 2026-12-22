import React,{useState,useEffect,useRef} from 'react';
import {useApp} from '../../context/AppContext';
import {exportWorkbook} from '../../utils/excel';
import {safeHttpUrl} from '../../utils/campus';
import {Download,Upload,Edit,Trash2} from 'lucide-react';
import {useBannerImage} from '../Events/EventDetails';
import {BannerCropEditor} from './BannerCropEditor';
import {DEFAULT_BANNER_CROP} from '../../utils/bannerCrop';
const empty={title:'',tag:'',date:'',description:'',details:'',registrationMode:'none',registrationsOpen:false,registrationUrl:'',actionType:'Register',imageCrop:null};
export function BannerAdmin(){
  const {data,addBanner,adminDeleteContent,showToast}=useApp();
  const [f,setF]=useState(empty),[file,setFile]=useState(null),[editing,setEditing]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[preview,setPreview]=useState('');
  const [eventFilter,setEventFilter]=useState('');
  const fileInput=useRef(null);
  const existingPreview=useBannerImage(editing ? f : null);
  const imagePreview=preview||existingPreview;
  useEffect(()=>{if(!file){setPreview('');return;}const u=URL.createObjectURL(file);setPreview(u);return()=>URL.revokeObjectURL(u);},[file]);
  const set=(k,v)=>setF(p=>({...p,[k]:v}));
  const clear=()=>{setF(empty);setFile(null);setEditing('');setError('');if(fileInput.current)fileInput.current.value='';};
  const selectImage=e=>{const chosen=e.target.files?.[0];if(!chosen)return;setError('');if(!['image/png','image/jpeg','image/webp','image/gif'].includes(chosen.type)||chosen.size>5*1024*1024){setError('Choose a JPG, PNG, WebP or GIF image up to 5 MB.');e.target.value='';return;}setFile(chosen);set('imageCrop',{...DEFAULT_BANNER_CROP});};
  const save=async e=>{e.preventDefault();setBusy(true);setError('');try{if(await addBanner(f,file,editing))clear();}catch(e){setError(e.message);}finally{setBusy(false);}};
  const regs=data.eventRegistrations.filter(r=>!eventFilter||r.eventId===eventFilter);
  const exportRecords=async()=>{try{await exportWorkbook('fellow-event-registrations.xlsx',[{name:'Registrations',headers:['Event ID','Event','Action','Student ID','Name','Email','Programme','Year','Statement','Submitted at (UTC)'],rows:regs.map(r=>[r.eventId,r.eventTitle,r.action,r.studentId,r.name,r.email,r.programme,r.year,r.statement,r.registeredAt])}]);}catch(e){showToast(e.message,'error');}};
  return <section className="academic-section">
    <div className="section-toolbar"><div><h2>Event banners</h2><p className="subtle">Publish event details and choose how students register.</p></div></div>
    <form className="clean-card academic-form" onSubmit={save}>
      <h3>{editing?'Edit banner':'Create banner'}</h3>
      <label>Event title<input required className="input-field" maxLength={180} value={f.title} onChange={e=>set('title',e.target.value)}/></label>
      <div className="academic-grid"><label>Category<input className="input-field" placeholder="Workshop, society, hiring…" value={f.tag} onChange={e=>set('tag',e.target.value)}/></label><label>Date / time<input className="input-field" required placeholder="Date, time and location" value={f.date} onChange={e=>set('date',e.target.value)}/></label></div>
      <label>Short banner summary<textarea className="input-field" required rows={2} maxLength={300} value={f.description} onChange={e=>set('description',e.target.value)}/></label>
      <label>Full event details<textarea className="input-field" required rows={5} maxLength={4000} value={f.details} onChange={e=>set('details',e.target.value)}/></label>
      <label>Background image (JPG, PNG, WebP or GIF, max 5 MB)<input className="input-field" type="file" ref={fileInput} accept="image/png,image/jpeg,image/webp,image/gif" onChange={selectImage}/></label>
      {imagePreview&&<BannerCropEditor key={imagePreview} src={imagePreview} event={f} crop={f.imageCrop} onChange={crop=>set('imageCrop',crop)}/>}
      <label>Registration method<select className="input-field" value={f.registrationMode} onChange={e=>set('registrationMode',e.target.value)}><option value="none">Details only</option><option value="internal">FELLOW registration form (Excel records)</option><option value="external">External registration form link</option></select></label>
      {f.registrationMode!=='none'&&<><label className="check-label"><input type="checkbox" checked={f.registrationsOpen} onChange={e=>set('registrationsOpen',e.target.checked)}/> Registrations open</label><label>Action<select className="input-field" value={f.actionType} onChange={e=>set('actionType',e.target.value)}><option>Register</option><option>Reserve seat</option><option>Apply</option></select></label></>}
      {f.registrationMode==='external'&&<label>Registration form URL<input className="input-field" type="url" required placeholder="https://..." value={f.registrationUrl} onChange={e=>set('registrationUrl',e.target.value)}/><small>External form responses must be exported from its own provider. Use the FELLOW form for records in this admin panel.</small></label>}
      {error&&<p className="form-error" role="alert">{error}</p>}
      <div className="form-actions">{editing&&<button type="button" className="btn btn-secondary btn-sm" onClick={clear}>Cancel edit</button>}<button className="btn btn-lime btn-sm" disabled={busy}><Upload size={15}/>{busy?'Saving…':editing?'Save changes':'Publish banner'}</button></div>
    </form>
    <div className="clean-card roster-panel"><h3>Published banners</h3><div className="table-wrap"><table className="academic-table"><thead><tr><th>Title</th><th>Registration</th><th>Responses</th><th>Actions</th></tr></thead><tbody>{data.carouselEvents.map(e=><tr key={e.id}><td>{e.title}</td><td>{e.registrationMode==='external'?'External':e.registrationMode==='internal'?'FELLOW':'Details only'}{e.registrationMode&&e.registrationMode!=='none'?' · '+(e.registrationsOpen?'Open':'Closed'):''}</td><td>{data.eventRegistrations.filter(r=>r.eventId===e.id).length}</td><td><div className="form-actions"><button className="btn btn-secondary btn-sm" onClick={()=>{setF({...empty,...e,details:e.details||e.description});setEditing(e.id);setFile(null);setError('');if(fileInput.current)fileInput.current.value='';window.scrollTo({top:0,behavior:'smooth'});}}><Edit size={13}/> Edit</button><button className="btn btn-danger btn-sm" onClick={()=>{if(window.confirm('Delete this banner? Registration records will be retained.'))adminDeleteContent('banner',{id:e.id,label:e.title});}}><Trash2 size={13}/> Delete</button></div></td></tr>)}</tbody></table></div></div>
    <div className="clean-card roster-panel"><div className="section-toolbar"><h3>FELLOW registration records ({regs.length})</h3><button className="btn btn-secondary btn-sm" onClick={exportRecords}><Download size={15}/> Export Excel</button></div><label>Filter by event<select className="input-field" value={eventFilter} onChange={e=>setEventFilter(e.target.value)}><option value="">All events</option>{[...new Map([...data.carouselEvents.map(e=>[e.id,e.title]),...data.eventRegistrations.map(r=>[r.eventId,r.eventTitle])])].map(([id,title])=><option key={id} value={id}>{title}</option>)}</select></label>{regs.length===0?<p className="subtle">No internal registrations have been submitted.</p>:<div className="table-wrap"><table className="academic-table"><thead><tr><th>Event</th><th>Name</th><th>Email</th><th>Submission</th><th>Received</th></tr></thead><tbody>{regs.map(r=><tr key={r.id}><td>{r.eventTitle}</td><td>{r.name}</td><td>{r.email}</td><td>{r.statement||r.action}</td><td>{new Date(r.registeredAt).toLocaleString('en-PK',{timeZone:'Asia/Karachi'})}</td></tr>)}</tbody></table></div>}</div>
  </section>;
}
