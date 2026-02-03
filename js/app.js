// Minimal app to render phones from data/phones.json and provide search/sort/filter
(async function(){
  const data = await fetch('/data/phones.json').then(r=>r.json()).catch(()=>({phones:[]}));
  const phones = data.phones || [];

  const grid = document.getElementById('phones-grid');
  const searchEl = document.getElementById('search');
  const sortEl = document.getElementById('sort');
  const brandFilter = document.getElementById('brand-filter');
  const modal = document.getElementById('modal');
  const modalBody = document.getElementById('modal-body');
  const closeModal = document.getElementById('close-modal');

  // populate brand filter
  const brands = Array.from(new Set(phones.map(p=>p.brand))).sort();
  brands.forEach(b=>{
    const opt = document.createElement('option'); opt.value = b; opt.textContent = b; brandFilter.appendChild(opt);
  });

  function render(list){
    grid.innerHTML = '';
    if(!list.length){ grid.innerHTML = '<p style="color:var(--muted)">No phones found.</p>'; return }
    list.forEach(p=>{
      const card = document.createElement('article'); card.className='card';
      card.innerHTML = `
        <div style="display:flex;gap:12px;align-items:center">
          <div style="width:72px;height:72px;border-radius:10px;background:linear-gradient(180deg,#0b1220, #06101a);display:grid;place-items:center;font-weight:700;font-size:12px">${p.brand[0]}${p.model[0]}</div>
          <div style="flex:1">
            <div class="title">${p.model}</div>
            <div class="brand">${p.brand} • ${p.year}</div>
          </div>
        </div>
        <div class="specs">
          <div class="badge">${p.display.size}" • ${p.display.type}</div>
          <div class="badge">${p.camera.primary}MP</div>
          <div class="price">${p.price}</div>
        </div>
        <button data-id="${p.id}" aria-label="View details">View details</button>
      `;
      const btn = card.querySelector('button');
      btn.addEventListener('click', ()=>openModal(p));
      grid.appendChild(card);
    })
  }

  function openModal(p){
    modalBody.innerHTML = `
      <h2>${p.model} — ${p.brand}</h2>
      <p style="color:var(--muted)">${p.tagline || ''}</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px">
        <div>
          <h3>Key specs</h3>
          <ul>
            <li>Display: ${p.display.size}" ${p.display.type}, ${p.display.resolution}</li>
            <li>SoC: ${p.soc}</li>
            <li>Memory: ${p.memory}</li>
            <li>Battery: ${p.battery} mAh</li>
            <li>Camera: ${p.camera.primary}MP (main)</li>
          </ul>
        </div>
        <div>
          <h3>Price & rating</h3>
          <p class="price">${p.price}</p>
          <p class="badge">Rating: ${p.rating || '—'}</p>
          <h3 style="margin-top:12px">Notes</h3>
          <p style="color:var(--muted)">${p.notes || 'No notes available.'}</p>
        </div>
      </div>
    `;
    modal.hidden = false;
  }

  closeModal.addEventListener('click', ()=>{ modal.hidden = true })
  modal.addEventListener('click', (e)=>{ if(e.target===modal) modal.hidden=true })

  // interactions
  function applyFilters(){
    const q = searchEl.value.trim().toLowerCase();
    const brand = brandFilter.value;
    let list = phones.filter(p=>{
      const inSearch = !q || p.model.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q);
      const brandMatch = brand === 'all' || p.brand === brand;
      return inSearch && brandMatch;
    });
    const sort = sortEl.value;
    if(sort === 'rating') list.sort((a,b)=>(b.rating||0)-(a.rating||0));
    else if(sort === 'price_low') list.sort((a,b)=>parsePrice(a.price)-parsePrice(b.price));
    else if(sort === 'price_high') list.sort((a,b)=>parsePrice(b.price)-parsePrice(a.price));
    render(list);
  }

  function parsePrice(str){
    if(!str) return 0; return Number((str+'').replace(/[^0-9.-]+/g,'')) || 0
  }

  searchEl.addEventListener('input', debounce(applyFilters, 180));
  sortEl.addEventListener('change', applyFilters);
  brandFilter.addEventListener('change', applyFilters);

  render(phones);

  // small util
  function debounce(fn, wait){ let t; return (...a)=>{ clearTimeout(t); t=setTimeout(()=>fn(...a), wait) }}
})();
