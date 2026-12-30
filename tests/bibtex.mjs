// Optional TeX Live check. Writes temporary files outside the website.
import {readFileSync, writeFileSync, mkdtempSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {bibtex} from '../assets/js/core.mjs';

const data=JSON.parse(readFileSync(new URL('../_data/publications.json',import.meta.url),'utf8'));
const entries=data.map(bibtex).filter(Boolean);
const dir=mkdtempSync(join(tmpdir(),'yuquan-bib-'));
writeFileSync(join(dir,'papers.bib'),entries.join('\n\n'));
writeFileSync(join(dir,'audit.aux'),String.raw`\relax
\citation{*}
\bibstyle{plain}
\bibdata{papers}
`);
console.log(execFileSync('bibtex',['audit'],{cwd:dir,encoding:'utf8'}));
const bbl=readFileSync(join(dir,'audit.bbl'),'utf8');
assert.equal(bbl.split('\\bibitem').length-1,entries.length);
console.log(entries.length+' bibliographic records compiled.');
