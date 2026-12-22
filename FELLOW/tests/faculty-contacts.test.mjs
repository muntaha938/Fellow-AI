import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildFacultyDirectory} from '../src/utils/facultyDirectory.js';
import {normalizeFacultyContact,validFacultyContacts,withFacultyContacts,facultyMessageLink} from '../src/utils/facultyContacts.js';
const timetable=JSON.parse(fs.readFileSync(new URL('../src/data/timetableData.json',import.meta.url)));
const directory=buildFacultyDirectory(timetable);
const faculty=directory.find(f=>f.name==='Mr. Haider Imam');
const contact={email:'faculty+test@example.org',linkedin:'https://www.linkedin.com/in/test-profile/'};
assert.deepEqual(normalizeFacultyContact({...contact,linkedin:'https://linkedin.com/in/test-profile/?trk=test#top'}),{ok:true,contact});
for(const email of ['a@example.org?bcc=x@example.org','a@example.org\r\nBcc: x@example.org','one@example.org,two@example.org','mailto:one@example.org','one@localhost','a@example.org;two@example.org']){
  assert.equal(normalizeFacultyContact({email}).ok,false,email);
}
for(const linkedin of ['javascript:alert(1)','https://linkedin.com.evil.test/in/test','http://linkedin.com/in/test','https://linkedin.com/company/test','https://user@linkedin.com/in/test','https://www.linkedin.com:444/in/test']){
  assert.equal(normalizeFacultyContact({linkedin}).ok,false,linkedin);
}
assert.deepEqual(normalizeFacultyContact({email:'',linkedin:''}),{ok:true,contact:{email:'',linkedin:''}});
assert.deepEqual(validFacultyContacts(directory,{[faculty.id]:contact,unknown:contact}),{[faculty.id]:contact});
assert.equal(withFacultyContacts(directory,{[faculty.id]:contact})[directory.indexOf(faculty)].email,contact.email);
const merged=withFacultyContacts(directory,{}, {[faculty.id]:contact});
assert.equal(merged.find(f=>f.id===faculty.id).linkedin,contact.linkedin);
assert.equal(merged.filter(f=>!!f.email).length,1);
assert.equal(merged.reduce((n,f)=>n+f.assignments.length,0),25);
assert.equal(merged.reduce((n,f)=>n+f.classes.length,0),50);
assert.equal(withFacultyContacts(directory,{[faculty.id]:contact},{[faculty.id]:{email:'',linkedin:''}}).find(f=>f.id===faculty.id).email,null);
assert.equal(facultyMessageLink('', 'Hello','Message'),'');
assert.equal(facultyMessageLink(contact.email, '','Message'),'');
assert.equal(facultyMessageLink(contact.email, 'Hello\nBcc: test','Message'),'');
assert.equal(facultyMessageLink(contact.email,'Research & project?','Hello\nCan we talk?'),'mailto:faculty%2Btest@example.org?subject=Research%20%26%20project%3F&body=Hello%0D%0ACan%20we%20talk%3F');
console.log('PASS: contact validation, safe LinkedIn links, exact lecturer mapping, saved/cleared contact persistence, and escaped email drafts');
