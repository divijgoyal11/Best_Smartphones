// SPA main module: client-side router, Fuse.js search, Chart.js charts
const root = document.body;

async function loadData(){
  const resp = await fetch('/data/phones.json');
  return await resp.json();
}

function el(tag, props = {}, ...children){
  const e = document.createElement(tag);
  Object.entries(props).forEach(([k,v])=>{ if(k==='class') e.className=v; else if(k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k,v); });
  children.flat().forEach(c=>{ if(c==null) return; e.append(typeof c==='string'? document.createTextNode(c): c); });
  return e;
}

function navLink(hash, text){
  const a = el('a',{href:hash}); a.textContent = text; return a;
}

function header(){
  const h = el('header',{class:'site-header container'});
  const top = el('div',{class:'topbar container'});
  const left = el('div',{}, el('h1',{}, 'Best Smartphones'));
  const nav = el('nav',{class:'nav'});
  nav.append(navLink('#/','Home'), navLink('#/list','Phones'), navLink('#/about','About'));
  top.append(left, nav);
  h.append(top);
  return h;
}

function hero(){
  return el('div',{class:'hero container'},
    el('h2',{}, 'Curated picks — interactive'),
    el('p',{style:'color:var(--muted)'}, 'Search, compare, and read richer details with charts and images.')
  );
}

function phonesListView(data, fuse){
  const container = el('div',{class:'container'});
  const controls = el('section',{class:'controls'});
  const search = el('input',{id:'search',type:'search',placeholder:'Search phones or brands...'});
  const sort = el('select',{id:'sort'});
  ['featured','rating','price_low','price_high'].forEach(v=>{ const o=el('option',{}); o.value=v; o.textContent=v.replace('_',' '); sort.appendChild(o)});
  controls.append(search, sort);

  const grid = el('section',{class:'grid',id:'phones-grid'});
  container.append(controls, grid);

  function renderList(list){
    grid.innerHTML='';
    if(!list.length) { grid.appendChild(el('p',{style:'color:var(--muted)'}, 'No phones found.')); return }
    list.forEach(p=>{
      const card = el('article',{class:'card'});
      const img = el('img',{src:p.image,alt:p.model,class:'phone-img'});
      const title = el('div',{class:'title'}, p.model);
      const brand = el('div',{class:'brand'}, `${p.brand} • ${p.year}`);
      const specs = el('div',{class:'specs'}, el('div',{class:'badge'}, `${p.display.size}" • ${p.display.type}`), el('div',{class:'badge'}, `${p.camera.primary}MP`), el('div',{class:'price'}, p.price));
      const btn = el('button', {onclick:()=>navigateTo(`/phone/${p.id}`)}, 'View details');
      const left = el('div',{}, img);
      const right = el('div',{}, title, brand, specs, btn);
      card.append(left,right);
      grid.appendChild(card);
    })
  }

  function apply(list){
    const q = search.value.trim();
    let out = list;
    if(q) out = fuse.search(q).map(r=>r.item);
    const s = sort.value;
    if(s==='rating') out = out.slice().sort((a,b)=> (b.rating||0)-(a.rating||0));
    else if(s==='price_low') out = out.slice().sort((a,b)=>parsePrice(a.price)-parsePrice(b.price));
    else if(s==='price_high') out = out.slice().sort((a,b)=>parsePrice(b.price)-parsePrice(a.price));
    renderList(out);
  }

  search.addEventListener('input', debounce(()=>apply(data.phones), 150));
  sort.addEventListener('change', ()=>apply(data.phones));

  // initial render
  renderList(data.phones);
  return container;
}

function phoneDetailView(data, id){
  const p = data.phones.find(x=>x.id===id);
  if(!p) return el('div',{class:'container'}, el('h2',{}, 'Phone not found'));
  const container = el('div',{class:'container'});
  const grid = el('div',{class:'details-grid'});
  const left = el('div',{}, el('img',{src:p.image,alt:p.model,class:'phone-img'}), el('h3',{}, p.model), el('div',{class:'badge'}, `${p.brand} • ${p.year}`), el('p',{style:'color:var(--muted)'}, p.tagline));
  const right = el('div',{},
    el('h2',{}, p.model),
    el('p',{class:'price'}, p.price),
    el('h3',{}, 'Key specs'),
    el('ul',{},
      el('li',{}, `SoC: ${p.soc}`),
      el('li',{}, `Memory: ${p.memory}`),
      el('li',{}, `Battery: ${p.battery} mAh`),
      el('li',{}, `Display: ${p.display.size}\" ${p.display.type} (${p.display.resolution})`),
      el('li',{}, `Camera: ${p.camera.primary}MP main`)
    ),
    el('h3',{}, 'Notes'), el('p',{style:'color:var(--muted)'}, p.notes),
    el('h3',{}, 'Compare (performance)'),
    el('canvas',{id:'perfChart',width:400,height:200})
  );
  grid.append(left,right); container.append(grid);

  // draw chart comparing this phone's performance to others
  setTimeout(()=>{
    const ctx = document.getElementById('perfChart');
    if(!ctx) return;
    const others = data.phones.filter(x=>x.id!==p.id).slice(0,4);
    const labels = [p.model].concat(others.map(o=>o.model));
    const vals = [p.performance_score].concat(others.map(o=>o.performance_score));
    new Chart(ctx,{type:'bar',data:{labels, datasets:[{label:'Performance score',data:vals, backgroundColor:'#00c2a8'}]}});
  },80);

  return container;
}

function aboutView(data){
  const c = el('div',{class:'container'});
  c.append(el('h2',{}, 'About this guide'), el('p',{style:'color:var(--muted)'}, 'This mini SPA demonstrates searchable listings, details and charts. Data is client-side JSON.'));
  c.append(el('h3',{}, 'Top performance — chart'));
  c.append(el('canvas',{id:'topChart',width:600,height:200}));
  setTimeout(()=>{
    const ctx = document.getElementById('topChart');
    if(!ctx) return;
    const sorted = data.phones.slice().sort((a,b)=> (b.performance_score||0)-(a.performance_score||0)).slice(0,5);
    new Chart(ctx,{type:'radar', data:{labels:sorted.map(p=>p.model), datasets:[{label:'Performance score', data:sorted.map(p=>p.performance_score), backgroundColor:'rgba(0,194,168,0.2)', borderColor:'#00c2a8'}]}});
  },80);
  return c;
}

function parsePrice(str){ return Number((str+'').replace(/[^0-9.-]+/g,'')) || 0 }
function debounce(fn, wait){ let t; return (...a)=>{ clearTimeout(t); t=setTimeout(()=>fn(...a), wait) }}

function navigateTo(path){ location.hash = '#'+path; }

// Router
async function mount(){
  const data = await loadData();
  const fuse = new Fuse(data.phones, {keys:['model','brand','tagline'], threshold:0.3});
  root.innerHTML='';
  root.appendChild(header());
  root.appendChild(hero());
  const outlet = el('div',{id:'outlet'});
  root.appendChild(outlet);

  function renderRoute(){
    const hash = location.hash.replace(/^#/, '') || '/';
    outlet.innerHTML = '';
    if(hash === '/' ) outlet.appendChild(phonesListView(data, fuse));
    else if(hash.startsWith('/list')) outlet.appendChild(phonesListView(data, fuse));
    else if(hash.startsWith('/phone/')){ const id = hash.split('/')[2]; outlet.appendChild(phoneDetailView(data, id)); }
    else if(hash.startsWith('/about')) outlet.appendChild(aboutView(data));
    else outlet.appendChild(el('div',{class:'container'}, el('h2',{}, 'Not found')));
    // highlight active nav
    document.querySelectorAll('.nav a').forEach(a=> a.classList.toggle('active', a.getAttribute('href')===('#'+hash)));
  }

  window.addEventListener('hashchange', renderRoute);
  renderRoute();
}

mount();

