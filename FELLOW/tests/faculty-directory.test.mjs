import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildFacultyDirectory,facultyForModule,timetableModuleId} from '../src/utils/facultyDirectory.js';
const timetable=JSON.parse(fs.readFileSync(new URL('../src/data/timetableData.json',import.meta.url)));
const directory=buildFacultyDirectory(timetable);
assert.equal(directory.length,6);
assert.equal(directory.reduce((n,f)=>n+f.classes.length,0),50);
assert.equal(directory.reduce((n,f)=>n+f.assignments.length,0),25);
const expected={'Mr. Haider Imam':10,'Mr. Kashif Iqbal':10,'Ms. Muntaha':10,'M Talha':10,'Ms. Fareeha Rabbani':6,'Mr. Sajid Ali':4};
for(const f of directory){
 assert.equal(f.classes.length,expected[f.name]);
 assert.equal(f.acceptingMentees,false);
 assert.equal(f.avatar,'');
 assert.equal(f.officeHours,null);
}
for(const lesson of timetable.classes){
 const matches=facultyForModule(directory,timetableModuleId(lesson.cohortId,lesson.subject));
 assert(matches.some(f=>f.name===lesson.faculty));
 assert(matches.every(f=>f.classes.some(c=>c.cohortId===lesson.cohortId&&c.subject===lesson.subject)));
}
assert.equal(facultyForModule(directory,timetableModuleId('UOL-CS-Y2-FA26','Computer Security'))[0].name,'Mr. Kashif Iqbal');
assert.equal(facultyForModule(directory,timetableModuleId('HND-CS-Y1-FA26','Security'))[0].name,'Mr. Sajid Ali');
assert.equal(facultyForModule(directory,'CM1010').length,0);
console.log('PASS: six exact faculty names, 25 cohort-specific module assignments and 50 lessons; no guessed profiles or cross-cohort matches.');
