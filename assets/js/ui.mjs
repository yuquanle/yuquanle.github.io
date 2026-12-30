const shapes = {
  home:'M3 10 12 3l9 7v11h-6v-7H9v7H3z',
  up:'m6 14 6-6 6 6', down:'m6 9 6 6 6-6', arrow:'M12 4v16m-6-6 6 6 6-6',
  close:'M5 5l14 14M5 19 19 5', menu:'M3 5h18M3 12h18M3 19h18',
  moon:'M20.6 14a9 9 0 0 1-10.5-10.6A9 9 0 1 0 20.6 14z',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  system:'M3 4h18v13H3zM8 21h8m-4 0v-4',
  pin:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0zm-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0z',
  mail:'M2 5h20v14H2zM2 6l10 8L22 6',
  copy:'M8 8h12v13H8zM4 16V3h11',
  scholar:'M1 9 12 3l11 6-11 6zM5 12v5q7 5 14 0v-5m3-2v7',
  dblp:'M3 4 13 2l4 10-10 2zm5 11 9-2-2-5 4-1 3 11L12 21Z',
  orcid:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7.5 10v7m0-10v.2m4-.2v10h1.4a5 5 0 0 0 0-10z',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0zm-2 5 6 6',
  pause:'M8 5v14M16 5v14', play:'M6 4v16l13-8Z',
  paper:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h6',
  external:'M13 4h7v7M20 4l-9 9M9 5H4v15h15v-5',
  zoom:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0zm-2 5 6 6M7 10h6m-3-3v6',
  bib:'M8 4H6q-2 0-2 2v4l-2 2 2 2v4q0 2 2 2h2M16 4h2q2 0 2 2v4l2 2-2 2v4q0 2-2 2h-2',
  github:'M12 2a10 10 0 0 0-3.16 19.49c.5.1.68-.22.68-.48v-1.86c-2.78.6-3.37-1.18-3.37-1.18-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.1.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03a9.6 9.6 0 0 1 5 0c1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.69 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.86v2.73c0 .26.18.58.69.48A10 10 0 0 0 12 2Z'
};
export function icon(name) {
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg');
  const path=document.createElementNS(ns,'path');
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('aria-hidden','true');
  svg.classList.add('icon',name);
  path.setAttribute('d',shapes[name]);
  svg.append(path);
  return svg;
}
export const $ = s=>document.querySelector(s);
export const $$ = s=>[...document.querySelectorAll(s)];
export function el(tag,cls,text) {
  const e=document.createElement(tag);
  if (cls) e.className=cls;
  if (text) e.textContent=text;
  return e;
}
let timer;
export async function copy(text, button) {
  const status=$('#status');
  clearTimeout(timer);
  try {
    await navigator.clipboard.writeText(text);
    status.textContent='Copied!';
  } catch {
    const range=document.createRange();
    range.selectNodeContents(button.previousElementSibling);
    const selection=getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent='Text selected. Use your copy shortcut.';
  }
  timer=setTimeout(()=>status.textContent='',2200);
}
export function fold(list,limit) {
  const extra=[...list.children].slice(limit);
  if (!limit || !extra.length) return;
  const toggle=el('button','fold');
  function set(open) {
    extra.forEach(item=>item.hidden=!open);
    toggle.setAttribute('aria-expanded',open);
    toggle.replaceChildren(open?'Show Less':'Show More',icon(open?'up':'down'));
  }
  set(false);
  toggle.onclick=()=>set(extra[0].hidden);
  list.after(toggle);
}
