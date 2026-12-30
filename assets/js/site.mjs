import {newsList} from './core.mjs';
import {icon,$,$$,copy,fold} from './ui.mjs';
import {publications} from './publications.mjs';
import {recordVisit, getVisitors, createReader, snapshotStats} from './visitors.mjs';

$$('[data-icon]').forEach(node=>node.replaceWith(icon(node.dataset.icon)));
$$('.copy-email').forEach(btn=>{
  btn.onclick=()=>copy(btn.previousElementSibling.textContent,btn);
});
const news=$('#updates');
const {visible,extra}=newsList([...news.children].map(node=>({date:node.dataset.date,node})));
news.replaceChildren(...[...visible,...extra].map(item=>item.node));
fold(news,5);
$$('[data-limit]').forEach(s=>fold(s.querySelector('ul'),Number(s.dataset.limit)));
publications();

const mobile=matchMedia('(max-width: 930px)');
const scheme=matchMedia('(prefers-color-scheme: dark)');
const root=document.documentElement;
const menu=$('#menu'), more=$('#more'), theme=$('#theme');
const panel=button=>document.getElementById(button.getAttribute('aria-controls'));
function toggle(button,open) {
  panel(button).hidden=!open;
  button.setAttribute('aria-expanded',open);
}
function closeAll() {
  toggle(theme,false);
  toggle(more,false);
  if(mobile.matches) toggle(menu,false);
}
function layout() {
  closeAll();
  $('#nav').hidden=mobile.matches;
  menu.setAttribute('aria-expanded',false);
}
layout();
mobile.addEventListener('change',layout);
for(const button of [more,menu,theme]) button.onclick=()=>{
  const open=panel(button).hidden;
  if(button!==more) closeAll();
  else toggle(theme,false);
  toggle(button,open);
  if(button===menu && open) $('#nav a').focus({preventScroll:true});
};
document.addEventListener('click',e=>{
  if (!e.target.closest('header') || e.target.closest('a')) closeAll();
});
document.addEventListener('focusin',e=>{
  if(!e.target.closest('header')) closeAll();
  if(!e.target.closest('.themes')) toggle(theme,false);
  if(!e.target.closest('.more')) toggle(more,false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape') {
    const button=[theme,more,menu].find(b=>b.getAttribute('aria-expanded')==='true');
    if (button) {toggle(button,false);button.focus({preventScroll:true})}
  }
});
function updateTheme() {
  const preference=root.dataset.theme || 'system';
  const dark=preference==='dark' || (preference==='system' && scheme.matches);
  theme.replaceChildren(icon(dark?'sun':'moon'));
  $$('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.choice===preference));
  window.dispatchEvent(new Event('palettechange'));
}
$$('[data-choice]').forEach(b=>b.onclick=()=>{
  const choice=b.dataset.choice;
  if (choice==='system') delete root.dataset.theme;
  else root.dataset.theme=choice;
  try {localStorage.setItem('yl-theme',choice)} catch {}
  updateTheme();
  toggle(theme,false);
  theme.focus({preventScroll:true});
});
scheme.addEventListener('change',updateTheme);
updateTheme();

const sections=$$('article > section');
const links=$$('nav a');
let ticking=false;
let requested=location.hash;
for(const event of ['wheel','touchmove','pointerdown','keydown'])
  addEventListener(event,()=>{requested=''}, {passive:true});
addEventListener('hashchange',()=>{requested=location.hash;schedule()});
links.forEach(a=>a.addEventListener('click',()=>{requested=a.hash;schedule()}));
function highlight() {
  ticking=false;
  const end=window.scrollY+window.innerHeight>=root.scrollHeight-3;
  // Several short sections can share the same final scroll offset.
  const target=sections.find(s=>'#'+s.id===requested && s.getBoundingClientRect().top>=50);
  const section=end ? (target || sections.at(-1)) : sections.filter(s=>s.getBoundingClientRect().top<109).at(-1);
  const current=section?.id==='work'?'experience':section?.id || 'about-me';
  for(const link of links) {
    if(link.hash==='#'+current) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
  more.classList.toggle('active',!!$('#extras [aria-current]'));
  $('.top').hidden=window.scrollY<400;
}
function schedule() {
  if(!ticking) {ticking=true;requestAnimationFrame(highlight)}
}
addEventListener('scroll',schedule,{passive:true});
new ResizeObserver(schedule).observe($('main'));
const aliases={'-publications':'publications','-news':'news','-honors-and-awards':'honors','-educations':'experience','-internships-and-works':'work','-academic-services':'services','-invited-talks':'talks','-competitions':'competitions','-patents':'patents'};
function locate() {
  const hash=location.hash.slice(1);
  const id=aliases[hash] || hash;
  if (id) document.getElementById(id)?.scrollIntoView({behavior:'instant'});
}
locate();
addEventListener('hashchange',()=>{if(aliases[location.hash.slice(1)]) locate()});
highlight();

const visitors=$('#visitors');
const {endpoint,backup,snapshot}=visitors.dataset;
const live=endpoint && location.origin==='https://yuquanle.github.io';
const read=createReader(endpoint,backup);
if (live) recordVisit(read);
function showVisits(stats) {
  for (const [id,value] of Object.entries({visits:stats.total,countries:stats.regions,updated:stats.updated})) {
    const field=$('#'+id);
    field.parentElement.hidden=value==null;
    if (value!=null) field.textContent=value.toLocaleString('en-US');
  }
  const title=stats.points.length?'Visits by country or region':'Homepage visits';
  $('#visit-note').textContent=stats.captured?'Snapshot · '+stats.captured.slice(0,16).replace('T',' ')+' UTC':title;
  visitors.dataset.source=stats.captured?'snapshot':'live';
  $('#visit-stats').hidden=false;
}
const lazy=new IntersectionObserver(async entries=>{
  if (!entries.some(e=>e.isIntersecting)) return;
  lazy.disconnect();
  const saved=live?snapshotStats(snapshot):null;
  let points=saved?.points || [];
  let paint;
  if (saved) showVisits(saved);
  if (live) {
    async function refresh() {
      let stats;
      try {
        stats=await getVisitors(read,saved);
      } catch {
        if (!saved) $('#visit-note').textContent='Visitor statistics are temporarily unavailable.';
        // Retry the display on reconnect even if this browser opted out of counting.
        window.addEventListener('online',refresh,{once:true});
        return;
      }
      showVisits(stats);
      points=stats.points;
      paint?.(points);
    }
    refresh();
  } else {
    $('#visit-note').textContent=endpoint?'Local preview. Visits are not counted.':'Visitor statistics are paused.';
  }
  try {
    const {mount}=await import('./globe.mjs');
    paint=await mount(visitors);
    paint(points);
  } catch {
    $('.sphere').hidden=true;
    $('#globe-help').textContent='The globe is temporarily unavailable.';
  }
},{rootMargin:'450px'});
lazy.observe(visitors);
