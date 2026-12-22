import React,{useState,useRef,useEffect,useLayoutEffect} from 'react';
import {createPortal} from 'react-dom';
import {useApp} from '../../context/AppContext';
import {Avatar} from '../common/Avatar';
import {ModalBackdrop} from '../common/ModalBackdrop';
import {saveFile,loadFile,removeFile,kindOf,prettySize,MAX_BYTES,validatePdf} from '../../utils/fileStore';
import {CHAT_REACTIONS,MAX_CHAT_LENGTH,isOwnChatMessage,messageSummary,chatDateKey,chatDateLabel} from '../../utils/chat';
import {Send,Paperclip,Flag,Pin,Smile,FileText,HelpCircle,X,Download,MoreHorizontal,Reply,Trash2,Users,MessageCircle,ArrowDown,Image as ImageIcon,ShieldAlert,Ban} from 'lucide-react';

const EMPTY=[];
const EMOJI_GROUPS=[
  {name:'Faces',emojis:'😀 😃 😄 😁 😆 😅 😂 🤣 😊 🙂 🙃 😉 😍 🥰 🤩 😎 🤔 🤨 😐 😶 🙄 😏 😬 😴 😮 😯 😲 😳 🥹 😢 😭 😤 😡 🤯 🥳 😇'.split(' ')},
  {name:'Gestures',emojis:'👍 👎 👌 ✌️ 🤞 🤟 🤘 👋 🤝 👏 🙌 👐 🙏 💪 ✍️ 👀 👋'.split(' ').filter((e,i,a)=>a.indexOf(e)===i)},
  {name:'Hearts',emojis:'❤️ 🧡 💛 💚 💙 💜 🤍 🖤 🤎 💖 💗 💓 💕 💞 💔 ✨ 🔥 💯 ⭐ 🎉'.split(' ')},
  {name:'Study',emojis:'📚 📖 📝 ✏️ 📌 📐 📏 🎓 💡 🧠 💻 🖥️ ⌨️ 🧪 🔬 📊 📈 🗓️ ⏰ ✅ ❌ ❓ 🚀 🏆 🎯 ☕'.split(' ')},
];

function Attachment({att,onLoad}){
  const [url,setUrl]=useState(null),[missing,setMissing]=useState(false);
  useEffect(()=>{
    let objectUrl,dead=false;
    loadFile(att.id).then(blob=>{if(dead)return;if(!blob){setMissing(true);return;}objectUrl=URL.createObjectURL(blob);setUrl(objectUrl);}).catch(()=>{if(!dead)setMissing(true);});
    return()=>{dead=true;if(objectUrl)URL.revokeObjectURL(objectUrl);};
  },[att.id]);
  if(att.kind==='image'){
    return url?<a className="chat-image-link" href={url} download={att.name} title={'Download '+att.name}><img src={url} alt={att.name} onLoad={onLoad}/></a>:
      <div className="chat-file-placeholder"><ImageIcon size={22}/>{missing?'Image unavailable':'Loading image…'}</div>;
  }
  return <div className="chat-file-card"><div className="chat-file-icon"><FileText size={23}/></div><div className="chat-file-info"><strong title={att.name}>{att.name}</strong><span>{missing?'File unavailable':'PDF · '+prettySize(att.size)}</span></div>
    {url&&<><a href={url} target="_blank" rel="noopener noreferrer" className="chat-file-open">Open</a><a href={url} download={att.name} className="chat-icon-button" aria-label={'Download '+att.name}><Download size={17}/></a></>}
  </div>;
}

function EmojiPicker({onSelect,onClose}){
  const [category,setCategory]=useState(0);
  return <section className="chat-emoji-picker" role="dialog" aria-label="Emoji picker">
    <header><strong>Emoji</strong><button type="button" className="chat-icon-button" onClick={onClose} aria-label="Close emoji picker"><X size={16}/></button></header>
    <div className="chat-emoji-tabs" role="group" aria-label="Emoji categories">{EMOJI_GROUPS.map((g,i)=><button type="button" key={g.name} aria-pressed={category===i} onClick={()=>setCategory(i)}>{g.name}</button>)}</div>
    <div className="chat-emoji-grid">{EMOJI_GROUPS[category].emojis.map(emoji=><button type="button" key={emoji} aria-label={'Insert '+emoji} onClick={()=>onSelect(emoji)}>{emoji}</button>)}</div>
  </section>;
}

function MessageMenu({anchor,message,mine,queryLabel,onClose,onReply,onReact,onQuery,onReport,onDelete}){
  const menuRef=useRef(null),closeRef=useRef(onClose);
  closeRef.current=onClose;
  useLayoutEffect(()=>{
    const menu=menuRef.current;
    if(!anchor?.isConnected||!menu){closeRef.current();return;}
    const rect=anchor.getBoundingClientRect();
    const width=menu.offsetWidth,height=menu.offsetHeight,gap=7,margin=10;
    const top=rect.bottom+height+gap>innerHeight-margin?Math.max(margin,rect.top-height-gap):rect.bottom+gap;
    menu.style.top=top+'px';menu.style.left=Math.max(margin,Math.min(innerWidth-width-margin,rect.right-width))+'px';
    menu.querySelector('button')?.focus({preventScroll:true});
    function outside(e){if(!menu.contains(e.target)&&!anchor.contains(e.target))closeRef.current();}
    function keyboard(e){if(e.key==='Escape'){e.stopPropagation();closeRef.current();anchor.focus({preventScroll:true});}}
    function move(e){if(!(e.target instanceof Node)||!menu.contains(e.target))closeRef.current();}
    document.addEventListener('pointerdown',outside);document.addEventListener('keydown',keyboard);
    window.addEventListener('resize',move);window.addEventListener('scroll',move,true);
    return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',keyboard);window.removeEventListener('resize',move);window.removeEventListener('scroll',move,true);};
  },[anchor]);
  return createPortal(<div className="chat-message-menu" ref={menuRef} role="dialog" aria-label={'Message actions for '+message.author}>
    <div className="chat-quick-reactions" role="group" aria-label="React to message">{CHAT_REACTIONS.map(emoji=><button key={emoji} type="button" aria-label={'React '+emoji} onClick={()=>{onReact(emoji);onClose();}}>{emoji}</button>)}</div>
    <button type="button" onClick={()=>{onReply();onClose();}}><Reply size={16}/> Reply</button>
    {message.text?.trim()&&<button type="button" onClick={()=>{onQuery();onClose();}}><HelpCircle size={16}/> {queryLabel}</button>}
    {!mine&&<button type="button" onClick={()=>{onReport();onClose();}}><Flag size={16}/> Report message</button>}
    {mine&&<button type="button" className="chat-danger" onClick={()=>{onDelete();onClose();}}><Trash2 size={16}/> Delete message</button>}
  </div>,document.body);
}

function ChatReactionPills({message,userId,onReact}){
  const list=Array.isArray(message.reactions)?message.reactions:EMPTY;
  return list.length>0&&<div className="chat-reactions">{CHAT_REACTIONS.map(emoji=>{
    const reactions=list.filter(r=>r.emoji===emoji);
    return reactions.length>0&&<button type="button" key={emoji} aria-label={emoji+' '+reactions.length+' reactions'} aria-pressed={reactions.some(r=>r.userId===userId)} onClick={()=>onReact(emoji)}>{emoji}<span>{reactions.length}</span></button>;
  })}</div>;
}

function ChatPanel({channelKey,titleOverride}){
  const {data,sessionUser,activeModule,sendChatMessage,deleteChatMessage,reactToChatMessage,reportContent,convertChatToQuery,showToast}=useApp();
  const messages=data.chatMessages[channelKey]||EMPTY;
  const common=channelKey==='GENERAL_LOUNGE';
  const title=common?'Common Room':titleOverride||activeModule?.title||'Module chat';
  const [input,setInput]=useState(''),[pending,setPending]=useState(null),[sending,setSending]=useState(false),[dragging,setDragging]=useState(false);
  const [picker,setPicker]=useState(false),[menu,setMenu]=useState(null),[replyId,setReplyId]=useState(null),[deleteId,setDeleteId]=useState(null),[showRules,setShowRules]=useState(false),[atBottom,setAtBottom]=useState(true);
  const viewportRef=useRef(null),inputRef=useRef(null),fileRef=useRef(null),pickerRef=useRef(null),nearBottom=useRef(true),mounted=useRef(true),busy=useRef(false),selection=useRef({start:0,end:0});
  const chosenReply=messages.find(m=>m.id===replyId&&!m.deletedAt);
  const chosenMenu=messages.find(m=>m.id===menu?.id&&!m.deletedAt);
  const chosenDelete=messages.find(m=>m.id===deleteId&&!m.deletedAt&&isOwnChatMessage(m,sessionUser?.id));
  const messageById=new Map(messages.map(m=>[m.id,m]));
  const scrollLatest=(smooth=false)=>{
    const el=viewportRef.current;
    if(el)el.scrollTo({top:el.scrollHeight,behavior:smooth?'smooth':'auto'});
  };
  useLayoutEffect(()=>{scrollLatest();},[]);
  useLayoutEffect(()=>{if(nearBottom.current||isOwnChatMessage(messages.at(-1),sessionUser?.id))scrollLatest();},[messages.length,messages.at(-1)?.id]);
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
  useEffect(()=>()=>{if(pending?.preview)URL.revokeObjectURL(pending.preview);},[pending?.preview]);
  useEffect(()=>{
    if(!picker)return;
    const outside=e=>{if(!pickerRef.current?.contains(e.target))setPicker(false);};
    const key=e=>{if(e.key==='Escape'){setPicker(false);inputRef.current?.focus({preventScroll:true});}};
    document.addEventListener('pointerdown',outside);document.addEventListener('keydown',key);
    return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',key);};
  },[picker]);

  function updateScroll(){
    const el=viewportRef.current;if(!el)return;
    const near=el.scrollHeight-el.clientHeight-el.scrollTop<90;
    nearBottom.current=near;setAtBottom(near);
  }
  async function pickFile(file){
    if(!file||busy.current)return;
    const kind=kindOf(file);
    if(!kind||file.type==='image/svg+xml'||/\.svgz?$/i.test(file.name))return showToast('Attach a PDF or a regular image (not SVG).','error');
    if(!file.size||file.size>MAX_BYTES)return showToast('Choose a nonempty file no larger than 15 MB.','error');
    if(kind==='pdf'){try{await validatePdf(file);}catch(e){return showToast(e.message,'error');}}
    if(mounted.current)setPending({file,kind,preview:kind==='image'?URL.createObjectURL(file):null});
  }
  function onPaste(e){
    const file=[...(e.clipboardData?.files||[])][0];
    if(file){e.preventDefault();pickFile(file);}
  }
  async function handleSend(e){
    e?.preventDefault();
    if(busy.current||(!input.trim()&&!pending))return;
    busy.current=true;setSending(true);setPicker(false);
    let attachment=null;
    try{
      if(pending){
        const id='chat-'+(globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2));
        await saveFile(id,pending.file);
        attachment={id,kind:pending.kind,name:pending.file.name,size:pending.file.size,mime:pending.file.type};
      }
      if(!mounted.current){if(attachment)await removeFile(attachment.id);return;}
      const success=sendChatMessage(channelKey,input,null,null,attachment,chosenReply?.id||null);
      if(!success){if(attachment)await removeFile(attachment.id);return;}
      nearBottom.current=true;setInput('');setPending(null);setReplyId(null);
      selection.current={start:0,end:0};requestAnimationFrame(()=>{scrollLatest();inputRef.current?.focus({preventScroll:true});});
    }catch{showToast('Could not save your message or attachment. Try again.','error');}
    finally{busy.current=false;if(mounted.current)setSending(false);}
  }
  function insertEmoji(emoji){
    const start=inputRef.current?.selectionStart??selection.current.start,end=inputRef.current?.selectionEnd??selection.current.end;
    const next=input.slice(0,start)+emoji+input.slice(end);
    if(next.length>MAX_CHAT_LENGTH)return;
    setInput(next);setPicker(false);
    requestAnimationFrame(()=>{const el=inputRef.current;if(el){el.focus({preventScroll:true});el.setSelectionRange(start+emoji.length,start+emoji.length);selection.current={start:start+emoji.length,end:start+emoji.length};}});
  }
  function scrollToMessage(id){
    const el=viewportRef.current, target=el?.querySelector('[data-chat-id="'+CSS.escape(id)+'"]');
    if(!target)return;
    const t=target.getBoundingClientRect(),v=el.getBoundingClientRect();
    el.scrollTo({top:el.scrollTop+t.top-v.top-(el.clientHeight-target.offsetHeight)/2,behavior:'smooth'});
  }
  const rememberSelection=e=>{selection.current={start:e.currentTarget.selectionStart??input.length,end:e.currentTarget.selectionEnd??input.length};};
  function replyTo(message){setReplyId(message.id);setPicker(false);requestAnimationFrame(()=>inputRef.current?.focus({preventScroll:true}));}
  const pinned=messages.find(m=>m.isPinned&&!m.deletedAt);
  return <section className={'clean-card fellow-chat'+(dragging?' chat-dragging':'')} aria-label={title+' chat'} onDragOver={e=>{if([...e.dataTransfer.types].includes('Files')){e.preventDefault();setDragging(true);}}} onDragLeave={e=>{if(!e.currentTarget.contains(e.relatedTarget))setDragging(false);}} onDrop={e=>{e.preventDefault();setDragging(false);pickFile(e.dataTransfer.files?.[0]);}}>
    {dragging&&<div className="chat-drop-overlay"><Paperclip size={30}/> Drop a PDF or image here</div>}
    <header className="chat-header">
      <div className="chat-group-avatar">{common?<Users size={23}/>:<MessageCircle size={24}/>}</div>
      <div className="chat-heading"><h2>{title}</h2><p>{common?'Campus-wide group':(activeModule?.code?activeModule.code+' · ':'')+(activeModule?.currentSemester||'Module group')}</p></div>
      <button type="button" className="chat-guidelines-button" onClick={()=>setShowRules(true)} aria-label="Chat guidelines"><ShieldAlert size={19}/><span>Guidelines</span></button>
    </header>
    {pinned&&<button className="chat-pinned" type="button" onClick={()=>scrollToMessage(pinned.id)}><Pin size={15}/><span>{pinned.text}</span></button>}
    <div className="chat-history-wrap">
      <div className="chat-history" ref={viewportRef} role="log" aria-label="Chat messages" aria-live="polite" onScroll={updateScroll}>
        {!messages.length&&<div className="chat-empty"><MessageCircle size={30}/><h3>No messages yet</h3><p>Start a conversation with {common?'students across campus':'your module group'}.</p></div>}
        {messages.map((msg,index)=>{
          const mine=isOwnChatMessage(msg,sessionUser?.id),dateChanged=index===0||chatDateKey(msg)!==chatDateKey(messages[index-1]);
          const system=msg.authorRole==='system';
          const quoted=msg.replyToId?messageById.get(msg.replyToId):null;
          const timestamp=msg.createdAt&&!Number.isNaN(new Date(msg.createdAt).getTime())?new Date(msg.createdAt).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):msg.timestamp;
          return <React.Fragment key={msg.id}>
            {dateChanged&&<div className="chat-date-divider"><span>{chatDateLabel(msg)}</span></div>}
            {system?<div className="chat-system-message" data-chat-id={msg.id}><ShieldAlert size={15}/><span>{msg.text}</span></div>:
              <article className={'chat-message-row'+(mine?' chat-mine':'')} data-chat-id={msg.id}>
                {!mine&&<Avatar user={{name:msg.author,avatar:msg.authorAvatar}} size={31}/>}
                <div className={'chat-bubble-group'+(msg.deletedAt?' chat-deleted':'')}>
                  <div className="chat-bubble">
                    {!mine&&<div className="chat-sender"><strong>{msg.author}</strong>{['senior','moderator'].includes(msg.authorRole)&&<span>{msg.authorRole==='senior'?'Mentor':'Moderator'}</span>}</div>}
                    {!msg.deletedAt&&<button type="button" className="chat-bubble-menu-toggle" aria-label={'Message actions for '+(mine?'your message':msg.author)} aria-expanded={menu?.id===msg.id} onClick={e=>setMenu(menu?.id===msg.id?null:{id:msg.id,anchor:e.currentTarget})}><MoreHorizontal size={17}/></button>}
                    {msg.deletedAt?<div className="chat-deleted-text"><Ban size={15}/> {mine?'You deleted this message':'This message was deleted'}</div>:<>
                      {msg.replyToId&&<button type="button" className="chat-quoted-message" disabled={!quoted||!!quoted.deletedAt} onClick={()=>scrollToMessage(msg.replyToId)}><strong>{quoted&&!quoted.deletedAt?(isOwnChatMessage(quoted,sessionUser?.id)?'You':quoted.author):'Deleted message'}</strong><span>{messageSummary(quoted)}</span></button>}
                      {msg.text&&<p className="chat-message-text">{msg.text}</p>}
                      {msg.attachment&&<Attachment key={msg.attachment.id} att={msg.attachment} onLoad={()=>{if(nearBottom.current)scrollLatest();}}/>}
                    </>}
                    <div className="chat-message-meta"><time dateTime={msg.createdAt||undefined}>{timestamp}</time></div>
                  </div>
                  {!msg.deletedAt&&<ChatReactionPills message={msg} userId={sessionUser?.id} onReact={emoji=>reactToChatMessage(channelKey,msg.id,emoji)}/>}
                </div>
              </article>}
          </React.Fragment>;
        })}
      </div>
      {!atBottom&&<button className="chat-jump-latest" type="button" onClick={()=>scrollLatest(true)} aria-label="Jump to latest messages"><ArrowDown size={18}/></button>}
    </div>
    <footer className="chat-footer">
      {chosenReply&&<div className="chat-reply-preview"><Reply size={18}/><div><strong>Replying to {isOwnChatMessage(chosenReply,sessionUser?.id)?'yourself':chosenReply.author}</strong><span>{messageSummary(chosenReply)}</span></div><button className="chat-icon-button" type="button" aria-label="Cancel reply" onClick={()=>setReplyId(null)}><X size={17}/></button></div>}
      {pending&&<div className="chat-pending-file">{pending.preview?<img src={pending.preview} alt="Attachment preview"/>:<FileText size={28}/>}<div><strong>{pending.file.name}</strong><span>{prettySize(pending.file.size)} · Ready to send</span></div><button type="button" className="chat-icon-button" disabled={sending} aria-label="Remove attachment" onClick={()=>setPending(null)}><X size={17}/></button></div>}
      <form className="chat-compose" onSubmit={handleSend}>
        <div className="chat-emoji-anchor" ref={pickerRef}><button type="button" className="chat-icon-button" aria-label="Add emojis" aria-expanded={picker} disabled={sending} onClick={()=>setPicker(v=>!v)}><Smile size={23}/></button>
          {picker&&<EmojiPicker onSelect={insertEmoji} onClose={()=>setPicker(false)}/>}
        </div>
        <input type="file" ref={fileRef} accept="application/pdf,image/*" hidden onChange={e=>{pickFile(e.target.files?.[0]);e.target.value='';}}/>
        <button type="button" className="chat-icon-button" aria-label="Attach a PDF or image" disabled={sending} onClick={()=>fileRef.current?.click()}><Paperclip size={21}/></button>
        <textarea ref={inputRef} className="chat-message-input" rows={1} aria-label="Type a message" placeholder="Type a message…" maxLength={MAX_CHAT_LENGTH} disabled={sending} value={input} onChange={e=>{setInput(e.target.value);rememberSelection(e);}} onSelect={rememberSelection} onPaste={onPaste} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();handleSend();}}}/>
        <button type="submit" className="chat-send" aria-label="Send message" disabled={sending||(!input.trim()&&!pending)}><Send size={20}/></button>
      </form>
    </footer>
    {chosenMenu&&<MessageMenu key={chosenMenu.id} anchor={menu.anchor} message={chosenMenu} mine={isOwnChatMessage(chosenMenu,sessionUser?.id)} queryLabel={common?'Save to '+(activeModule?.code||'current module')+' queries':'Save as Query'} onClose={()=>setMenu(null)} onReply={()=>replyTo(chosenMenu)} onReact={emoji=>reactToChatMessage(channelKey,chosenMenu.id,emoji)} onQuery={()=>convertChatToQuery(chosenMenu.text)} onReport={()=>reportContent('Chat Message',chosenMenu.id,messageSummary(chosenMenu),chosenMenu.author)} onDelete={()=>setDeleteId(chosenMenu.id)}/>}
    {chosenDelete&&<ModalBackdrop label="Delete message" onClose={()=>setDeleteId(null)}><div className="modal-content academic-form chat-confirm"><h2>Delete this message?</h2><p className="subtle">Its contents and any attachment will be removed from this chat. A deleted-message marker will remain.</p><div className="form-actions"><button type="button" className="btn btn-secondary btn-sm" onClick={()=>setDeleteId(null)}>Cancel</button><button type="button" className="btn btn-danger btn-sm" onClick={()=>{deleteChatMessage(channelKey,chosenDelete.id);setDeleteId(null);}}>Delete message</button></div></div></ModalBackdrop>}
    {showRules&&<ModalBackdrop label="Chat guidelines" onClose={()=>setShowRules(false)}><div className="modal-content academic-form chat-confirm"><h2>Chat guidelines</h2><p>Respect your fellow students. Harassment, abusive messages and flagged language are not allowed.</p><p className="subtle">Use the message menu to report content or save an academic question to Queries / Doubts. Chat messages and attachments in this prototype are saved on this browser.</p><button className="btn btn-secondary btn-sm" type="button" onClick={()=>setShowRules(false)}>Close</button></div></ModalBackdrop>}
  </section>;
}

export function LiveChat({channelKeyOverride,titleOverride}){
  const {activeModuleId}=useApp();
  const channelKey=channelKeyOverride||activeModuleId;
  return <ChatPanel key={channelKey} channelKey={channelKey} titleOverride={titleOverride}/>;
}
