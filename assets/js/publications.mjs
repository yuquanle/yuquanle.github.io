import {select, authorName, isMe, bibtex, paperLink, projectLink} from './core.mjs';
import {el, icon, $, $$, copy} from './ui.mjs';

function fillPaperLink(a,url) {
  a.href=url;
  a.target='_blank';
  a.rel='noopener noreferrer';
}
function preview(p) {
  const dialog=$('#figure');
  const img=dialog.querySelector('img');
  img.src=p.image;
  img.alt=p.image_alt || p.title;
  dialog.querySelector('p').textContent=p.title;
  const link=dialog.querySelector('.figure-source');
  link.hidden=!p.image_source;
  if (p.image_source) {
    fillPaperLink(link,p.image_source);
    link.textContent=p.image_credit || 'View source';
  }
  const license=dialog.querySelector('.figure-license');
  license.hidden=!(p.image_license && p.image_license_url);
  if (!license.hidden) {
    const a=license.querySelector('a');
    fillPaperLink(a,p.image_license_url);
    a.textContent=p.image_license;
  }
  dialog.showModal();
}
function thumbnail(p) {
  if (!p.image) {
    const box=el('div','thumb placeholder');
    box.append(icon('paper'),el('b','',p.preview_label || p.venue),el('small','','Preview placeholder'));
    return box;
  }
  const btn=el('button','thumb');
  btn.setAttribute('aria-label','Enlarge figure for '+p.title);
  const img=el('img');
  img.alt=p.image_alt || p.title;
  img.loading='lazy';
  img.src=p.image;
  btn.append(img,icon('zoom'));
  btn.onclick=()=>preview(p);
  return btn;
}
function resources(p,showAbstracts) {
  const links=el('div','resources');
  for(const [url,title,symbol,hint] of [
    [paperLink(p),'Paper','paper',p.pdf_url?'Read full paper (PDF)':'Open paper details'],
    [p.code_url,'Code','github','Open code repository'],
    [projectLink(p),'Project','external','Visit project website']
  ]) {
    if (!url && title==='Paper') {
      const pending=el('span','resource-disabled');
      pending.title='Official paper link pending';
      pending.setAttribute('aria-disabled','true');
      pending.append(icon(symbol),title);
      links.append(pending);
      continue;
    }
    if (!url) continue;
    const a=el('a');
    a.title=hint;
    a.append(icon(symbol),title);
    fillPaperLink(a,url);
    links.append(a);
  }
  const panels=[];
  for(const [label,text] of [['Abstract',showAbstracts && p.abstract],['BibTeX',bibtex(p)]]) {
    if (!text) continue;
    const button=el('button');
    const panel=el('div','detail');
    const cite=label==='BibTeX';
    panel.id=p.id+'-'+label;
    panel.hidden=true;
    const content=el(cite?'pre':'p','',text);
    panel.append(content);
    if (cite) {
      const btn=el('button','copy-bib');
      btn.append(icon('copy'),'Copy BibTeX');
      btn.onclick=()=>copy(text,btn);
      panel.append(btn);
    }
    button.append(icon(cite?'bib':'down'),label);
    button.setAttribute('aria-expanded','false');
    button.setAttribute('aria-controls',panel.id);
    button.onclick=()=>{
      const open=panel.hidden;
      for (const [b,area] of panels) {
        area.hidden=area!==panel || !open;
        b.setAttribute('aria-expanded',!area.hidden);
      }
    };
    links.append(button);
    panels.push([button,panel]);
  }
  return [links,...panels.map(pair=>pair[1])];
}
function article(p,mode,showAbstracts) {
  const row=el('div','publication');
  row.id='paper-'+p.id;
  if (mode!=='all') row.append(thumbnail(p));
  const body=el('div','paper-body');
  const badge=el('span','venue',p.venue+' '+p.year);
  const title=el(mode==='latest'?'h3':'h4','paper-title');
  const url=p.paper_url || p.program_url || p.pdf_url;
  if(url) {
    const a=el('a','',p.title);
    fillPaperLink(a,url);
    title.append(a);
  } else title.textContent=p.title;
  const byline=el('div','authors');
  p.authors.forEach((a,i)=>{
    if (i) byline.append(', ');
    const name=authorName(a);
    const span=el(isMe(a)?'strong':'span','',name);
    const marks=a.slice(name.length);
    if (marks) span.append(el('sup','',marks));
    byline.append(span);
  });
  body.append(badge,title,byline,...resources(p,showAbstracts));
  row.append(body);
  return row;
}

export function publications() {
  const papers=$$('[data-paper]').map(row=>JSON.parse(row.dataset.paper));
  const list=$('#papers'), search=$('#search'), year=$('#year');
  const showAbstracts=list.dataset.showAbstracts==='true';
  const modes=$$('[data-mode]');
  let mode='latest';
  for(const value of [...new Set(papers.map(p=>p.year))].sort((a,b)=>b-a))
    year.add(new Option(value,value));
  $$('.total').forEach(node=>node.textContent=papers.length);
  $('.switch').hidden=false;
  function show() {
    const latest=mode==='latest';
    list.className=latest?'latest illustrated':mode==='all'?'compact':'illustrated';
    $('#filters').hidden=latest;
    $('#view-all').hidden=!latest || papers.length<=5;
    const rows=select(papers,mode,search.value,year.value);
    $('#count').textContent=rows.length+(rows.length===1?' paper':' papers');
    modes.forEach(b=>b.setAttribute('aria-pressed',mode===b.dataset.mode));
    const output=document.createDocumentFragment();
    let last;
    for(const p of rows) {
      if (!latest && last!==p.year) output.append(el('h3','year',p.year));
      last=p.year;
      output.append(article(p,mode,showAbstracts));
    }
    if (!rows.length) {
      const empty=el('p','empty','No publications match these filters. ');
      const reset=el('button','', 'Clear filters');
      reset.onclick=()=>{change(mode);search.focus()};
      empty.append(reset);
      output.append(empty);
    }
    list.replaceChildren(output);
  }
  function change(next) {
    mode=next;
    search.value=year.value='';
    show();
  }
  modes.forEach(b=>b.onclick=()=>change(b.dataset.mode));
  $('#view-all').onclick=()=>{
    change('all');
    $('[data-mode="all"]').focus({preventScroll:true});
    if (location.hash!=='#publications') history.pushState(null,'','#publications');
    $('#publications').scrollIntoView();
  };
  search.oninput=year.onchange=show;
  $('#figure').onclick=e=>{
    if(e.target===e.currentTarget) e.currentTarget.close();
  };
  show();
}
