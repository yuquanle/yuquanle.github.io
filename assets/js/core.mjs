// Keep author spelling and marks intact for display. Only normalize for comparison.
export const authorName = name => name.replace(/[†*,‡]+$/u, '').trim();
const normalize = name => authorName(name).toLowerCase().replace(/[-\s]/g, '');
export const isMe = name => ['yuquanle','乐雨泉'].includes(normalize(name));
export const paperLink = p => p.pdf_url || p.paper_url;
export function projectLink({project_url,code_url}) {
  if (project_url && project_url.replace(/\/+$/,'')!==code_url?.replace(/\/+$/,'')) return project_url;
}
const newest = (a,b) => String(b.date || b.year).localeCompare(String(a.date || a.year));
export function newsList(rows) {
  const sorted = rows.slice().sort(newest);
  return {visible:sorted.slice(0,5), extra:sorted.slice(5)};
}
export function select(papers, mode, query='', year='') {
  const terms = query.toLowerCase().trim().split(/\s+/);
  const filtered = papers.filter(p => {
    if (mode === 'first' && !isMe(p.authors[0]) && p.co_first_author !== true) return false;
    if (mode === 'corresponding' && p.corresponding_author !== true) return false;
    if (mode === 'latest') return true;
    if (year && +year !== +p.year) return false;
    const text = [p.title, p.venue, p.year, ...p.authors, p.doi || '',
      p.authors.some(isMe) ? 'Yuquan Le Yu-Quan Le 乐雨泉' : ''].join(' ').toLowerCase();
    return terms.every(t=>text.includes(t));
  }).sort(newest);
  return mode === 'latest' ? filtered.slice(0,5) : filtered;
}


export function bibtex(p) {
  if (!p.citation) return '';
  const {year=p.year,...details}=p.citation;
  const type=details.journal?'article':'inproceedings';
  const fields={
    title:'{'+p.title.replace('²','$^2$')+'}',
    author:p.authors.map(a=>authorName(a)).join(' and '),
    ...details, year, doi:p.doi,
    url:p.doi ? 'https://doi.org/'+p.doi : (p.paper_url || p.program_url || p.pdf_url)
  };
  const lines=Object.entries(fields).filter(([,v])=>v).map(([key,v])=>{
    const text=['doi','url'].includes(key) ? v : String(v).replace(/[&%_#]/g,'\\$&');
    return '  '+key+' = {'+text+'}';
  });
  return '@'+type+'{'+p.id+year+',\n'+lines.join(',\n')+'\n}';
}
