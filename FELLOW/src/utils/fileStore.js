// Tiny IndexedDB blob store so uploaded PDFs/images survive reloads without filling localStorage.
const DB = 'fellow_files', STORE = 'files';
const open = () => new Promise((res, rej) => {
  const r = indexedDB.open(DB, 1);
  r.onupgradeneeded = () => r.result.createObjectStore(STORE);
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
});
export const saveFile = async (id, blob) => {
  const db = await open();
  return new Promise((res, rej) => { const t = db.transaction(STORE, 'readwrite'); t.objectStore(STORE).put(blob, id); t.oncomplete = () => {db.close();res(id);}; t.onerror = () => {db.close();rej(t.error);}; });
};
export const loadFile = async (id) => {
  const db = await open();
  return new Promise((res, rej) => { const q = db.transaction(STORE).objectStore(STORE).get(id); q.onsuccess = () => {db.close();res(q.result || null);}; q.onerror = () => {db.close();rej(q.error);}; });
};
export const MAX_BYTES = 15 * 1024 * 1024;
export const kindOf = (f) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name) ? 'pdf' : f.type.startsWith('image/') ? 'image' : null;
export const prettySize = (n) => n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';

export const removeFile = async id => {
  const db = await open();
  return new Promise((resolve,reject)=>{
    const t=db.transaction(STORE,'readwrite');
    t.objectStore(STORE).delete(id);
    t.oncomplete=()=>{db.close();resolve();}; t.onerror=()=>{db.close();reject(t.error);};
  });
};
export const validatePdf = async file => {
  if (!file || !/\.pdf$/i.test(file.name) || (file.type && file.type!=='application/pdf')) throw new Error('Please select a PDF file.');
  if (!file.size || file.size>MAX_BYTES) throw new Error('PDF must be nonempty and no larger than 15 MB.');
  const header=await file.slice(0,1024).text();
  if (!header.includes('%PDF-')) throw new Error('The file does not contain a valid PDF header.');
};
export const downloadBlob = (blob,name) => {
  const a=document.createElement('a'); const url=URL.createObjectURL(blob);
  a.href=url; a.download=name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
};
export const downloadPaper = async paper => {
  if (!paper.fileId) throw new Error('No PDF is attached to this record.');
  const file=await loadFile(paper.fileId);
  if (!file) throw new Error('The attached PDF is unavailable on this device.');
  downloadBlob(file,paper.fileName||'document.pdf');
};
