import {icon} from './ui.mjs';
const rad=Math.PI/180;
const {sin,cos}=Math;

// Rasterize Natural Earth TopoJSON once. Sample its land mask on a sphere.
function vector(lon,lat) {
  const a=lon*rad, b=lat*rad;
  return [cos(b)*sin(a),sin(b),cos(b)*cos(a)];
}
function coast(data) {
  const mask=document.createElement('canvas');
  mask.width=1440;
  mask.height=720;
  const ctx=mask.getContext('2d');
  const {scale,translate}=data.transform;
  const arcs=data.arcs.map(arc=>{
    let x=0,y=0;
    return arc.map(([dx,dy])=>[
      4*(180+translate[0]+scale[0]*(x+=dx)),
      4*(90-translate[1]-scale[1]*(y+=dy))
    ]);
  });
  for (const polygon of data.objects.land.geometries[0].arcs) {
    // Unwrap rings at the antimeridian before filling them on the flat mask.
    // Otherwise the seam can draw phantom land all the way across the Pacific.
    const rings=polygon.map(ring=>{
      const path=[];
      let previous;
      for (const id of ring) {
        const points=id<0?arcs[~id].slice().reverse():arcs[id];
        for (const [raw,y] of points) {
          const x=previous==null ? raw : raw+1440*Math.round((previous-raw)/1440);
          path.push([x,y]);
          previous=x;
        }
      }
      // Antarctica circles the south pole.
      if(Math.abs(previous-path[0][0])>720) path.push([previous,720],[path[0][0],720]);
      return path;
    });
    for (const offset of [-1440,0,1440]) {
      ctx.beginPath();
      for (const ring of rings) {
        ctx.moveTo(ring[0][0]+offset,ring[0][1]);
        for (const [x,y] of ring) ctx.lineTo(x+offset,y);
        ctx.closePath();
      }
      ctx.fill('evenodd');
    }
  }
  const pixels=ctx.getImageData(0,0,1440,720).data;
  const dots=[];
  for(let lat=-84;lat<84;lat+=1.33) {
    const step=1.36/cos(lat*rad);
    for(let lon=-180;lon<180;lon+=step) {
      const index=Math.floor((90-lat)*4)*1440+Math.floor((lon+180)*4);
      if(pixels[index*4+3]>100) dots.push(vector(lon,lat));
    }
  }
  return dots;
}
function graticule() {
  const lines=[];
  for(let lon=-180;lon<180;lon+=20)
    lines.push(Array.from({length:91},(_,i)=>vector(lon,2*i-90)));
  for(let lat=-80;lat<=80;lat+=20)
    lines.push(Array.from({length:181},(_,i)=>vector(i*2-180,lat)));
  return lines;
}

export async function mount(section,regionalPoints) {
  const canvas=section.querySelector('canvas'), ctx=canvas.getContext('2d');
  const control=section.querySelector('#rotate');
  const geo=await fetch(new URL('../data/land-110m.json',import.meta.url)).then(r=>r.json());
  const land=coast(geo), grid=graticule();
  let points=[], userMoved=false;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let turn=104, tilt=24, drag, visible=false, playing=!motion.matches;
  let frame=0, previous=0;
  function draw() {
    const d=canvas.width/320;
    const dark=getComputedStyle(section).getPropertyValue('--dark').trim()==='1';
    const cx=cos(turn*rad),sx=sin(turn*rad),cy=cos(tilt*rad),sy=sin(tilt*rad);
    const project=([x,y,z])=>{
      const r=z*cx+x*sx;
      return [(x*cx-z*sx)*147,(r*sy-y*cy)*147,r*cy+y*sy];
    };
    const circle=(x,y,r)=>{ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,Math.PI*2)};
    ctx.setTransform(d,0,0,d,160*d,160*d);
    ctx.clearRect(-160,-160,320,320);
    const sea=ctx.createRadialGradient(-40,-48,22,0,0,148);
    sea.addColorStop(0,dark?'#243f5d':'#f4fbff');
    sea.addColorStop(.83,dark?'#142c47':'#d9eefa');
    sea.addColorStop(1,dark?'#203e5d':'#c0def2');
    ctx.fillStyle=sea;
    ctx.beginPath();circle(0,0,147);ctx.fill();
    ctx.strokeStyle=dark?'#427195':'#a5cce7';ctx.lineWidth=.9;ctx.stroke();
    ctx.beginPath();
    for (const line of grid) {
      let pen=false;
      for (const v of line) {
        const [x,y,z]=project(v);
        if(z>0) {
          if(pen)ctx.lineTo(x,y);
          else ctx.moveTo(x,y);
        }
        pen=z>0;
      }
    }
    ctx.lineWidth=.52;
    ctx.strokeStyle=dark?'#4b739283':'#8fb8d88a';
    ctx.stroke();
    ctx.beginPath();
    for (const v of land) {
      const [x,y,z]=project(v);
      if(z>0)circle(x,y,.52+.68*z);
    }
    ctx.fillStyle=dark?'#6fa3c8':'#598fb8';ctx.fill();
    for (const [v,w] of points) {
      const [x,y,z]=project(v);
      if(z<.035)continue;
      const r=Math.min(6,3+Math.log10(w)*.75)*Math.min(1,z*5);
      const halo=ctx.createRadialGradient(x,y,0,x,y,r*3.4);
      halo.addColorStop(0,'#ff9145cf');halo.addColorStop(1,'#ff964000');
      ctx.fillStyle=halo;ctx.beginPath();circle(x,y,r*3.4);ctx.fill();
      ctx.beginPath();circle(x,y,r);ctx.fillStyle=dark?'#ffbc64':'#eb6829';ctx.fill();
      ctx.lineWidth=1;ctx.strokeStyle='#fff9ea';ctx.stroke();
    }
  }
  function tick(now) {
    if (now-previous>=40) {
      if(previous)turn+=Math.min(80,now-previous)*.003;
      previous=now;
      draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    previous=0;
    control.replaceChildren(icon(playing?'pause':'play'));
    control.setAttribute('aria-label',playing?'Pause rotation':'Start rotation');
    if(visible && playing && !drag && !document.hidden)frame=requestAnimationFrame(tick);
  }
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    sync();
  }).observe(canvas);
  new ResizeObserver(()=>{
    const size=Math.round(canvas.clientWidth*Math.min(2.5,devicePixelRatio));
    if(size>0) {canvas.width=canvas.height=size;draw()}
  }).observe(canvas);
  motion.onchange=()=>{playing=!motion.matches;sync()};
  document.addEventListener('visibilitychange',sync);
  addEventListener('palettechange',draw);
  control.onclick=()=>{userMoved=true;playing=!playing;sync()};
  canvas.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0)return;
    userMoved=true;
    canvas.setPointerCapture(e.pointerId);
    drag=[e.clientX,e.clientY,turn,tilt];
    sync();
  };
  canvas.onpointermove=e=>{
    if (!drag || !canvas.hasPointerCapture(e.pointerId)) return;
    turn=drag[2]-(e.clientX-drag[0])*.45;
    tilt=Math.max(-80,Math.min(80,drag[3]+(e.clientY-drag[1])*.4));
    draw();
  };
  canvas.onlostpointercapture=()=>{drag=null;sync()};
  canvas.onkeydown=e=>{
    const v={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,8],ArrowDown:[0,-8]}[e.key];
    if(e.key===' ')control.click();
    else if (v) {
      userMoved=true;
      turn+=v[0];
      tilt=Math.max(-80,Math.min(80,tilt+v[1]));
      draw();
    } else return;
    e.preventDefault();
  };
  sync();
  draw();
  canvas.dataset.ready='true';
  const regions=await regionalPoints;
  points=regions.map(([,lon,lat,weight])=>[vector(lon,lat),weight]);
  // The animation may already be running while the network response arrives.
  // Start facing a real marker, without overriding a manual pan or pause.
  if (regions.length && !userMoved) {
    const focus=regions.reduce((best,next)=>next[3]>best[3]?next:best);
    turn=focus[1]-12;
    tilt=Math.min(48,Math.max(-48,focus[2]*.7));
  }
  draw();
}
