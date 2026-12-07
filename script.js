// ----- World data: edit names, blurbs, colors and stage counts here -----
const WORLDS = [
 {id:'hub',name:'The Snoring Tree',type:'hub',sky:['#a8e6ff','#e9ffd0'],ground:'#4f9d45',accent:'#3f8f3a',
  blurb:'The hub area. A giant sleeping tree where you reach every other world, and where freed Electoons add up.'},
 {id:'jungle',name:'Jibberish Jungle',type:'jungle',stages:7,sky:['#8fe3a0','#f2ffb8'],ground:'#2f8f3c',accent:'#2f8f3c',
  blurb:'Thick vines, bouncy flowers and swinging plants. The first big world, built for learning to run and glide.'},
 {id:'desert',name:'Desert of Dijiridoos',type:'desert',stages:7,sky:['#ffd27a','#fff0c2'],ground:'#e0a24a',accent:'#c9741a',
  blurb:'Sunbaked dunes, cacti and giant musical instruments scattered across the sand.'},
 {id:'gourmand',name:'Gourmand Land',type:'food',stages:7,sky:['#ffc2dc','#fff3b0'],ground:'#d98a4e',accent:'#d6336c',
  blurb:'A kitchen kingdom of cakes, fruit and sizzling pans. Everything here is edible, or tries to eat you.'},
 {id:'sea',name:'Sea of Serendipity',type:'sea',stages:7,sky:['#62c9ff','#d4f4ff'],ground:'#1f7fb8',accent:'#1b7fc4',
  blurb:'Swim, dive and bounce through bubbles, ships and sea creatures.'},
 {id:'pique',name:'Mystical Pique',type:'mountain',stages:7,sky:['#c9d8ff','#f4ecff'],ground:'#7b7fc4',accent:'#5a55c9',
  blurb:'Steep snowy peaks, icy slides and wind-swept ledges high above the clouds.'},
 {id:'clouds',name:'Moody Clouds',type:'clouds',stages:7,sky:['#b7a4ff','#ffd1f0'],ground:'#fff',accent:'#8a5bd6',
  blurb:'Sky islands and stormy puffs where the weather changes with the mood.'},
 {id:'dead',name:'Land of the Livid Dead',type:'dead',stages:7,sky:['#2a1b4a','#6b3a7a'],ground:'#2d1a3f',accent:'#8a2fa8',
  blurb:'A spooky graveyard realm of tombstones, skeletons and one very grumpy final stretch.'}
];
const WORLD_PIN = ['jungle','desert','gourmand','sea','pique','clouds','dead'];
const KEY = 'rayman-origins-progress-v1';
let progress = {};
try { progress = JSON.parse(localStorage.getItem(KEY)) || {}; } catch(e){}
let current = 'hub', selected = null;

const $ = id => document.getElementById(id);
const save = () => { try{ localStorage.setItem(KEY, JSON.stringify(progress)); }catch(e){} };
const stageId = (w,i) => w.id+'-'+i;

function updateTally(){
  const all = WORLDS.filter(w=>w.stages);
  $('total').textContent = all.reduce((s,w)=>s+w.stages,0);
  $('cleared').textContent = Object.values(progress).filter(Boolean).length;
}

function buildTabs(){
  $('tabs').innerHTML = '';
  WORLDS.forEach(w=>{
    const b = document.createElement('button');
    b.textContent = w.name; b.setAttribute('role','tab');
    b.setAttribute('aria-selected', w.id===current);
    b.onclick = ()=>show(w.id);
    $('tabs').appendChild(b);
  });
}

// ----- Scenery for each world type (simple original SVG shapes) -----
function scenery(w){
  let s = '';
  const r = (a,b)=>a+((a*31+b*17)%97)/97; // stable pseudo-random
  switch(w.type){
   case 'hub': s += `<rect x="360" y="170" width="80" height="260" rx="30" fill="#8a5a33"/><ellipse cx="400" cy="140" rx="230" ry="110" fill="#3f9d45"/><ellipse cx="270" cy="170" rx="120" ry="70" fill="#4cb852"/><ellipse cx="540" cy="170" rx="120" ry="70" fill="#4cb852"/><text x="400" y="150" class="lbl" font-size="34">Z z z</text>`;break;
   case 'jungle': for(let i=0;i<9;i++){const x=40+i*90;s+=`<rect x="${x}" y="${230+(i%3)*20}" width="18" height="${230}" fill="#6b4a2b"/><circle cx="${x+9}" cy="${220+(i%3)*20}" r="${48+(i%2)*14}" fill="#1f7a34" opacity=".75"/>`}break;
   case 'desert': s+=`<circle cx="650" cy="80" r="50" fill="#fff3a0"/>`;for(let i=0;i<4;i++){s+=`<ellipse cx="${100+i*220}" cy="440" rx="190" ry="90" fill="#f0b559"/>`}s+=`<g fill="#3d8a3a"><rect x="90" y="330" width="16" height="80" rx="8"/><rect x="70" y="350" width="12" height="30" rx="6"/><rect x="114" y="345" width="12" height="30" rx="6"/><rect x="690" y="320" width="16" height="90" rx="8"/></g>`;break;
   case 'food': for(let i=0;i<7;i++){const x=70+i*115;s+=`<rect x="${x}" y="${370}" width="70" height="60" rx="8" fill="#f7d9a8"/><path d="M${x} 372 q35 -50 70 0z" fill="${i%2?'#ff6fa5':'#fff'}"/><circle cx="${x+35}" cy="338" r="8" fill="#e8283c"/>`}break;
   case 'sea': for(let i=0;i<22;i++){s+=`<circle cx="${(i*47)%780+10}" cy="${(i*83)%400+20}" r="${5+(i%4)*3}" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/>`}s+=`<path d="M0 420 q50 -40 100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 v60 h-800z" fill="#1f7fb8" opacity=".6"/>`;break;
   case 'mountain': s+=`<polygon points="40,460 230,150 420,460" fill="#8e92d6"/><polygon points="230,150 195,215 230,200 262,215" fill="#fff"/><polygon points="300,460 560,90 800,460" fill="#7479c4"/><polygon points="560,90 515,175 560,158 605,175" fill="#fff"/>`;break;
   case 'clouds': for(let i=0;i<8;i++){const x=70+(i%4)*210,y=90+Math.floor(i/4)*250;s+=`<g fill="#fff" opacity=".9"><ellipse cx="${x}" cy="${y}" rx="80" ry="28"/><ellipse cx="${x-30}" cy="${y-18}" rx="38" ry="28"/><ellipse cx="${x+25}" cy="${y-24}" rx="44" ry="32"/></g>`}break;
   case 'dead': s+=`<circle cx="670" cy="80" r="46" fill="#f7f0c0"/>`;for(let i=0;i<9;i++){const x=40+i*88;s+=`<path d="M${x} 440 v-60 a22 22 0 0 1 44 0 v60z" fill="#4a3a63"/><rect x="${x+20}" y="${392}" width="4" height="22" fill="#2d1a3f"/>`}break;
  }
  return s;
}

// ----- Map drawing: nodes along a winding path -----
function drawMap(w){
  const hub = w.type==='hub';
  const items = hub ? WORLD_PIN.map(id=>WORLDS.find(x=>x.id===id)) : Array.from({length:w.stages},(_,i)=>({i}));
  const n = items.length, pts = items.map((_,k)=>{
    const t = k/(n-1);
    return [70+t*660, 250+Math.sin(t*Math.PI*2.2)*110*(k%2?1:-1)*0.6 + Math.cos(t*5)*40];
  });
  let d = 'M'+pts.map(p=>p.join(',')).join(' L');
  let svg = `<svg viewBox="0 0 800 480" role="img" aria-label="Map of ${w.name}"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${w.sky[0]}"/><stop offset="1" stop-color="${w.sky[1]}"/></linearGradient></defs>
  <rect width="800" height="480" fill="url(#sky)"/>${scenery(w)}
  <rect y="440" width="800" height="40" fill="${w.ground}"/>
  <path d="${d}" fill="none" stroke="#2b1d3a" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" opacity=".25"/>
  <path d="${d}" fill="none" stroke="#fff8e6" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 16"/>`;
  items.forEach((it,k)=>{
    const [x,y] = pts[k];
    const id = hub ? null : stageId(w,k+1);
    const done = !hub && progress[id];
    const label = hub ? it.name : 'Stage '+(k+1);
    svg += `<g class="node${done?' done':''}${selected===k?' sel':''}" data-k="${k}" tabindex="0" role="button" aria-label="${label}${done?', cleared':''}">
      <circle cx="${x}" cy="${y}" r="24" fill="${hub?it.accent:'#fff'}"/>
      <text x="${x}" y="${y+6}" ${hub?'fill="#fff" style="fill:#fff"':''}>${hub?(k+1):(done?'★':k+1)}</text>
      ${hub?`<text class="lbl" x="${x}" y="${y+(k%2?48:-34)}">${it.name}</text>`:''}</g>`;
  });
  svg += '</svg>';
  $('mapWrap').innerHTML = svg;
  $('mapWrap').querySelectorAll('.node').forEach(g=>{
    const act = ()=>pick(w, +g.dataset.k);
    g.onclick = act;
    g.onkeydown = e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); act(); } };
  });
}

function pick(w,k){
  if(w.type==='hub'){ show(WORLD_PIN[k]); window.scrollTo({top:0,behavior:'smooth'}); return; }
  selected = k; drawMap(w); renderPanel(w);
  const g = $('mapWrap').querySelector(`.node[data-k="${k}"]`); if(g) g.focus();
}

function renderPanel(w){
  const p = $('panel');
  if(w.type==='hub'){ p.innerHTML = '<h3>Choose a world</h3><p>Select any numbered portal on the map to travel there.</p>'; return; }
  if(selected===null){ p.innerHTML = '<h3>Select a stage</h3><p>Tap a numbered circle on the path to see it and mark it cleared.</p>'; return; }
  const id = stageId(w,selected+1), done = !!progress[id];
  p.innerHTML = `<h3>${w.name}: Stage ${selected+1}</h3>
    <p>${done?'Cleared. Nice run!':'Not cleared yet.'} Stage ${selected+1} of ${w.stages} in this world.</p>
    <button id="toggle">${done?'Mark as not cleared':'Mark as cleared'}</button>`;
  $('toggle').onclick = ()=>{ progress[id] = !progress[id]; save(); updateTally(); drawMap(w); renderPanel(w); $('toggle').focus(); };
}

function show(id){
  current = id; selected = null;
  const w = WORLDS.find(x=>x.id===id);
  document.documentElement.style.setProperty('--accent', w.accent);
  $('wName').textContent = w.name; $('wBlurb').textContent = w.blurb;
  buildTabs(); drawMap(w); renderPanel(w);
}

updateTally(); show('hub');