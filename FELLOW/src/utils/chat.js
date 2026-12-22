// Stable account identifiers are necessary for message ownership. Legacy
// records without a trustworthy author ID are readable but not self-deletable.
export const CHAT_REACTIONS=['👍','❤️','😂','😮','😢','🙏'];
export const MAX_CHAT_LENGTH=4000;
export const isOwnChatMessage=(message,userId)=>Boolean(userId&&message?.authorId===userId);
const knownSeeds={CM1010:{'c-1':['Sarah Jenkins','user-103'],'c-2':['Hasan Tariq','user-101']}};
export function hydrateChatMessages(channels={}){
  return Object.fromEntries(Object.entries(channels).filter(([,list])=>Array.isArray(list)).map(([channel,list])=>[channel,list.map(message=>{
    const seed=knownSeeds[channel]?.[message.id];
    return !message.authorId&&seed&&seed[0]===message.author?{...message,authorId:seed[1]}:message;
  })]));
}
export function deleteOwnedMessage(messages, id, userId, deletedAt=new Date().toISOString()){
  return messages.map(m=>{
    if(m.id!==id||m.deletedAt||!isOwnChatMessage(m,userId))return m;
    // No text, attachment, reaction or quoted content remains in a tombstone.
    return {id:m.id,authorId:m.authorId,author:m.author,authorRole:m.authorRole,authorAvatar:m.authorAvatar,
      timestamp:m.timestamp,createdAt:m.createdAt,text:'',deletedAt};
  });
}
export function toggleMessageReaction(messages,id,userId,emoji){
  if(!userId||!CHAT_REACTIONS.includes(emoji))return messages;
  return messages.map(m=>{
    if(m.id!==id||m.deletedAt||m.authorRole==='system')return m;
    const prior=Array.isArray(m.reactions)?m.reactions:[];
    const existing=prior.find(r=>r.userId===userId);
    const others=prior.filter(r=>r.userId!==userId);
    return {...m,reactions:existing?.emoji===emoji?others:[...others,{userId,emoji}]};
  });
}
export const messageSummary=message=>{
  if(!message||message.deletedAt)return 'Message unavailable';
  return message.text?.trim()||message.attachment?.name||'Attachment';
};
export function chatDateKey(message){
  if(!message.createdAt)return 'earlier';
  const d=new Date(message.createdAt);
  if(Number.isNaN(d.getTime()))return 'earlier';
  return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');
}
export function chatDateLabel(message,now=new Date()){
  if(chatDateKey(message)==='earlier')return 'Earlier messages';
  const date=new Date(message.createdAt),today=chatDateKey({createdAt:now});
  if(chatDateKey(message)===today)return 'Today';
  const yesterday=new Date(now);yesterday.setDate(yesterday.getDate()-1);
  if(chatDateKey(message)===chatDateKey({createdAt:yesterday}))return 'Yesterday';
  return date.toLocaleDateString(undefined,{day:'numeric',month:'long',year:date.getFullYear()===now.getFullYear()?undefined:'numeric'});
}
