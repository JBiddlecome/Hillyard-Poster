
async function loadData(){
  const res = await fetch('data.json', { cache: 'no-store' });
  if(!res.ok) throw new Error('Unable to load data.json');
  return await res.json();
}

function normalize(s){
  return (s || '').toString().toLowerCase();
}

function matches(p, q){
  const hay = normalize([
    p.name, p.sku, p.dilution, p.dwell, p.notes, p.use_cases, (p.tags||[]).join(' ')
  ].join(' | '));
  return hay.includes(normalize(q));
}

function cardHTML(p){
  const warn = /do not|must use gloves|do not mix|do not mop/i.test(p.use_cases + ' ' + p.notes)
    ? `<div class="warning"><strong>Safety/usage note:</strong> ${escapeHTML(p.notes)} ${escapeHTML(p.use_cases)}</div>`
    : '';

  return `
  <article class="card">
    <div class="card-top">
      <div>
        <h4>${escapeHTML(p.name)}</h4>
        <div class="sku">SKU: ${escapeHTML(p.sku)}</div>
      </div>
      <div class="tags">
        ${(p.tags||[]).map(t => `<span class="tag">${escapeHTML(t)}</span>`).join('')}
      </div>
    </div>

    <dl class="grid kv">
      <div>
        <dt>Dilution</dt>
        <dd>${escapeHTML(p.dilution)}</dd>
      </div>
      <div>
        <dt>Dwell time</dt>
        <dd>${escapeHTML(p.dwell)}</dd>
      </div>
      <div>
        <dt>Notes</dt>
        <dd>${escapeHTML(p.notes)}</dd>
      </div>
      <div>
        <dt>Use cases</dt>
        <dd>${escapeHTML(p.use_cases)}</dd>
      </div>
    </dl>
    ${warn}
  </article>`;
}

function escapeHTML(str){
  return (str ?? '')
    .replaceAll('&','&amp;')
    .replaceAll('<','&lt;')
    .replaceAll('>','&gt;')
    .replaceAll('"','&quot;')
    .replaceAll("'","&#039;");
}

function render(list, containerId){
  const el = document.getElementById(containerId);
  el.innerHTML = list.map(cardHTML).join('') || '<p class="muted">No results.</p>';
}

function attachSearch(inputId, list, containerId){
  const input = document.getElementById(inputId);
  input.addEventListener('input', () => {
    const q = input.value.trim();
    if(!q) return render(list, containerId);
    render(list.filter(p => matches(p, q)), containerId);
  });
}

(async function main(){
  const data = await loadData();
  render(data.page1, 'cards1');
  render(data.page2, 'cards2');
  attachSearch('search1', data.page1, 'cards1');
  attachSearch('search2', data.page2, 'cards2');
})().catch(err => {
  console.error(err);
  document.getElementById('cards1').innerHTML = '<p class="muted">Failed to load data.</p>';
  document.getElementById('cards2').innerHTML = '<p class="muted">Failed to load data.</p>';
});
