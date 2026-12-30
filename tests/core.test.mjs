import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as api from '../assets/js/core.mjs';
const papers = [
  {year:2024, title:'A', authors:['Yu-Quan Le','Wang'], venue:'TSC'},
  {year:2026, title:'B', authors:['Chen†','乐雨泉†'], co_first_author:true, venue:'ESWA'},
  {year:2026, title:'C', authors:['Li','Yuquan Le*'], venue:'ESWA', corresponding_author:true},
  {year:2026, title:'D', authors:['Li','Yuquan Le*'], venue:'ESWA',date:'2026-12'},
  {year:2025, title:'E', authors:['Li','Yuquan Le'], venue:'ESWA'},
  {year:2020, title:'F', authors:['Li','Yuquan Le'], venue:'ESWA'}
];
const result = (...args) => api.select(papers,...args).map(p=>p.title).join('');
test('Paper prefers a direct PDF, falls back to the article, and never uses a program',()=>{
  const details='https://example.org/paper', pdf=details+'.pdf';
  assert.equal(api.paperLink({paper_url:details,pdf_url:pdf}),pdf);
  assert.equal(api.paperLink({paper_url:details}),details);
  assert.equal(api.paperLink({program_url:details}),undefined);
});
test('Project is separate from Code only for distinct destinations',()=>{
  const code_url='https://github.com/yuquanle/RR';
  const project_url='https://yuquanle.github.io/RR-homepage/';
  assert.equal(api.projectLink({code_url,project_url}),project_url);
  assert.equal(api.projectLink({project_url}),project_url);
  assert.equal(api.projectLink({code_url,project_url:code_url+'/'}),undefined);
});
test('sort desc, preserve source ties and limit latest',()=>{
  assert.equal(result('latest'),'DBCEA');
  assert.equal(result('all'),'DBCEAF');
  assert.equal(papers[0].title,'A');
});
test('name variants and contribution marks',()=>{
  for(const n of ['乐雨泉','Yuquan Le†,*','Yu-Quan Le','Yuquan Le*']) assert.ok(api.isMe(n));
  assert.ok(!api.isMe('Yuquan Lei'));
  assert.equal(result('first'),'BA');
  assert.equal(result('corresponding'),'C');
});
test('search matches author aliases, title or venue with year',()=>{
  assert.equal(result('all','  esWa ',2026),'DBC');
  assert.equal(result('all','乐雨泉','2024'),'A');
  assert.equal(result('all','chen'),'B');
  assert.equal(result('all','missing'),'');
});
test('news sorts and folds only above five',()=>{
  const rows=['05','07','01','02','08','09'].map(m=>({date:'2026-'+m}));
  for(const count of [0,4,5,6]){
    const news=api.newsList(rows.slice(0,count));
    assert.equal(news.extra.length,Math.max(0,count-5));
    assert.equal(news.visible.length,Math.min(5,count));
  }
  assert.equal(api.newsList(rows).visible[0].date,'2026-09');
});
test('BibTeX keeps official year, marks out, escaped punctuation',()=>{
  const bib=api.bibtex({id:'rr',year:2024,authors:['Yuquan Le†,*','Xiao Li'],title:'R²: A & B',citation:{journal:'A & B',year:2025}});
  assert.match(bib,/year = \{2025\}/);
  assert.match(bib,/Yuquan Le and Xiao Li/);
  assert.ok(bib.includes('A \\& B'));
  assert.equal(api.bibtex({}), '');
});
