// Browser-side XLSX upload and export. Load the library only when needed.
import { downloadBlob } from './fileStore';
const excel = async () => (await import('exceljs')).default;
// Namespace-aware reader accepts workbooks written by Excel and by the supplied template.
const nodes=(root,tag)=>Array.from(root.getElementsByTagNameNS('*',tag));
const parse=xml=>{const d=new DOMParser().parseFromString(xml,'application/xml');if(d.querySelector('parsererror'))throw new Error('Invalid Excel XML.');return d;};
const cellColumn=ref=>{let n=0;for(const ch of String(ref).match(/^[A-Z]+/)?.[0]||'')n=n*26+ch.charCodeAt(0)-64;return n;};
export async function readStudentWorkbook(file){
  if(!file||!file.name.toLowerCase().endsWith('.xlsx')||file.size>5*1024*1024)throw new Error('Select an Excel .xlsx workbook under 5 MB.');
  const JSZip=(await import('jszip')).default, zip=await JSZip.loadAsync(await file.arrayBuffer());
  const xml=async path=>{const f=zip.file(path);if(!f)throw new Error('Missing workbook part: '+path);const x=await f.async('string');if(x.length>12*1024*1024)throw new Error('Workbook sheet exceeds import limit.');return parse(x);};
  const workbook=await xml('xl/workbook.xml'),rels=await xml('xl/_rels/workbook.xml.rels');
  const sheet=nodes(workbook,'sheet').find(s=>s.getAttribute('name')==='Students');
  if(!sheet)throw new Error('The workbook needs a sheet called Students.');
  const rid=sheet.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id')||sheet.getAttribute('r:id');
  const rel=nodes(rels,'Relationship').find(x=>x.getAttribute('Id')===rid);
  if(!rel||rel.getAttribute('TargetMode')==='External')throw new Error('Invalid Students worksheet relationship.');
  const target=rel.getAttribute('Target');
  const part=target.startsWith('/')?target.slice(1):'xl/'+target;
  if(!part.startsWith('xl/worksheets/')||part.includes('..'))throw new Error('Invalid Students worksheet part.');
  const sheetDoc=await xml(part);
  const shared=zip.file('xl/sharedStrings.xml')?nodes(await xml('xl/sharedStrings.xml'),'si').map(si=>nodes(si,'t').map(t=>t.textContent).join('')):[];
  const rows=nodes(sheetDoc,'row');
  if(rows.length>10020)throw new Error('Maximum 10,000 student records per import.');
  const readCell=(cell)=>{
    if(nodes(cell,'f').length)throw new Error('Roster cells must contain literal values, not formulas.');
    const raw=nodes(cell,'v')[0]?.textContent||'';
    return (cell.getAttribute('t')==='s'?shared[Number(raw)]||'':cell.getAttribute('t')==='inlineStr'?nodes(cell,'t').map(x=>x.textContent).join(''):raw).trim();
  };
  let headerIndex=-1,columns={};const keys=['studentid','name','email','cohortid'];
  for(let i=0;i<Math.min(rows.length,12);i++){
    const map={};for(const cell of nodes(rows[i],'c'))map[readCell(cell).toLowerCase().replace(/[^a-z0-9]/g,'')]=cellColumn(cell.getAttribute('r'));
    if(keys.every(k=>map[k])){headerIndex=i;columns=map;break;}
  }
  if(headerIndex<0)throw new Error('Use the Students headers: Student ID, Name, Email, Cohort ID.');
  const out=[];
  for(const row of rows.slice(headerIndex+1)){
    const map=new Map(nodes(row,'c').map(c=>[cellColumn(c.getAttribute('r')),c]));
    const get=k=>map.has(columns[k])?readCell(map.get(columns[k])):'';
    const r={studentId:get('studentid'),name:get('name'),email:get('email'),cohortId:get('cohortid')};
    if(Object.values(r).some(Boolean))out.push(r);
  }
  return out;
}
export async function exportWorkbook(filename,sheets){
  const Excel=await excel(),workbook=new Excel.Workbook();
  workbook.creator='FELLOW';
  for(const {name,headers,rows} of sheets){
    const sheet=workbook.addWorksheet(name,{views:[{state:'frozen',ySplit:1}]});
    sheet.addRow(headers);
    for(const row of rows)sheet.addRow(row.map(v=>v==null?'':String(v)));
    sheet.columns=headers.map((label,index)=>({width:Math.min(55,Math.max(15,label.length+3,...rows.slice(0,1000).map(r=>String(r[index]??'').length+2))),style:{numFmt:'@'}}));
    sheet.getRow(1).font={name:'Calibri',bold:true,color:{argb:'FFFFFFFF'}};
    sheet.getRow(1).fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF303030'}};
    sheet.autoFilter={from:{row:1,column:1},to:{row:1,column:headers.length}};
  }
  const bytes=await workbook.xlsx.writeBuffer();downloadBlob(new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),filename);
}
