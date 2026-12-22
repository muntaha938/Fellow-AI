import assert from 'node:assert/strict';
import fs from 'node:fs';
import { guideForTimetableModule } from '../src/data/timetableGuides.js';
const timetable=JSON.parse(fs.readFileSync(new URL('../src/data/timetableData.json',import.meta.url)));
const cohort='UOL-CS-Y2-FA26';
const titles=[...new Set(timetable.classes.filter(c=>c.cohortId===cohort).map(c=>c.subject))];
assert.equal(titles.length,4);
for(const title of titles){
 const guide=guideForTimetableModule(cohort,title);
 assert.ok(guide, title);
 assert.ok(guide.isSample && guide.overview.length>40);
 assert.ok(guide.examStructure.includes('No official assessment breakdown'));
 for (const section of ['pitfalls','preparation','recommendedResources']) assert.ok(guide[section].length>=2);
}
assert.equal(guideForTimetableModule('HND-CS-Y2-FA26',titles[0]),null);
assert.equal(guideForTimetableModule(cohort,'Unknown module'),null);
assert.match(fs.readFileSync(new URL('../src/utils/timetable.js',import.meta.url),'utf8'),/guide:guideForTimetableModule\(cohortId,title\)/);
console.log('PASS: all four assigned Year 2 modules have clearly labelled demonstration guides; unrelated modules receive no fabricated guide.');
