'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const L10N = {lang:'ru'};
const site = vm.createContext({L10N,NOW:'2026-12-15',window:{addEventListener(){}},document:{addEventListener(){}},esc:s=>String(s)});
for (const file of ['data_onview','data_onview_museums','data_onview_foot','data_onview_walks','onview_calendar','onview']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../src',file+'.js'),'utf8'),site);
}
const {ovFrame,ovCredit,ovWorks,ovArtist,ovTitle,ovYear} = vm.runInContext(
  '({ovFrame,ovCredit,ovWorks,ovArtist,ovTitle,ovYear})', site);
test('Preview links identify the museum record and distinguish a photographed setting from work dimensions', () => {
  for (const lang of ['ru','en']) {
    L10N.lang=lang;
    for (const key of ['munch-scream','botticelli-roundel','met-436573','met-437487']) {
      const w=ovWorks.get(key), full=ovCredit(w,true);
      assert(full.includes(w.image.caption[lang==='ru'?0:1]));
      assert(full.includes(w.image.credit) && full.includes(w.image.licenseUrl));
      if (w.collection) assert(full.includes(w.collection.inventory));
      else assert(full.includes(lang==='ru'?'Источник о работе':'Source for this work'));
      assert(ovFrame(w).includes([ovArtist(w),ovTitle(w),ovYear(w)].join(' · ')));
      assert(ovFrame(w,true).includes('alt="'+ovTitle(w)+'"'));
      assert(!ovFrame(w,true).includes(ovArtist(w)));
    }
  }
});
