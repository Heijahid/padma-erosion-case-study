(function () {
  'use strict';
  const $ = id => document.getElementById(id), R = window.RESULTS;
  // ---- charts
  $('charts').innerHTML = Object.entries(R).map(([site, r]) => {
    const W = 460, H = 270, L = 48, B = 34, T = 22, P = r.periods, mx = Math.max(...P.flatMap(p => [p.erosion_rate, p.accretion_rate])), step = mx > 1000 ? 1000 : 50, top = Math.ceil(mx / step) * step;
    const y = v => H - B - v / top * (H - B - T), g = (W - L) / P.length, w = Math.min(40, g / 3); let s = '';
    for (let v = 0; v <= top; v += step) s += `<line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${L - 6}" y="${y(v) + 5}" font-size="13" text-anchor="end">${v}</text>`;
    P.forEach((p, i) => { const c = L + g * (i + .5);
      [['erosion_rate', 'var(--ero)', -w - 1], ['accretion_rate', 'var(--acc2)', 1]].forEach(b => { const v = p[b[0]]; s += `<rect x="${c + b[2]}" y="${y(v)}" width="${w}" height="${y(0) - y(v)}" fill="${b[1]}"/><text x="${c + b[2] + w / 2}" y="${y(v) - 5}" font-size="13" text-anchor="middle">${v.toFixed(0)}</text>`; });
      s += `<text x="${c}" y="${H - 10}" font-size="13" text-anchor="middle">${p.start}–${p.end}</text>`; });
    return `<div><h3 style="margin-top:0">${site}</h3><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${site}: erosion and accretion rate by period">${s}</svg></div>`;
  }).join('');
  const cell = v => v === undefined ? '<td class="mute">needs 2 periods</td>' : `<td class="${v > 2 || v < .5 ? 'bad' : ''}">${v.toFixed(1)}</td>`;
  $('hind').innerHTML = Object.entries(R).map(([s, r]) => r.hindcast.map(h => `<tr><td>${s.split(',')[0]}, ${h.period.replace('-', '–')}</td>${cell(h.ratio.last)}${cell(h.ratio.mean)}${cell(h.ratio.trend)}</tr>`).join('')).join('');
  // ---- digitiser
  const S = { imgs: [], ts: [], cur: 0, zoom: 1, log: [] }, cv = $('cv'), cx = cv.getContext('2d');
  const im = () => S.imgs[S.cur], tr = () => S.ts[+$('tr').value];
  const frameOf = i => (i.A && i.B && +$('dist').value > 0) ? GEO.frame(i.A, i.B, +$('dist').value) : null;
  $('files').onchange = async e => {
    $('err').textContent = '';
    for (const f of e.target.files) {
      const el = new Image(); el.src = URL.createObjectURL(f);
      try { await el.decode(); } catch (x) { $('err').textContent = f.name + ' could not be opened as an image.'; $('work').hidden = false; continue; }
      const m = f.name.match(/(19[7-9]\d|20\d\d)/); S.imgs.push({ el, name: f.name, year: m ? +m[1] : '', bank: {} });
    }
    if (!S.imgs.length) return;
    S.imgs.sort((a, b) => (a.year || 9999) - (b.year || 9999)); S.cur = 0; S.log = []; if (!S.ts.length) S.ts.push({ name: 'T1' });
    $('work').hidden = false; S.zoom = Math.min(1, ($('stage').clientWidth || 800) / im().el.width); refresh();
  };
  function next() { const i = im(), t = tr(); if (!i.A) return ['A', 'Click landmark A. Use something that never moves, such as a road junction.']; if (!i.B) return ['B', 'Click landmark B, far from A.'];
    if (!(+$('dist').value > 0)) return [null, 'Enter the real distance between A and B above.']; if (!t.asset) return ['asset', `${t.name}: click the asset, such as a school or a house.`]; if (!t.river) return ['river', `${t.name}: click across the river, to set the direction of the line.`];
    if (!i.bank[t.name]) return ['bank', `${t.name}: click where the line meets the bank in this image.`]; return [null, 'This transect is done in this image. Choose the next image, or add a transect.']; }
  cv.onclick = e => { const b = cv.getBoundingClientRect(), p = { x: (e.clientX - b.left) / S.zoom, y: (e.clientY - b.top) / S.zoom }, [k] = next(), i = im(), t = tr(); if (!k) return; $('err').textContent = '';
    try { if (k === 'A') i.A = p; else if (k === 'B') { GEO.frame(i.A, p, 1); i.B = p; } else { const g = frameOf(i).toGround(p); if (k === 'river') GEO.measure(t.asset, g, g); if (k === 'bank') i.bank[t.name] = g; else t[k] = g; } S.log.push([k, i, t]); } catch (x) { $('err').textContent = x.message; } refresh(); };
  $('undo').onclick = () => { const l = S.log.pop(); if (!l) return; const [k, i, t] = l; if (k === 'A' || k === 'B') delete i[k]; else if (k === 'bank') delete i.bank[t.name]; else delete t[k]; S.cur = S.imgs.indexOf(i); refresh(); };
  $('img').onchange = e => { S.cur = +e.target.value; refresh(); }; $('tr').onchange = refresh; $('dist').oninput = refresh;
  $('year').onchange = e => { im().year = +e.target.value || ''; refresh(); };
  $('addT').onclick = () => { S.ts.push({ name: 'T' + (S.ts.length + 1) }); refresh(S.ts.length - 1); };
  $('zin').onclick = () => { S.zoom = Math.min(6, S.zoom * 1.4); draw(); }; $('zout').onclick = () => { S.zoom = Math.max(.1, S.zoom / 1.4); draw(); };
  function rows() { const o = []; S.ts.forEach(t => S.imgs.forEach(i => { if (t.asset && t.river && i.bank[t.name]) { const m = GEO.measure(t.asset, t.river, i.bank[t.name]); o.push({ t: t.name, y: i.year, d: m.along, off: m.off, name: i.name }); } })); return o; }
  function draw() {
    const i = im(), z = S.zoom; cv.width = i.el.width * z; cv.height = i.el.height * z; cx.drawImage(i.el, 0, 0, cv.width, cv.height); const f = frameOf(i);
    const dot = (p, c, n) => { cx.beginPath(); cx.arc(p.x * z, p.y * z, 7, 0, 7); cx.fillStyle = c; cx.fill(); cx.strokeStyle = '#fff'; cx.lineWidth = 2; cx.stroke(); cx.font = '600 15px sans-serif'; cx.lineWidth = 4; cx.strokeStyle = '#000'; cx.strokeText(n, p.x * z + 11, p.y * z + 5); cx.fillStyle = '#fff'; cx.fillText(n, p.x * z + 11, p.y * z + 5); };
    if (f) S.ts.forEach(t => { if (!t.asset) return; const a = f.toImage(t.asset); if (t.river) { const r = f.toImage(t.river); cx.beginPath(); cx.moveTo(a.x * z, a.y * z); cx.lineTo(r.x * z, r.y * z); cx.strokeStyle = '#ffe14d'; cx.lineWidth = 2; cx.stroke(); } dot(a, '#c2185b', t.name); if (i.bank[t.name]) dot(f.toImage(i.bank[t.name]), '#0277bd', 'bank'); });
    if (i.A) dot(i.A, '#2e7d32', 'A'); if (i.B) dot(i.B, '#2e7d32', 'B');
  }
  function refresh(sel) {
    if (!S.imgs.length) return; const keep = typeof sel === 'number' ? sel : Math.max(0, +$('tr').value || 0);
    $('img').innerHTML = S.imgs.map((i, k) => `<option value="${k}">${i.year || 'no year'}: image ${k + 1}</option>`).join(''); $('img').value = S.cur; $('year').value = im().year;
    $('tr').innerHTML = S.ts.map((t, k) => `<option value="${k}">${t.name}</option>`).join(''); $('tr').value = keep; $('step').textContent = next()[1]; draw();
    $('out').innerHTML = rows().map(r => `<tr><td>${r.t}</td><td>${r.y || '<span class="bad">add the year</span>'}</td><td>${r.d.toFixed(0)}</td><td class="${r.off > 60 ? 'bad' : ''}">${r.off.toFixed(0)} m</td></tr>`).join('') || '<tr><td colspan="4" class="mute">No measurements yet</td></tr>';
  }
  $('csv').onclick = () => { const r = rows(); $('err').textContent = ''; if (!r.length) { $('err').textContent = 'Mark at least one bank first.'; return; } if (r.some(x => !x.y)) { $('err').textContent = 'Add the year of every image first.'; return; }
    const t = 'transect,year,distance_m,households,asset_value_lakh\n' + r.sort((a, b) => a.t.localeCompare(b.t, undefined, { numeric: true }) || a.y - b.y).map(x => `${x.t},${x.y},${x.d.toFixed(1)},0,0`).join('\n') + '\n', a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/csv' })); a.download = 'my_transects.csv'; a.click(); };
})();
