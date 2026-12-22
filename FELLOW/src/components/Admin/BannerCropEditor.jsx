import React,{useRef,useState} from 'react';
import { Calendar, Move, RotateCcw, ZoomIn } from 'lucide-react';
import { DEFAULT_BANNER_CROP, bannerCropStyle, cropOverflow, dragBannerCrop, normalizeBannerCrop } from '../../utils/bannerCrop';

export function BannerCropEditor({src,event,crop,onChange}) {
  const frame=useRef(null),image=useRef(null),drag=useRef(null);
  const [dragging,setDragging]=useState(false);
  const [imageError,setImageError]=useState(false);
  const value=normalizeBannerCrop(crop);
  const change=(key,n)=>onChange(normalizeBannerCrop({...value,[key]:Number(n)}));
  const start=e=>{
    if(e.button!==0||!image.current?.naturalWidth||!frame.current) return;
    const {width,height}=frame.current.getBoundingClientRect();
    drag.current={pointerId:e.pointerId, x:e.clientX,y:e.clientY,start:value,
      overflow:cropOverflow(width,height,image.current.naturalWidth,image.current.naturalHeight,value.zoom)};
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };
  const move=e=>{
    const d=drag.current;
    if(!d||d.pointerId!==e.pointerId)return;
    onChange(dragBannerCrop(d.start,e.clientX-d.x,e.clientY-d.y,d.overflow));
  };
  const end=e=>{
    if(drag.current?.pointerId!==e.pointerId)return;
    drag.current=null;
    setDragging(false);
  };
  const registrationOpen=event.registrationsOpen&&event.registrationMode!=='none';
  return <section className="banner-crop-editor" aria-label="Background crop editor">
    <div className="section-toolbar"><h3><Move size={17}/> Crop & position background</h3><button type="button" className="btn btn-secondary btn-sm" onClick={()=>onChange({...DEFAULT_BANNER_CROP})}><RotateCcw size={15}/> Reset crop</button></div>
    <p className="subtle">Drag the image to choose the visible area. Zoom in for a tighter crop. The original upload is retained.</p>
    <div ref={frame} className={'event-banner banner-crop-frame'+(dragging?' is-dragging':'')} onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}>
      {!imageError&&<img ref={image} className="event-banner-image" src={src} style={bannerCropStyle(value)} alt="" draggable={false} onError={()=>setImageError(true)}/>}
      <div className="event-banner-overlay" aria-hidden="true"/>
      <div className="event-banner-content" aria-hidden="true">
        <div className="event-banner-meta"><span className="event-banner-tag">{event.tag||'Campus event'}</span><span className="event-banner-date"><Calendar size={13}/>{event.date||'Date and time'}</span></div>
        <h2>{event.title||'Your event title'}</h2>
        <p>{event.description||'Your banner summary appears here.'}</p>
        <span className="btn btn-sm event-banner-cta">{registrationOpen?(event.actionType==='Apply'?'Apply now':event.actionType==='Reserve seat'?'Reserve a seat':'Click to register'):'View details'}</span>
      </div>
      <span className="banner-crop-grip"><Move size={14}/> Drag image</span>
    </div>
    {imageError&&<p className="form-error" role="alert">This image could not be previewed. Try another image.</p>}
    <div className="banner-crop-controls">
      <label><span><ZoomIn size={15}/> Zoom <strong>{value.zoom.toFixed(2)}×</strong></span><input type="range" min="1" max="3" step=".05" value={value.zoom} onChange={e=>change('zoom',e.target.value)}/></label>
      <label><span>Horizontal position <strong>{Math.round(value.x)}%</strong></span><input type="range" min="0" max="100" step="1" value={Math.round(value.x)} onChange={e=>change('x',e.target.value)}/></label>
      <label><span>Vertical position <strong>{Math.round(value.y)}%</strong></span><input type="range" min="0" max="100" step="1" value={Math.round(value.y)} onChange={e=>change('y',e.target.value)}/></label>
    </div>
    {!crop&&<button type="button" className="btn btn-secondary btn-sm" onClick={()=>onChange({...value})}>Use this framing</button>}
    <p className="subtle">Framing responds to different screen sizes. Publish or save changes below to apply it.</p>
  </section>;
}
