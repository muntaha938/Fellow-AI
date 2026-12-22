// Contact details must be institution-approved; never infer an email or profile URL.
export function normalizeFacultyContact(fields={}){
  const email=String(fields?.email||'').trim();
  const rawLinkedin=String(fields?.linkedin||'').trim();
  // Restrict addresses to a single ordinary mailbox, with no mailto header separators.
  if(email&&(email.length>254||!/^[A-Za-z0-9_+.-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/.test(email)))
    return {ok:false,error:'Enter one valid faculty email address.'};
  let linkedin='';
  if(rawLinkedin){
    try{
      const u=new URL(rawLinkedin);
      if(u.protocol!=='https:'||!['linkedin.com','www.linkedin.com'].includes(u.hostname)||
        u.username||u.password||u.port||!/^\/in\/[A-Za-z0-9%_-]+\/?$/.test(u.pathname))throw new Error();
      // A clean personal profile link; discard tracking params and fragments.
      linkedin='https://www.linkedin.com'+u.pathname.replace(/\/$/,'')+'/';
    }catch{return {ok:false,error:'Enter an HTTPS LinkedIn personal profile link, such as https://www.linkedin.com/in/profile-name/.'};}
  }
  return {ok:true,contact:{email,linkedin}};
}

export function validFacultyContacts(directory,raw){
  return Object.fromEntries(directory.flatMap(f=>{
    if(!raw||!Object.hasOwn(raw,f.id))return [];
    const result=normalizeFacultyContact(raw[f.id]);
    return result.ok?[[f.id,result.contact]]:[];
  }));
}

export function withFacultyContacts(directory,published={},overrides={}){
  const contacts={...validFacultyContacts(directory,published),...validFacultyContacts(directory,overrides)};
  return directory.map(f=>({...f,email:contacts[f.id]?.email||null,linkedin:contacts[f.id]?.linkedin||null}));
}

export function facultyMessageLink(email,subject,body){
  const validated=normalizeFacultyContact({email});
  const title=String(subject||'').trim(),message=String(body||'').trim();
  if(!validated.ok||!validated.contact.email||!title||!message||title.length>120||message.length>1600||/[\r\n]/.test(title))return '';
  return 'mailto:'+validated.contact.email.replace(/\+/g,'%2B')+'?subject='+encodeURIComponent(title)+'&body='+encodeURIComponent(message.replace(/\r?\n/g,'\r\n'));
}
