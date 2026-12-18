/* Data Score — componentes novos (tabela ordenável, progresso, barras 100%, mapa de calor, sankey, faixa, cascata) e estrutura das páginas. Expõe window.PG. */
(function () {
  'use strict';
  var L = window.L; if (!L) return;
  var F = L.F, mk = L.mk, COL = L.COL, Y = L.Y, NS = 'http://www.w3.org/2000/svg';
  var PG = window.PG = { P: {} };
  var RC = { Sudeste: '#2D3776', Sul: '#15AD76', Nordeste: '#E0A526', Norte: '#6F7FE6', 'Centro-Oeste': '#8A8FA8' };
  function svgEl(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) if (attrs.hasOwnProperty(k)) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function sortBy(a, f, d) { return a.slice().sort(function (x, y) { return (f(y) - f(x)) * (d || 1); }); }
  function scopeR(y) { return L.isPartial(y) ? L.lastFull(y) : 38; }
  function cmpR() { var r = 38; L.avail.forEach(function (a) { r = Math.min(r, scopeR(a)); }); return r; }
  function prevYear(y) { var p = null; L.avail.forEach(function (a) { if (+a < +y) p = a; }); return p; }
  function gs(y, maxR) { y = y || L.year(); if (y === 'all') { var o = []; L.avail.forEach(function (a) { o = o.concat(L.pubGames(a, scopeR(a))); }); return o; } return L.pubGames(y, maxR); }
  function pct(a, b) { return b ? (a / b - 1) * 100 : null; }
  function dateBr(s) { var p = (s || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : ''; }

  /* ---------- estrutura ---------- */
  function app() { var a = document.getElementById('app'); a.textContent = ''; return a; }
  function info(txt) { var b = mk('span', 'info'); b.tabIndex = 0; b.setAttribute('role', 'note'); b.setAttribute('aria-label', txt); b.appendChild(mk('i', null, 'i')); b.appendChild(mk('span', 'ib', txt)); return b; }
  function sec(parent, title, infoTxt, alt, id) {
    var s = mk('section', 'sec2' + (alt ? ' alt' : '')); if (id) s.id = id; var w = mk('div', 'wrap'), h = mk('h2', 'q', title); if (infoTxt) h.appendChild(info(infoTxt));
    w.appendChild(h); var body = mk('div', 'sbody'); w.appendChild(body); s.appendChild(w); parent.appendChild(s); return body;
  }
  function upd(y) {
    var h = document.getElementById('upd'); if (!h) return; h.textContent = '';
    h.appendChild(document.createTextNode(L.isPartial(y) ? 'Dados até a rodada ' + L.lastFull(y) : 'Temporada completa'));
    var a = mk('a', 'updl', 'histórico de atualizações'); a.href = 'sobre.html#historico'; h.appendChild(document.createTextNode(' · ')); h.appendChild(a);
  }
  function chips(parent, items) { var c = mk('div', 'chips'); items.forEach(function (x) { var s = mk('span', 'chip', x); c.appendChild(s); }); parent.appendChild(c); return c; }

  /* ---------- cartões ---------- */
  function delta(cur, prev, mode) {
    if (prev == null || !prev) return null; var d = mode === 'pp' ? cur - prev : (cur / prev - 1) * 100;
    if (Math.abs(d) < 0.05) return { t: '—', up: null, flat: true };
    return { t: mode === 'pp' ? (d > 0 ? '+' : d < 0 ? '−' : '') + Math.abs(d).toFixed(1).replace('.', ',') + ' p.p.' : F.spct(d), up: d >= 0 };
  }
  function cardGroups(parent, groups) {
    var wrap = mk('div', 'kgroups');
    groups.forEach(function (g) {
      var box = mk('div', 'kgrp'); box.appendChild(mk('div', 'kgt', g.t)); var row = mk('div', 'krow'); row.style.setProperty('--n', g.c.length > 4 ? 3 : g.c.length);
      g.c.forEach(function (c) { var k = mk('div', 'kpi'); k.appendChild(mk('div', 'kl', c[0])); k.appendChild(mk('div', 'kv', c[1]));
        if (c[2]) { var d = mk('div', 'kd ' + (c[2].flat ? 'flat' : c[2].up ? 'up' : 'dn')); d.textContent = (c[2].flat ? '' : c[2].up ? '▲ ' : '▼ ') + c[2].t; if (c[3]) d.title = c[3]; k.appendChild(d); }
        else if (c[3] && !c[4]) k.appendChild(mk('div', 'ks', c[3]));
        if (c[4]) k.appendChild(mk('div', 'ks rk', c[4])); row.appendChild(k); });
      box.appendChild(row); wrap.appendChild(box);
    }); parent.appendChild(wrap); return wrap;
  }

  /* ---------- tabela ordenável pelo título da coluna ---------- */
  function sortTable(cols, rows, o) {
    o = o || {}; var st = { k: o.sort == null ? 0 : o.sort, d: o.dir || -1 }, expanded = false, box = mk('div', 'tbl-box'), sc = mk('div', 'tbl-scroll'); box.appendChild(sc);
    function draw() {
      sc.textContent = ''; var t = mk('table', 'dt st2t'), th = mk('thead'), tr = mk('tr'); if (o.compact) t.className += ' cpt';
      cols.forEach(function (c, i) { var h = mk('th', 'a' + (c.a || (c.n ? 'r' : 'l')) + (c.v ? ' srt' : '')); if (c.w) h.style.width = c.w; if (c.title) h.title = c.title;
        var lab = mk('span', null, c.h); h.appendChild(lab);
        if (c.v) { var ar = mk('em', 'ar', st.k === i ? (st.d < 0 ? '↓' : '↑') : '↕'); if (st.k !== i) ar.className = 'ar off'; h.appendChild(ar); h.tabIndex = 0; h.setAttribute('aria-sort', st.k === i ? (st.d < 0 ? 'descending' : 'ascending') : 'none');
          var go = function () { if (st.k === i) st.d = -st.d; else { st.k = i; st.d = c.n === false ? 1 : -1; } draw(); }; h.addEventListener('click', go); h.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); }
        tr.appendChild(h); }); th.appendChild(tr); t.appendChild(th);
      var c0 = cols[st.k], list = rows.slice();
      if (c0 && c0.v) list.sort(function (a, b) { var x = c0.v(a), y = c0.v(b); if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1; return (typeof x === 'string' ? x.localeCompare(y, 'pt-BR') : x - y) * st.d; });
      var show = o.limit && !expanded ? list.slice(0, o.limit) : list, tb = mk('tbody');
      show.forEach(function (r, ri) { var rr = mk('tr'); if (o.onRow) { rr.className = 'clk'; rr.addEventListener('click', function () { o.onRow(r); }); }
        cols.forEach(function (c) { var td = mk('td', 'a' + (c.a || (c.n ? 'r' : 'l'))); var v = c.f ? c.f(r, ri) : c.v(r); if (v && v.nodeType) td.appendChild(v); else if (v && typeof v === 'object') { td.textContent = v.t; if (v.c) td.style.color = v.c; if (v.b) td.style.fontWeight = 700; if (v.bg) td.style.background = v.bg; } else td.textContent = v == null ? '—' : v; rr.appendChild(td); });
        tb.appendChild(rr); }); t.appendChild(tb); sc.appendChild(t);
      if (o.limit && list.length > o.limit) { var more = mk('button', 'morebtn', expanded ? 'Mostrar menos' : 'Ver todos (' + list.length + ')'); more.type = 'button'; more.addEventListener('click', function () { expanded = !expanded; draw(); }); sc.appendChild(more); }
    }
    draw(); return box;
  }
  function clubC(s, long) { var sp = mk('span', 'cn'); sp.appendChild(L.dot(s)); sp.appendChild(document.createTextNode(long ? L.nm(s) : s)); return sp; }

  /* ---------- progresso do campeonato ---------- */
  function progress(parent, y) {
    var all = L.games(y), done = all.filter(function (g) { return g.has; }).length, tot = all.length || 380, rods = {};
    all.forEach(function (g) { var r = rods[g.rod] = rods[g.rod] || [0, 0]; r[1]++; if (g.has) r[0]++; });
    var box = mk('div', 'prog'), top = mk('div', 'prog-t'); top.appendChild(mk('span', null, 'Partidas analisadas')); var b = mk('b', null, done + ' de ' + tot); top.appendChild(b); box.appendChild(top);
    var bar = mk('div', 'prog-b'), fl = mk('i'); fl.style.width = (tot ? done / tot * 100 : 0) + '%'; bar.appendChild(fl); bar.title = done + ' de ' + tot + ' partidas'; b.textContent = done + ' de ' + tot + ' · ' + Math.round(tot ? done / tot * 100 : 0) + '%';
    box.appendChild(bar);
    var withD = all.filter(function (g) { return g.has && g.desp; }), lastD = 0; withD.forEach(function (g) { if (g.rod > lastD) lastD = g.rod; });
    if (lastD && lastD < 38) { var mark = mk('div', 'prog-m'), pm = mk('div', 'pm'); pm.style.left = (lastD / 38 * 100) + '%'; pm.appendChild(mk('span', null, 'despesa e lucro até a R' + lastD)); mark.appendChild(pm); box.appendChild(mark); }
    parent.appendChild(box); return box;
  }

  /* ---------- barras 100% empilhadas ---------- */
  function stackH(parent, rows, cats, o) {
    o = o || {}; var box = mk('div', 'stk'); var lg = mk('div', 'llg an-lg'); cats.forEach(function (c) { var sp = mk('span'), i = mk('i'); i.style.background = c.c; sp.appendChild(i); sp.appendChild(document.createTextNode(c.n)); lg.appendChild(sp); }); box.appendChild(lg);
    rows.forEach(function (r) {
      var tot = r.vals.reduce(function (a, b) { return a + (b || 0); }, 0), row = mk('div', 'stk-r' + (r.total ? ' tot' : '')), nm = mk('div', 'stk-n'); if (r.club) nm.appendChild(L.dot(r.club)); nm.appendChild(document.createTextNode(r.n)); if (r.sub) nm.appendChild(mk('small', null, r.sub)); row.appendChild(nm);
      var bar = mk('div', 'stk-b'); r.vals.forEach(function (v, i) { var p = tot ? v / tot * 100 : 0; if (!p) return; var s = mk('div', 'stk-s'); s.style.width = p + '%'; s.style.background = cats[i].c; if (p >= (o.min || 6)) { s.textContent = Math.round(p) + '%'; s.style.color = cats[i].t || '#fff'; }
        var tipf = function (e) { L.showTip(e.clientX, e.clientY, F.d1(p) + '%', r.n + ' · ' + cats[i].n, o.fmt ? o.fmt(v) : ''); }; s.addEventListener('pointermove', tipf); s.addEventListener('pointerleave', L.hideTip); bar.appendChild(s); });
      row.appendChild(bar); box.appendChild(row);
    }); parent.appendChild(box); return box;
  }

  /* ---------- mapa de calor (linhas × colunas) ---------- */
  function heat(parent, rowL, colL, get, o) {
    o = o || {}; var N = colL.length, grid = mk('div', 'heat'), mn = Infinity, mx = -Infinity;
    rowL.forEach(function (r, i) { colL.forEach(function (c, j) { var v = get(i, j); if (v != null) { if (v < mn) mn = v; if (v > mx) mx = v; } }); });
    if (o.min != null) mn = o.min; if (o.max != null) mx = o.max;
    grid.style.gridTemplateColumns = (o.lw || 118) + 'px repeat(' + N + ',minmax(0,1fr))'; grid.appendChild(mk('span', 'hh'));
    colL.forEach(function (c, j) { var h = mk('span', 'hh', (j % (o.every || 5) === 0 || j === N - 1) ? String(c) : ''); grid.appendChild(h); });
    rowL.forEach(function (r, i) { var lab = mk('span', 'hl'); if (r.club) lab.appendChild(L.dot(r.club)); lab.appendChild(document.createTextNode(r.n)); grid.appendChild(lab);
      colL.forEach(function (c, j) { var v = get(i, j), cell = mk('span', 'hc' + (v == null ? ' na' : '')); if (v == null && o.mark) { var mt = o.mark(i, j); if (mt) { cell.textContent = mt; cell.title = o.markTitle || ''; } } if (v != null) { cell.style.background = L.ramp(mx > mn ? (v - mn) / (mx - mn) : .5); var tf = function (e) { L.showTip(e.clientX, e.clientY, o.fmt(v), r.n + ' · ' + (o.cl || '') + c, o.sub ? o.sub(i, j) : ''); }; cell.addEventListener('pointermove', tf); cell.addEventListener('pointerleave', L.hideTip); } grid.appendChild(cell); }); });
    parent.appendChild(grid);
    var lg = mk('div', 'maplg'); lg.appendChild(mk('span', null, o.fmt(mn))); var i0 = mk('i'); i0.style.background = 'linear-gradient(90deg,#E1F4EB,#4FC79B,#0B6B4B)'; lg.appendChild(i0); lg.appendChild(mk('span', null, o.fmt(mx))); var na = mk('span', 'na'), ni = mk('i'); na.appendChild(ni); na.appendChild(document.createTextNode(o.na || 'sem jogo em casa')); if (o.markLeg) na.appendChild(document.createTextNode(' · ' + o.markLeg)); lg.appendChild(na); parent.appendChild(lg); return grid;
  }

  /* ---------- sankey: cols = [[{id,n,c}]...], links = [{s,t,v}] ---------- */
  function sankey(host, cols, links, o) {
    o = o || {}; host.textContent = ''; var wrap = mk('div', 'sk-scroll'); host.appendChild(wrap);
    var W = Math.max(host.clientWidth, 620), LW = 96, RW = 150, nw = 12, gap = 5, NC = cols.length, val = {};
    links.forEach(function (l) { val[l.s] = (val[l.s] || 0) + l.v; val[l.t] = (val[l.t] || 0) + l.v; });
    cols.forEach(function (c, ci) { c.forEach(function (n) { n.v = ci === 0 ? (links.filter(function (l) { return l.s === n.id; }).reduce(function (a, l) { return a + l.v; }, 0)) : (links.filter(function (l) { return l.t === n.id; }).reduce(function (a, l) { return a + l.v; }, 0)); }); c.sort(function (a, b) { return b.v - a.v; }); });
    var H = o.h || Math.max(360, Math.max.apply(null, cols.map(function (c) { return c.length; })) * 17 + 40), total = cols[0].reduce(function (a, n) { return a + n.v; }, 0);
    var k = Math.min.apply(null, cols.map(function (c) { return (H - 20 - gap * (c.length - 1)) / total; })), svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, role: 'img', 'aria-label': o.aria || 'Fluxo' }, wrap), pos = {};
    cols.forEach(function (c, ci) { var used = c.reduce(function (a, n) { return a + n.v * k; }, 0) + gap * (c.length - 1), y = 10 + (H - 20 - used) / 2, x = LW + ci * (W - LW - RW - nw) / (NC - 1);
      c.forEach(function (n) { pos[n.id] = { x: x, y: y, h: Math.max(n.v * k, 1.5), n: n, so: 0, to: 0, ci: ci }; y += n.v * k + gap; }); });
    var order = {}; cols.forEach(function (c) { c.forEach(function (n, i) { order[n.id] = i; }); });
    var ls = links.slice().sort(function (a, b) { return order[a.t] - order[b.t] || order[a.s] - order[b.s]; }), lp = [];
    ls.forEach(function (l) { var s = pos[l.s], t = pos[l.t]; if (!s || !t) return; var h = l.v * k, y1 = s.y + s.so + h / 2, y2 = t.y + t.to + h / 2; s.so += h; t.to += h; lp.push([l, s, t, y1, y2, h]); });
    lp.sort(function (a, b) { return 0; });
    lp.forEach(function (q) { var l = q[0], s = q[1], t = q[2], x1 = s.x + nw, x2 = t.x, mx = (x1 + x2) / 2;
      var p = svgEl('path', { d: 'M' + x1 + ' ' + q[3] + 'C' + mx + ' ' + q[3] + ' ' + mx + ' ' + q[4] + ' ' + x2 + ' ' + q[4], fill: 'none', stroke: s.n.c || '#9AA0BC', 'stroke-width': Math.max(q[5], .8), 'stroke-opacity': .32 }, svg);
      p.addEventListener('pointermove', function (e) { p.setAttribute('stroke-opacity', .6); L.showTip(e.clientX, e.clientY, o.fmt(l.v), s.n.n + ' → ' + t.n.n); }); p.addEventListener('pointerleave', function () { p.setAttribute('stroke-opacity', .32); L.hideTip(); }); });
    Object.keys(pos).forEach(function (id) { var p = pos[id], n = p.n; svgEl('rect', { x: p.x, y: p.y, width: nw, height: p.h, fill: n.c || COL.ink, rx: 2 }, svg);
      if (p.h >= 9 || p.ci < NC - 1 && p.h >= 5) { var last = p.ci === NC - 1, first = p.ci === 0, t = svgEl('text', { x: first ? p.x - 7 : p.x + nw + 7, y: p.y + p.h / 2, 'text-anchor': first ? 'end' : 'start', 'dominant-baseline': 'central', 'font-size': 11, 'font-weight': first ? 800 : 600, fill: COL.ink, stroke: '#fff', 'stroke-width': 3, 'paint-order': 'stroke', 'pointer-events': 'none' }, svg); t.textContent = n.n; } });
    return svg;
  }

  /* ---------- faixa de público (mín–máx, caixa 25–75%, mediana) ---------- */
  function quant(a, q) { var s = a.slice().sort(function (x, y) { return x - y; }), p = (s.length - 1) * q, i = Math.floor(p), r = p - i; return s[i] + (s[i + 1] != null ? (s[i + 1] - s[i]) * r : 0); }
  function rangeRows(parent, rows, fmt) {
    var mx = Math.max.apply(null, rows.map(function (r) { return r.max; })) || 1, box = mk('div', 'rng');
    rows.forEach(function (r) { var row = mk('div', 'rng-r'), n = mk('div', 'rng-n'); if (r.club) n.appendChild(L.dot(r.club)); n.appendChild(document.createTextNode(r.n)); row.appendChild(n);
      var tr = mk('div', 'rng-t'), wk = mk('i', 'wk'), bx = mk('i', 'bx'), md = mk('i', 'md'); wk.style.left = r.min / mx * 100 + '%'; wk.style.width = (r.max - r.min) / mx * 100 + '%'; bx.style.left = r.p25 / mx * 100 + '%'; bx.style.width = Math.max((r.p75 - r.p25) / mx * 100, .6) + '%'; md.style.left = r.med / mx * 100 + '%';
      tr.appendChild(wk); tr.appendChild(bx); tr.appendChild(md); var tf = function (e) { L.showTip(e.clientX, e.clientY, fmt(r.med), r.n + ' · mediana', 'de ' + fmt(r.min) + ' a ' + fmt(r.max) + ' · ' + r.j + ' jogos'); }; tr.addEventListener('pointermove', tf); tr.addEventListener('pointerleave', L.hideTip);
      row.appendChild(tr); row.appendChild(mk('b', 'rng-v', fmt(r.med))); box.appendChild(row); }); parent.appendChild(box); return box;
  }

  /* ---------- cascata renda → despesa → lucro ---------- */
  function waterfall(parent, renda, desp) {
    var lucro = renda - desp, box = mk('div', 'wf'), steps = [['Renda', renda, 0, renda, COL.green2], ['Despesa', -desp, lucro, renda, COL.red], ['Lucro', lucro, 0, lucro, COL.blue]];
    steps.forEach(function (s) { var c = mk('div', 'wf-c'), pl = mk('div', 'wf-p'), b = mk('i'); b.style.bottom = (Math.min(s[2], s[3]) / renda * 100) + '%'; b.style.height = (Math.abs(s[3] - s[2]) / renda * 100) + '%'; b.style.background = s[4]; pl.appendChild(b); c.appendChild(pl);
      c.appendChild(mk('b', null, (s[1] < 0 ? '−' : '') + F.brlc(Math.abs(s[1])))); c.appendChild(mk('span', null, s[0])); box.appendChild(c); });
    parent.appendChild(box); return box;
  }

  /* ---------- miscelânea ---------- */
  function ptype(g) { return g.h; }
  function weekday(n) { return ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][n]; }
  function slot(g) { var h = parseInt((g.hora || '0').slice(0, 2), 10); return h < 16 ? 'Até 15h59' : h < 18 ? '16h às 17h59' : h < 20 ? '18h às 19h59' : '20h ou mais'; }
  function aggMulti(arr) { return L.agg(arr); }
  function selectOne(parent, id, opts, curv, cb, label) { var w = mk('div', 'pick'); if (label) { var lb = mk('label', null, label); lb.setAttribute('for', id); w.appendChild(lb); } var s = mk('select', 'sel'); s.id = id; opts.forEach(function (o) { var op = mk('option', null, o[1]); op.value = o[0]; s.appendChild(op); }); s.value = curv; s.addEventListener('change', function () { cb(s.value); }); w.appendChild(s); parent.appendChild(w); return s; }
  function dist(arr, bins) { var cnt = bins.map(function () { return 0; }); arr.forEach(function (v) { for (var i = 0; i < bins.length; i++) { if (v < bins[i][1] || i === bins.length - 1) { cnt[i]++; break; } } }); return cnt; }

  function rodTips(y, R) { var o = []; for (var r = 1; r <= R; r++) { var ds = L.games(y).filter(function (g) { return g.rod === r; }).map(function (g) { return g.date; }).sort(); o.push(ds.length ? (ds[0] === ds[ds.length - 1] ? dateBr(ds[0]) : dateBr(ds[0]).slice(0, 5) + ' a ' + dateBr(ds[ds.length - 1])) : ''); } return o; }
  var X = { rodTips: rodTips, svgEl: svgEl, sortBy: sortBy, scopeR: scopeR, cmpR: cmpR, prevYear: prevYear, gs: gs, pct: pct, dateBr: dateBr, app: app, info: info, sec: sec, upd: upd, chips: chips, delta: delta, cardGroups: cardGroups,
    sortTable: sortTable, clubC: clubC, progress: progress, stackH: stackH, heat: heat, sankey: sankey, quant: quant, rangeRows: rangeRows, waterfall: waterfall, weekday: weekday, slot: slot, selectOne: selectOne, dist: dist, RC: RC };
  PG.X = X;
})();
