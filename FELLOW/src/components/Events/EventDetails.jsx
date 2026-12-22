import React,{useEffect,useState} from 'react';
import {useApp} from '../../context/AppContext';
import {ModalBackdrop} from '../common/ModalBackdrop';
import {safeHttpUrl} from '../../utils/campus';
import {loadFile} from '../../utils/fileStore';
import {ExternalLink,X} from 'lucide-react';

export const useBannerImage=event=>{
  const [src,setSrc]=useState(event?.image||'');
  useEffect(()=>{
    let cancelled=false,url='';
    setSrc(event?.image||'');
    if(event?.imageId)loadFile(event.imageId).then(blob=>{if(!cancelled&&blob){url=URL.createObjectURL(blob);setSrc(url);}}).catch(()=>{});
    return()=>{cancelled=true;if(url)URL.revokeObjectURL(url);};
  },[event?.image,event?.imageId]);
  return src;
};
export function EventDetails({event,onClose}){
  const {sessionUser,data,registerEvent}=useApp();
  const src=useBannerImage(event);
  const showcase=event.id==='evt-logic-unlocked-26';
  const [statement,setStatement]=useState(''),[error,setError]=useState(''),[done,setDone]=useState(false);
  const registered=done||data.eventRegistrations.some(r=>r.eventId===event.id&&r.userId===sessionUser.id);
  const link=safeHttpUrl(event.registrationUrl);
  const open=event.registrationsOpen&&['external','internal'].includes(event.registrationMode);
  return <ModalBackdrop label="Event details" onClose={onClose}><article className="modal-content academic-form event-detail">
    <div className="section-toolbar"><span className="subtle">{event.tag||'Campus event'}</span><button type="button" className="plain-icon" aria-label="Close event" onClick={onClose}><X/></button></div>
    {!showcase&&src&&<img className="event-detail-image" src={src} alt="" onError={e=>e.currentTarget.style.display='none'}/>}
    <h2>{event.title}</h2><p className="subtle">{event.date}</p><p className="event-detail-copy">{event.details||event.description}</p>
    {showcase&&src&&<a href={src} target="_blank" rel="noopener noreferrer" aria-label="Open full LOGIC UNLOCKED event poster"><img className="event-detail-image event-detail-poster" src={src} alt="LOGIC UNLOCKED ’26 official exhibition poster" onError={e=>e.currentTarget.style.display='none'}/></a>}
    {registered?<div className="event-confirmation" role="status">Your {event.actionType==='Apply'?'application':'registration'} has been recorded.</div>:open&&event.registrationMode==='external'&&link?
      <><a className="btn btn-lime btn-sm" href={link} target="_blank" rel="noopener noreferrer">{event.actionType==='Apply'?'Apply now':event.actionType==='Reserve seat'?'Reserve a seat':'Click to register'} <ExternalLink size={15}/></a><p className="subtle">The form opens on the organizer’s website. Submission records are managed there.</p></>:open&&event.registrationMode==='internal'?
      <form className="academic-form event-registration" onSubmit={e=>{e.preventDefault();setError('');const r=registerEvent(event.id,statement);if(!r.ok)setError(r.error);else setDone(true);}}><h3>{event.actionType==='Apply'?'Application':'Registration'}</h3><p className="subtle">{sessionUser.name} · {sessionUser.email}</p><label>{event.actionType==='Apply'?'Application statement':'Notes (optional)'}<textarea className="input-field" rows={3} maxLength={2000} required={event.actionType==='Apply'} value={statement} onChange={e=>setStatement(e.target.value)}/></label>{error&&<p className="form-error" role="alert">{error}</p>}<button className="btn btn-lime btn-sm" type="submit">{event.actionType==='Apply'?'Submit application':event.actionType==='Reserve seat'?'Reserve seat':'Confirm registration'}</button></form>:
      (event.registrationMode==='none'?null:<p className="subtle">{event.registrationMode?'Registration is closed.':'No registration form has been provided for this announcement.'}</p>)}
  </article></ModalBackdrop>;
}
