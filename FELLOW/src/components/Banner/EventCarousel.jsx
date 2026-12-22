import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Calendar, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { EventDetails,useBannerImage } from '../Events/EventDetails';
import { safeHttpUrl } from '../../utils/campus';
import { bannerCropStyle } from '../../utils/bannerCrop';

export const EventCarousel = () => {
  const { data } = useApp();
  const [currentIndex, setCurrentIndex] = useState(0);
  const events = data.carouselEvents || [];
  const [selected,setSelected]=useState(null);
  const [paused,setPaused]=useState(false);
  const activeIndex=events.length?currentIndex%events.length:0;
  const currentEvent=events[activeIndex];
  const image=useBannerImage(currentEvent);
  const showcase=currentEvent?.id==='evt-logic-unlocked-26';
  const originalPoster=showcase&&!currentEvent?.imageCrop;

  useEffect(() => {
    if (events.length <= 1 || selected || paused) return;
    const timer = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % events.length);
    }, showcase ? 12000 : 5000);
    return () => clearInterval(timer);
  }, [events,selected,paused,activeIndex,showcase]);

  if (events.length === 0) return null;
  const registrationOpen=currentEvent.registrationsOpen&&currentEvent.registrationMode!=='none';
  const directLink=registrationOpen&&currentEvent.registrationMode==='external'?safeHttpUrl(currentEvent.registrationUrl):'';
  const buttonText=registrationOpen?(currentEvent.actionType==='Apply'?'Apply now':currentEvent.actionType==='Reserve seat'?'Reserve a seat':'Click to register'):'View details';

  return (
    <section className={'event-banner'+(originalPoster?' event-banner-showcase':'')} aria-label="Campus announcements" onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)} onFocusCapture={()=>setPaused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setPaused(false);}}>
      <button type="button" className="event-banner-hit" aria-label={'View details: '+currentEvent.title} onClick={()=>setSelected(currentEvent)}/>
      {image && <img
        key={image}
        className="event-banner-image"
        style={currentEvent.imageCrop?bannerCropStyle(currentEvent.imageCrop):undefined}
        src={image}
        alt=""
        onError={event => { event.currentTarget.style.visibility = 'hidden'; }}
      />}
      <div className="event-banner-overlay" aria-hidden="true" />
      <div className="event-banner-content">
        <div className="event-banner-meta">
          <span className="event-banner-tag">{currentEvent.tag}</span>
          <span className="event-banner-date"><Calendar size={13} aria-hidden="true" /> {currentEvent.date}</span>
        </div>
        <h2>{currentEvent.title}</h2>
        <p>{currentEvent.description}</p>
        {directLink?<a className="btn btn-sm event-banner-cta" href={directLink} target="_blank" rel="noopener noreferrer"><span>{buttonText}</span><ExternalLink size={13} aria-hidden="true"/></a>:<button type="button" onClick={() => setSelected(currentEvent)} className="btn btn-sm event-banner-cta"><span>{buttonText}</span><ExternalLink size={13} aria-hidden="true"/></button>}
      </div>
      {events.length > 1 && <>
        <button type="button" className="event-banner-arrow event-banner-prev" aria-label="Previous announcement" onClick={() => setCurrentIndex(prev => (prev - 1 + events.length) % events.length)}>
          <ChevronLeft size={16} aria-hidden="true" />
        </button>
        <button type="button" className="event-banner-arrow event-banner-next" aria-label="Next announcement" onClick={() => setCurrentIndex(prev => (prev + 1) % events.length)}>
          <ChevronRight size={16} aria-hidden="true" />
        </button>
        <div className="event-banner-indicators">
          {events.map((event, idx) => (
            <button
              key={event.id || idx}
              type="button"
              aria-label={`Announcement ${idx + 1}: ${event.title}`}
              aria-current={idx === activeIndex ? 'true' : undefined}
              onClick={() => setCurrentIndex(idx)}
            />
          ))}
        </div>
      </>}
      {selected&&<EventDetails event={selected} onClose={()=>setSelected(null)}/>}
    </section>
  );
};
