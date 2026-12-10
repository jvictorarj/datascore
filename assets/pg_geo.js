/* Data Score — páginas Regiões e estados e Estádios. */
(function () {
  'use strict';
  var L = window.L, PG = window.PG, X = PG && PG.X, DSC = window.DSC; if (!L || !PG || !X) return;
  var F = L.F, mk = L.mk, COL = L.COL, Y = L.Y, RC = X.RC, BR = L.BR;
  function bars(host, labels, vals, o) { L.onResize(host, function () { DSC.barChart(host, labels, vals, o); }); }
  function uniq(a) { var o = {}; a.forEach(function (x) { o[x] = 1; }); return Object.keys(o); }
  function mode(a) { var c = {}, b = null, n = 0; a.forEach(function (x) { c[x] = (c[x] || 0) + 1; if (c[x] > n) { n = c[x]; b = x; } }); return b == null ? null : +b; }
  function yl(y) { return y === 'all' ? 'todas as temporadas (' + L.avail.join(' e ') + ')' : y; }
  var MET = { pub: ['Público total', function (q) { return q.pub; }, F.compact], pm: ['Público médio por jogo', function (q) { return q.pm; }, F.int], oc: ['Ocupação média', function (q) { return q.oc; }, F.pct], renda: ['Renda total', function (q) { return q.renda; }, F.brlc], tk: ['Ticket médio', function (q) { return q.tk; }, F.brl], j: ['Jogos', function (q) { return q.j; }, F.int] };

  /* mapa de regiões: cada UF pintada com o valor da sua região */
  function regMap(host, vals, fmt, label) {
    host.textContent = ''; var vs = Object.keys(vals).map(function (r) { return vals[r]; }), mn = Math.min.apply(null, vs), mx = Math.max.apply(null, vs);
    var svg = X.svgEl('svg', { viewBox: BR.vb, class: 'brmap', role: 'img', 'aria-label': label }, host), groups = {};
    L.REGS.forEach(function (r) { groups[r] = X.svgEl('g', { 'data-r': r, tabindex: vals[r] != null ? 0 : -1 }, svg); });
    Object.keys(BR.loc).forEach(function (u) { var r = L.REG[u], g = groups[r]; if (!g) return; var hv = vals[r] != null, t = hv && mx > mn ? (vals[r] - mn) / (mx - mn) : hv ? 1 : 0, fill = hv ? L.ramp(t) : '#EEF0F5'; X.svgEl('path', { d: BR.loc[u].d, fill: fill, stroke: fill, 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, g); });
    L.REGS.forEach(function (r) {
      var g = groups[r], hv = vals[r] != null, bb = g.getBBox(), t = hv && mx > mn ? (vals[r] - mn) / (mx - mn) : 0, ink = t > .55 ? '#fff' : COL.ink;
      var a = X.svgEl('text', { x: bb.x + bb.width / 2, y: bb.y + bb.height / 2 - 8, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': 15, 'font-weight': 800, fill: ink, 'pointer-events': 'none' }, svg); a.textContent = r;
      var b = X.svgEl('text', { x: bb.x + bb.width / 2, y: bb.y + bb.height / 2 + 10, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': 13, 'font-weight': 600, fill: ink, 'pointer-events': 'none' }, svg); b.textContent = hv ? fmt(vals[r]) : 'sem jogos';
      if (hv) { var tf = function (e) { var q = g.getBoundingClientRect(), f = e.type !== 'focus'; L.showTip(f ? e.clientX : q.left + q.width / 2, f ? e.clientY : q.top + q.height / 2, fmt(vals[r]), r); }; g.addEventListener('pointermove', tf); g.addEventListener('focus', tf); g.addEventListener('pointerleave', L.hideTip); g.addEventListener('blur', L.hideTip); g.style.cursor = 'pointer'; }
    });
    return svg;
  }

  /* ===================== REGIÕES E ESTADOS ===================== */
  PG.P.est = function () {
    var y = L.year(), a = X.app(), all = X.gs(y); X.upd(y);
    if (!all.length) { a.appendChild(mk('div', 'empty2', 'Esta temporada ainda não tem dados na base.')); return; }
    var byR = L.groupBy(all, function (g) { return L.REG[g.uf]; }), byU = L.groupBy(all, function (g) { return g.uf; });
    var R = L.REGS.filter(function (r) { return byR[r]; }).map(function (r) { var q = L.agg(byR[r]); q.r = r; q.u = uniq(byR[r].map(function (g) { return g.uf; })).length; q.cl = uniq(byR[r].map(function (g) { return g.h; })).length; q.es = uniq(byR[r].map(function (g) { return g.e; })).length; return q; });
    var U = Object.keys(byU).map(function (u) { var q = L.agg(byU[u]); q.u = u; q.cl = uniq(byU[u].map(function (g) { return g.h; })).length; q.es = uniq(byU[u].map(function (g) { return g.e; })).length; return q; });
    var few = R.filter(function (q) { return q.j < 10; }).map(function (q) { return q.r; });

    /* 1. mapas */
    var s1 = X.sec(a, 'Onde o público e a renda se concentram?', 'Mapa das regiões (esquerda) e dos estados (direita), pelo indicador escolhido. Regiões ou estados com poucos jogos têm médias pouco confiáveis. Cinza = nenhum jogo no recorte. Renda em valores da época, sem correção pela inflação.');
    var mk0 = mk('div', 'maphost'), cur = 'pub';
    X.selectOne(s1, 'geo-met', Object.keys(MET).map(function (k) { return [k, MET[k][0]]; }), cur, function (v) { cur = v; draw(); }, 'Indicador');
    var grid = mk('div', 'mapgrid'), h1 = mk('div', 'bx2'), h2 = mk('div', 'bx2'); h1.appendChild(mk('h3', null, 'Regiões')); h2.appendChild(mk('h3', null, 'Estados')); var p1 = mk('div'), p2 = mk('div'); h1.appendChild(p1); h2.appendChild(p2); grid.appendChild(h1); grid.appendChild(h2); s1.appendChild(grid);
    if (few.length) X.chips(s1, ['Poucos jogos: ' + few.join(', ') + ' (menos de 10)']);
    function draw() {
      var M = MET[cur], rv = {}, uv = {}; R.forEach(function (q) { rv[q.r] = M[1](q); }); U.forEach(function (q) { uv[q.u] = M[1](q); });
      regMap(p1, rv, M[2], M[0] + ' por região'); L.brMap(p2, uv, M[2], { label: M[0] + ' por estado', sub: function (u) { var q = U.filter(function (x) { return x.u === u; })[0]; return q ? q.j + ' jogos' : ''; } });
    }
    draw();

    /* 2. peso das regiões */
    var s2 = X.sec(a, 'Quanto cada região pesa no campeonato?', 'Participação de cada região em jogos, público e renda. Uma região pode ter muitos jogos e pouca renda, ou o contrário.', true);
    var cats = R.map(function (q) { return { n: q.r, c: RC[q.r], t: q.r === 'Nordeste' ? COL.ink : '#fff' }; });
    X.stackH(s2, [{ n: 'Jogos', vals: R.map(function (q) { return q.j; }) }, { n: 'Público', vals: R.map(function (q) { return q.pub; }) }, { n: 'Renda', vals: R.map(function (q) { return q.renda; }) }], cats, { min: 5 });
    var top3 = U.slice().sort(function (p, q) { return q.renda - p.renda; }).slice(0, 3), tr = all.reduce(function (s, g) { return s + g.renda; }, 0);
    X.chips(s2, ['Os 3 estados com mais renda (' + top3.map(function (q) { return q.u; }).join(', ') + ') concentram ' + F.pct(top3.reduce(function (s, q) { return s + q.renda; }, 0) / tr * 100) + ' da renda']);

    /* 3. sankey */
    var s3 = X.sec(a, 'De onde vem o público e a renda, da região ao estádio?', 'Cada faixa é o público (ou a renda) dos jogos em casa, da região ao estado e ao estádio. A espessura é proporcional ao valor.');
    var skm = 'renda', skh = mk('div');
    X.selectOne(s3, 'sk-met', [['renda', 'Renda'], ['pub', 'Público']], skm, function (v) { skm = v; sk(); }, 'Fluxo de'); s3.appendChild(skh);
    function sk() {
      var val = function (g) { return skm === 'renda' ? g.renda : g.pub; }, cr = [], cu = [], ce = [], links = {}, nodes = {};
      all.forEach(function (g) { var r = L.REG[g.uf], c = RC[r]; nodes['R:' + r] = { id: 'R:' + r, n: r, c: c }; nodes['U:' + g.uf] = { id: 'U:' + g.uf, n: L.UFN[g.uf] || g.uf, c: c }; nodes['E:' + g.e] = { id: 'E:' + g.e, n: g.e, c: c };
        [['R:' + r, 'U:' + g.uf], ['U:' + g.uf, 'E:' + g.e]].forEach(function (p) { var k = p.join('>'); links[k] = links[k] || { s: p[0], t: p[1], v: 0 }; links[k].v += val(g); }); });
      Object.keys(nodes).forEach(function (k) { (k[0] === 'R' ? cr : k[0] === 'U' ? cu : ce).push(nodes[k]); });
      X.sankey(skh, [cr, cu, ce], Object.keys(links).map(function (k) { return links[k]; }), { fmt: skm === 'renda' ? F.brlc : F.compact, aria: 'Fluxo de ' + skm });
    }
    L.onResize(skh, sk);

    /* 4. tabelas */
    var s4 = X.sec(a, 'Como as regiões e os estados se comparam?', 'Clique no título de uma coluna para ordenar. * = menos de 5 jogos: médias pouco confiáveis. Despesa e lucro só onde divulgados.', true);
    function lucroOf(q, key, set) { var s = set.filter(function (g) { return g.desp; }); return s.length ? L.agg(s).lucro : null; }
    function cols(first, key) {
      return [{ h: first, n: false, v: function (r) { return key === 'r' ? r.r : (L.UFN[r.u] || r.u); }, f: function (r) { var nm = key === 'r' ? r.r : (L.UFN[r.u] || r.u) + ' (' + r.u + ')'; return nm + (r.j < 5 ? ' *' : ''); }, w: '190px' },
        { h: 'Jogos', n: 1, v: function (r) { return r.j; } }, { h: 'Clubes', n: 1, v: function (r) { return r.cl; } }, { h: 'Estádios', n: 1, v: function (r) { return r.es; } },
        { h: 'Público total', n: 1, v: function (r) { return r.pub; }, f: function (r) { return F.int(r.pub); } }, { h: 'Público médio', n: 1, v: function (r) { return r.pm; }, f: function (r) { return F.int(r.pm); } },
        { h: 'Ocupação', n: 1, v: function (r) { return r.oc; }, f: function (r) { return F.pct(r.oc); } }, { h: 'Renda total', n: 1, v: function (r) { return r.renda; }, f: function (r) { return F.brlc(r.renda); } },
        { h: 'Ticket médio', n: 1, v: function (r) { return r.tk; }, f: function (r) { return F.brl(r.tk); } },
        { h: 'Lucro', n: 1, v: function (r) { return r.lu; }, f: function (r) { return r.lu == null ? '—' : F.brlc(r.lu); } }];
    }
    R.forEach(function (q) { q.lu = lucroOf(q, 'r', byR[q.r]); }); U.forEach(function (q) { q.lu = lucroOf(q, 'u', byU[q.u]); });
    var tg = mk('div', 'full'); tg.appendChild(X.sortTable(cols('Região', 'r'), R, { sort: 4, dir: -1 })); s4.appendChild(tg);
    var tu = mk('div', 'full'); tu.appendChild(X.sortTable(cols('Estado', 'u'), U, { sort: 4, dir: -1 })); s4.appendChild(tu);

    /* 5. ocupação x ticket */
    var s5 = X.sec(a, 'Onde se lota e onde se paga mais caro?', 'Cada bolha é um estado: à direita, estádios mais cheios; acima, ingresso mais caro. O tamanho da bolha é o público total.');
    var sph = mk('div', 'plot'); s5.appendChild(sph);
    var mxp = Math.max.apply(null, U.map(function (q) { return q.pub; }));
    L.onResize(sph, function () { L.scatter(sph, U.map(function (q) { return { x: q.oc, y: q.tk, k: q.u, label: (L.UFN[q.u] || q.u) + ' (' + q.u + ')', tip: F.pct(q.oc) + ' de ocupação · ticket ' + F.brl(q.tk), sub: q.j + ' jogos · ' + F.compact(q.pub) + ' de público', color: RC[L.REG[q.u]], r: 6 + 16 * Math.sqrt(q.pub / mxp) }; }), { xl: 'Ocupação média (%)', yl: 'Ticket médio (R$)', fx: function (v) { return Math.round(v) + '%'; }, fy: function (v) { return 'R$ ' + Math.round(v); }, alpha: .75 }); });
    var lg = []; L.REGS.forEach(function (r) { if (byR[r]) lg.push([r, RC[r]]); }); L.legend(s5, lg);

    /* 6. local x interestadual */
    var s6 = X.sec(a, 'O jogo contra um rival da mesma região lota mais?', 'Compara os jogos conforme a origem do visitante: do mesmo estado do mandante, de outro estado da mesma região, ou de outra região. Grupos com poucos jogos são sinalizados.', true);
    var rel = L.groupBy(all, function (g) { var vu = L.cuf(g.a); return vu === g.uf ? 'Mesmo estado' : L.REG[vu] === L.REG[g.uf] ? 'Mesma região' : 'Outra região'; }), ks = ['Mesmo estado', 'Mesma região', 'Outra região'].filter(function (k) { return rel[k]; }), ag = ks.map(function (k) { return L.agg(rel[k]); }), g2 = mk('div', 'g2'); s6.appendChild(g2);
    [['Público médio por jogo', function (q) { return q.pm; }, F.compact], ['Ocupação média', function (q) { return q.oc; }, F.pct]].forEach(function (m) { var b = mk('div', 'bx2'); b.appendChild(mk('h3', null, m[0])); var ph = mk('div', 'plot'); b.appendChild(ph); g2.appendChild(b); bars(ph, ks.map(function (k, i) { return k + ' (' + ag[i].j + ')'; }), ag.map(m[1]), { fmt: m[2], h: 220, color: COL.blue, aria: m[0] }); });
    var sm = ks.filter(function (k, i) { return ag[i].j < 10; }); if (sm.length) X.chips(s6, ['Poucos jogos: ' + sm.join(', ')]);

    /* 7. perfil da região ou do estado, com a posição em cada indicador */
    var s7 = X.sec(a, 'Como é o perfil de cada região e estado?', 'Escolha uma região ou um estado para ver clubes, estádios e como o público e a ocupação evoluíram nas temporadas, sempre até a mesma rodada. Abaixo de cada número, a posição entre as regiões (ou entre os estados).');
    var ufs = U.slice().sort(function (p, q) { return q.pub - p.pub; }).map(function (q) { return q.u; }), selU = 'U:' + ufs[0], ph7 = mk('div'), opts7 = R.slice().sort(function (p, q) { return q.pub - p.pub; }).map(function (q) { return ['R:' + q.r, 'Região ' + q.r]; }).concat(ufs.map(function (u) { return ['U:' + u, (L.UFN[u] || u) + ' (' + u + ')']; }));
    X.selectOne(s7, 'uf-sel', opts7, selU, function (v) { selU = v; prof(); }, 'Recorte'); s7.appendChild(ph7);
    function rkOf(arr, key, val, keyf) { var n = 0; arr.forEach(function (z) { var v = keyf(z); if (v > val) n++; }); return n + 1; }
    function inUF(g) { return selU[0] === 'U' ? g.uf === selU.slice(2) : L.REG[g.uf] === selU.slice(2); }
    function prof() {
      ph7.textContent = ''; var isU = selU[0] === 'U', code = selU.slice(2), gu = isU ? byU[code] : byR[code], q = L.agg(gu), peers = isU ? U : R, pn = isU ? 'estados' : 'regiões';
      function rk(key, f) { var v = f(q); return rkOf(peers, key, v, f) + 'º de ' + peers.length + ' ' + pn; }
      var title = (isU ? (L.UFN[code] || code) : 'Região ' + code) + ' · ' + yl(y);
      X.cardGroups(ph7, [{ t: title, c: [['Jogos', F.int(q.j), null, rk('j', function (z) { return z.j; })], ['Público total', F.compact(q.pub), null, rk('pub', function (z) { return z.pub; })], ['Ocupação média', F.pct(q.oc), null, rk('oc', function (z) { return z.oc; })], ['Renda total', F.brlc(q.renda), null, rk('renda', function (z) { return z.renda; })]] }, { t: 'Médias', c: [['Público médio', F.int(q.pm), null, rk('pm', function (z) { return z.pm; })], ['Renda média', F.brlc(q.rm), null, rk('rm', function (z) { return z.rm; })], ['Ticket médio', F.brl(q.tk), null, rk('tk', function (z) { return z.tk; })]] }]);
      var g2b = mk('div', 'g2'); g2b.style.marginTop = '18px'; ph7.appendChild(g2b);
      var bE = L.groupBy(gu, function (g) { return g.e; }), E = Object.keys(bE).map(function (n) { var z = L.agg(bE[n]); z.n = n; z.cap = mode(bE[n].map(function (g) { return g.cap; })); z.cl = uniq(bE[n].map(function (g) { return g.h; })).join(', '); return z; });
      var b1 = mk('div', 'bx2'); b1.appendChild(mk('h3', null, 'Estádios')); b1.appendChild(X.sortTable([{ h: 'Estádio', n: false, v: function (r) { return r.n; }, w: '160px' }, { h: 'Jogos', n: 1, v: function (r) { return r.j; } }, { h: 'Público médio', n: 1, v: function (r) { return r.pm; }, f: function (r) { return F.int(r.pm); } }, { h: 'Ocupação', n: 1, v: function (r) { return r.oc; }, f: function (r) { return F.pct(r.oc); } }], E, { sort: 1, dir: -1, compact: true })); g2b.appendChild(b1);
      var bC = L.groupBy(gu, function (g) { return g.h; }), C = Object.keys(bC).map(function (s) { var z = L.agg(bC[s]); z.s = s; return z; });
      var b2 = mk('div', 'bx2'); b2.appendChild(mk('h3', null, 'Clubes mandantes')); b2.appendChild(X.sortTable([{ h: 'Clube', n: false, v: function (r) { return L.nm(r.s); }, f: function (r) { return X.clubC(r.s, true); }, w: '160px' }, { h: 'Jogos', n: 1, v: function (r) { return r.j; } }, { h: 'Público médio', n: 1, v: function (r) { return r.pm; }, f: function (r) { return F.int(r.pm); } }, { h: 'Ocupação', n: 1, v: function (r) { return r.oc; }, f: function (r) { return F.pct(r.oc); } }], C, { sort: 2, dir: -1, compact: true })); g2b.appendChild(b2);
      var rc = X.cmpR(), labs = Y.anos.map(String), data = Y.anos.map(function (b) { return L.has(b) ? L.agg(L.pubGames(b, rc).filter(function (g) { return inUF(g); })) : null; });
      if (L.avail.length > 1) { var g3 = mk('div', 'g2'); g3.style.marginTop = '20px'; ph7.appendChild(g3); [['Público médio por jogo', 'pm', F.compact], ['Ocupação média', 'oc', F.pct]].forEach(function (m) { var b = mk('div', 'bx2'); b.appendChild(mk('h3', null, m[0] + ' · até a R' + rc)); var ph = mk('div', 'plot'); b.appendChild(ph); g3.appendChild(b); bars(ph, labs, data.map(function (z) { return z && z.j ? z[m[1]] : null; }), { fmt: m[2], h: 200, color: COL.blue, hi: labs.indexOf(String(y)), aria: m[0] }); }); }
    }
    prof();

    /* 8. comparação entre temporadas */
    if (L.avail.length > 1) {
      var rc = X.cmpR(), s8 = X.sec(a, 'E a participação de cada região, temporada a temporada?', 'Todas as temporadas cortadas na mesma rodada (R' + rc + '). Um ano com um clube de uma região a mais (ou a menos) muda bastante essa conta.', true), rowsP = [], rowsR = [];
      Y.anos.forEach(function (b) { if (!L.has(b)) return; var gb = L.pubGames(b, rc), br = L.groupBy(gb, function (g) { return L.REG[g.uf]; }); rowsP.push({ n: String(b), vals: L.REGS.map(function (r) { return br[r] ? L.agg(br[r]).pub : 0; }) }); rowsR.push({ n: String(b), vals: L.REGS.map(function (r) { return br[r] ? L.agg(br[r]).renda : 0; }) }); });
      var cats8 = L.REGS.map(function (r) { return { n: r, c: RC[r], t: r === 'Nordeste' ? COL.ink : '#fff' }; });
      var b1 = mk('div', 'bx2 full'); b1.appendChild(mk('h3', null, 'Participação no público')); X.stackH(b1, rowsP, cats8, { min: 5 }); s8.appendChild(b1);
      var b2 = mk('div', 'bx2 full'); b2.appendChild(mk('h3', null, 'Participação na renda')); X.stackH(b2, rowsR, cats8, { min: 5 }); s8.appendChild(b2);
      var yrs = Y.anos.filter(function (b) { return L.has(b); }), perU = {}; yrs.forEach(function (b) { var bu = L.groupBy(L.pubGames(b, rc), function (g) { return g.uf; }); Object.keys(bu).forEach(function (u) { (perU[u] = perU[u] || {})[b] = L.agg(bu[u]); }); });
      var cols8 = [{ h: 'Estado', n: false, v: function (r) { return r.u; }, f: function (r) { return (L.UFN[r.u] || r.u) + ' (' + r.u + ')'; }, w: '190px' }];
      yrs.forEach(function (b) { cols8.push({ h: 'Público médio ' + b, n: 1, v: function (r) { return r.d[b] ? r.d[b].pm : null; }, f: function (r) { return r.d[b] ? F.int(r.d[b].pm) : '—'; } }); });
      if (yrs.length > 1) { var l = yrs[yrs.length - 1], p = yrs[yrs.length - 2]; cols8.push({ h: 'Var. ' + l + ' x ' + p, n: 1, v: function (r) { return r.d[l] && r.d[p] ? X.pct(r.d[l].pm, r.d[p].pm) : null; }, f: function (r) { var v = r.d[l] && r.d[p] ? X.pct(r.d[l].pm, r.d[p].pm) : null; return v == null ? '—' : { t: F.spct(v), c: v >= 0 ? '#15805a' : '#D2484F' }; } }); }
      s8.appendChild(X.sortTable(cols8, Object.keys(perU).map(function (u) { return { u: u, d: perU[u] }; }), { sort: 1, dir: -1 }));
    }
  };

  /* ===================== ESTÁDIOS ===================== */
  PG.P.stad = function () {
    var y = L.year(), a = X.app(), all = X.gs(y); X.upd(y);
    if (!all.length) { a.appendChild(mk('div', 'empty2', 'Esta temporada ainda não tem dados na base.')); return; }
    var byE = L.groupBy(all, function (g) { return g.e; });
    var E = Object.keys(byE).map(function (n) { var gs = byE[n], q = L.agg(gs); q.n = n; q.uf = gs[0].uf; q.cap = mode(gs.map(function (g) { return g.cap; })); q.cl = uniq(gs.map(function (g) { return g.h; })); q.rps = q.renda / (q.cap * q.j); q.lot = gs.filter(function (g) { return g.pub / g.cap >= .9; }).length / q.j * 100; q.max = Math.max.apply(null, gs.map(function (g) { return g.pub; })); q.pubs = gs.map(function (g) { return g.pub; }); return q; });
    var MIN = y === 'all' ? 5 : 3;

    /* 1. tabela */
    var s1 = X.sec(a, 'Quais estádios mais enchem, cobram e arrecadam?', 'Capacidade fixa por estádio, da Wikipédia. Receita por assento = renda ÷ (capacidade × jogos). Lotação = % dos jogos com 90% ou mais de ocupação. * = menos de ' + MIN + ' jogos.');
    s1.appendChild(X.sortTable([
      { h: 'Estádio', n: false, v: function (r) { return r.n; }, f: function (r) { return r.n + (r.j < MIN ? ' *' : ''); }, w: '170px' }, { h: 'UF', a: 'c', v: function (r) { return r.uf; }, w: '50px' },
      { h: 'Capacidade', n: 1, v: function (r) { return r.cap; }, f: function (r) { return F.int(r.cap); } }, { h: 'Jogos', n: 1, v: function (r) { return r.j; } },
      { h: 'Público médio', n: 1, v: function (r) { return r.pm; }, f: function (r) { return F.int(r.pm); } }, { h: 'Ocupação', n: 1, v: function (r) { return r.oc; }, f: function (r) { return F.pct(r.oc); } },
      { h: 'Lotação', n: 1, v: function (r) { return r.lot; }, f: function (r) { return F.pct(r.lot); }, title: '% de jogos com 90% ou mais de ocupação' },
      { h: 'Renda média', n: 1, v: function (r) { return r.rm; }, f: function (r) { return F.brlc(r.rm); } }, { h: 'Ticket médio', n: 1, v: function (r) { return r.tk; }, f: function (r) { return F.brl(r.tk); } },
      { h: 'Receita por assento', n: 1, v: function (r) { return r.rps; }, f: function (r) { return F.brl(r.rps); } }, { h: 'Maior público', n: 1, v: function (r) { return r.max; }, f: function (r) { return F.int(r.max); } }
    ], E, { sort: 4, dir: -1, limit: 12 }));

    /* 2. capacidade x público */
    var s2 = X.sec(a, 'Quem lota e quem sobra espaço?', 'Cada bolha é um estádio. Quanto mais perto da linha tracejada (100% de ocupação), mais cheio costuma estar. O tamanho da bolha é o número de jogos.', true);
    var ph2 = mk('div', 'plot'); s2.appendChild(ph2); var mxc = Math.max.apply(null, E.map(function (q) { return q.cap; })), mxj = Math.max.apply(null, E.map(function (q) { return q.j; }));
    L.onResize(ph2, function () { L.scatter(ph2, E.filter(function (q) { return q.j >= MIN; }).map(function (q) { return { x: q.cap, y: q.pm, k: q.n.length > 14 ? q.n.slice(0, 13) + '…' : q.n, label: q.n, tip: F.pct(q.oc) + ' de ocupação', sub: F.int(q.pm) + ' de público médio · capacidade ' + F.int(q.cap), color: RC[L.REG[q.uf]], r: 5 + 8 * Math.sqrt(q.j / mxj) }; }), { xl: 'Capacidade', yl: 'Público médio', fx: function (v) { return F.compact(v); }, fy: function (v) { return F.compact(v); }, ex: [0, mxc * 1.05], ey: [0, mxc * 1.05], diag: true, alpha: .8, h: 460 }); });
    var lg2 = []; L.REGS.forEach(function (r) { if (E.some(function (q) { return L.REG[q.uf] === r; })) lg2.push([r, RC[r]]); }); L.legend(s2, lg2);

    /* 3. distribuição da ocupação */
    var s3 = X.sec(a, 'Com que frequência o estádio está cheio?', 'Distribuição de todos os jogos pela ocupação do estádio, sem separar clubes.');
    var bins = [['Até 30%', 30], ['30–50%', 50], ['50–70%', 70], ['70–90%', 90], ['90% ou mais', 1e9]], cnt = X.dist(all.map(function (g) { return g.pub / g.cap * 100; }), bins), g3 = mk('div', 'bx2'), ph3 = mk('div', 'plot'); g3.appendChild(ph3); s3.appendChild(g3);
    bars(ph3, bins.map(function (b) { return b[0]; }), cnt.map(function (c) { return c / all.length * 100; }), { fmt: function (v) { return F.pct(v); }, h: 230, color: COL.green2, aria: 'Distribuição da ocupação' });

    /* 4. faixa de público */
    var s4 = X.sec(a, 'O público do estádio é regular ou varia muito?', 'Barra: menor a maior público do estádio. Caixa: metade central dos jogos (de 25% a 75%). Traço escuro: mediana. Só estádios com ' + MIN + ' ou mais jogos.', true);
    var RR = E.filter(function (q) { return q.j >= MIN; }).sort(function (p, q) { return X.quant(q.pubs, .5) - X.quant(p.pubs, .5); }).slice(0, 20).map(function (q) { return { n: q.n, min: Math.min.apply(null, q.pubs), max: q.max, p25: X.quant(q.pubs, .25), p75: X.quant(q.pubs, .75), med: X.quant(q.pubs, .5), j: q.j }; });
    X.rangeRows(s4, RR, F.int);

    /* 5. mandantes e sedes alternativas */
    var s5 = X.sec(a, 'Quem joga onde? Estádio habitual e sedes alternativas', 'Para cada clube, o estádio onde mais jogou em casa e os demais. Só clubes que usaram mais de um estádio no período.');
    var byC = L.groupBy(all, function (g) { return g.h; }), CR = [];
    Object.keys(byC).forEach(function (s) { var bE2 = L.groupBy(byC[s], function (g) { return g.e; }), es = Object.keys(bE2).sort(function (p, q) { return bE2[q].length - bE2[p].length; }); if (es.length > 1) CR.push({ s: s, h: es[0], hn: bE2[es[0]].length, o: es.slice(1).map(function (e) { return e + ' (' + bE2[e].length + ')'; }).join(', '), tot: byC[s].length }); });
    if (CR.length) s5.appendChild(X.sortTable([{ h: 'Clube', n: false, v: function (r) { return L.nm(r.s); }, f: function (r) { return X.clubC(r.s, true); }, w: '170px' }, { h: 'Estádio habitual', n: false, v: function (r) { return r.h; }, f: function (r) { return r.h + ' (' + r.hn + ' de ' + r.tot + ')'; } }, { h: 'Outros estádios', n: false, v: function (r) { return r.o; } }], CR, { sort: 0, dir: 1 })); else s5.appendChild(mk('div', 'empty2', 'Nenhum clube mudou de estádio neste recorte.'));

    /* 6. perfil do estádio */
    var s6 = X.sec(a, 'Como é o perfil de cada estádio?', 'Escolha um estádio para ver os maiores públicos e como a ocupação evoluiu nas temporadas, sempre até a mesma rodada.', true);
    var names = E.slice().sort(function (p, q) { return q.pub - p.pub; }).map(function (q) { return q.n; }), selE = names[0], ph6 = mk('div');
    X.selectOne(s6, 'est-sel', names.map(function (n) { return [n, n]; }), selE, function (v) { selE = v; prof(); }, 'Estádio'); s6.appendChild(ph6);
    function prof() {
      ph6.textContent = ''; var q = E.filter(function (z) { return z.n === selE; })[0], gs = byE[selE];
      X.cardGroups(ph6, [{ t: selE + ' · ' + q.uf + ' · capacidade ' + F.int(q.cap), c: [['Jogos', F.int(q.j)], ['Público médio', F.int(q.pm)], ['Ocupação média', F.pct(q.oc)], ['Ticket médio', F.brl(q.tk)]] }]);
      var g2b = mk('div', 'g2'); g2b.style.marginTop = '18px'; ph6.appendChild(g2b);
      var b1 = mk('div', 'bx2'); b1.appendChild(mk('h3', null, 'Maiores públicos')); b1.appendChild(X.sortTable([{ h: 'Jogo', n: false, v: function (g) { return g.h; }, f: function (g) { var sp = mk('span', 'cn'); sp.appendChild(L.dot(g.h)); sp.appendChild(document.createTextNode(g.h + ' × ' + g.a)); return sp; } }, { h: 'Rod.', a: 'c', v: function (g) { return g.rod; } }, { h: 'Público', n: 1, v: function (g) { return g.pub; }, f: function (g) { return F.int(g.pub); } }, { h: 'Ocupação', n: 1, v: function (g) { return g.pub / g.cap; }, f: function (g) { return F.pct(g.pub / g.cap * 100); } }], gs, { sort: 2, dir: -1, limit: 5, compact: true })); g2b.appendChild(b1);
      var rc = X.cmpR(), labs = Y.anos.map(String), data = Y.anos.map(function (b) { return L.has(b) ? L.agg(L.pubGames(b, rc).filter(function (g) { return g.e === selE; })) : null; });
      var b2 = mk('div', 'bx2'); b2.appendChild(mk('h3', null, 'Ocupação média · até a R' + rc)); var ph = mk('div', 'plot'); b2.appendChild(ph); g2b.appendChild(b2); bars(ph, labs, data.map(function (z) { return z && z.j ? z.oc : null; }), { fmt: F.pct, h: 210, color: COL.blue, hi: labs.indexOf(String(y)), aria: 'Ocupação do estádio' });
    }
    prof();

    /* 7. comparação */
    if (L.avail.length > 1) {
      var rc = X.cmpR(), s7 = X.sec(a, 'E em comparação com as outras temporadas?', 'Mesma rodada em todas as temporadas (R' + rc + '). Só estádios com jogos nos dois últimos anos comparados.');
      var yrs = Y.anos.filter(function (b) { return L.has(b); }), l = yrs[yrs.length - 1], p = yrs[yrs.length - 2], per = {};
      yrs.forEach(function (b) { var be = L.groupBy(L.pubGames(b, rc), function (g) { return g.e; }); Object.keys(be).forEach(function (n) { (per[n] = per[n] || {})[b] = L.agg(be[n]); }); });
      var rows = Object.keys(per).map(function (n) { return { n: n, d: per[n] }; }).filter(function (r) { return r.d[l] && r.d[p]; });
      var cols = [{ h: 'Estádio', n: false, v: function (r) { return r.n; }, w: '170px' }];
      yrs.forEach(function (b) { cols.push({ h: 'Ocupação ' + b, n: 1, v: function (r) { return r.d[b] ? r.d[b].oc : null; }, f: function (r) { return r.d[b] ? F.pct(r.d[b].oc) : '—'; } }); });
      cols.push({ h: 'Var. ocup. (p.p.)', n: 1, v: function (r) { return r.d[l].oc - r.d[p].oc; }, f: function (r) { var v = r.d[l].oc - r.d[p].oc; return { t: (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1).replace('.', ','), c: v >= 0 ? '#15805a' : '#D2484F' }; } });
      cols.push({ h: 'Var. público médio', n: 1, v: function (r) { return X.pct(r.d[l].pm, r.d[p].pm); }, f: function (r) { var v = X.pct(r.d[l].pm, r.d[p].pm); return { t: F.spct(v), c: v >= 0 ? '#15805a' : '#D2484F' }; } });
      cols.push({ h: 'Var. ticket', n: 1, v: function (r) { return X.pct(r.d[l].tk, r.d[p].tk); }, f: function (r) { var v = X.pct(r.d[l].tk, r.d[p].tk); return { t: F.spct(v), c: v >= 0 ? '#15805a' : '#D2484F' }; } });
      s7.appendChild(rows.length ? X.sortTable(cols, rows, { sort: cols.length - 2, dir: -1 }) : mk('div', 'empty2', 'Ainda não há estádios com jogos nas duas temporadas.'));
    }
  };
})();
