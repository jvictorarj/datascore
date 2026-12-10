/* Data Score — páginas Clubes, Índice GATE e Dinheiro. */
(function () {
  'use strict';
  var L = window.L, PG = window.PG, X = PG && PG.X, DSC = window.DSC; if (!L || !PG || !X) return;
  var F = L.F, mk = L.mk, COL = L.COL, Y = L.Y;
  function bars(host, labels, vals, o) { L.onResize(host, function () { DSC.barChart(host, labels, vals, o); }); }
  function lines(host, labels, vals, o) { L.onResize(host, function () { DSC.lineChart(host, labels, vals, o); }); }
  function sd(a) { if (a.length < 2) return 0; var m = L.mean(a); return Math.sqrt(a.reduce(function (s, v) { return s + (v - m) * (v - m); }, 0) / (a.length - 1)); }
  function gv(v, f) { return v == null ? '—' : f(v); }
  function empty(a) { a.appendChild(mk('div', 'empty2', 'Esta temporada ainda não tem dados na base.')); }
  var SELO = { acima: ['Efeito confirmado · acima', '#15805a'], abaixo: ['Efeito confirmado · abaixo', '#D2484F'], indef: ['Efeito indefinido', '#6B7088'] };
  var FAIXA = { Elite: '#0B6B4B', Alto: '#15AD76', 'Médio': '#8A8FA8', Baixo: '#D2484F' };
  var state = { A: null, B: '' };

  /* ===================== CLUBES ===================== */
  PG.P.clubs = function () {
    var y = L.year(), a = X.app(), all = L.pubGames(y); X.upd(y); if (!all.length) return empty(a);
    var R = X.scopeR(y), p = X.prevYear(y), Rp = p ? Math.min(R, X.scopeR(p)) : null, by = L.groupBy(all, function (g) { return g.h; });
    var list = Object.keys(by).map(function (s) { var q = L.agg(by[s]); q.s = s; return q; }).sort(function (u, v) { return v.pm - u.pm; });
    var names = list.map(function (q) { return q.s; });
    if (!state.A || names.indexOf(state.A) < 0) state.A = names[0]; if (state.B && (names.indexOf(state.B) < 0 || state.B === state.A)) state.B = '';
    var top = mk('section', 'sec2'), w = mk('div', 'wrap'), bar = mk('div', 'sel-inline'); w.appendChild(bar); top.appendChild(w); a.appendChild(top);
    var body = mk('div', 'cbody'); a.appendChild(body);
    X.selectOne(bar, 'cl-a', list.map(function (q) { return [q.s, L.nm(q.s)]; }), state.A, function (v) { state.A = v; if (state.B === v) state.B = ''; PG.P.clubs(); }, 'Clube');
    X.selectOne(bar, 'cl-b', [['', 'Nenhum']].concat(list.filter(function (q) { return q.s !== state.A; }).map(function (q) { return [q.s, L.nm(q.s)]; })), state.B, function (v) { state.B = v; PG.P.clubs(); }, 'Comparar com');
    var sel = [state.A].concat(state.B ? [state.B] : []), two = sel.length > 1;

    /* 1. números */
    var s1 = X.sec(body, two ? L.nm(sel[0]) + ' × ' + L.nm(sel[1]) + ' em casa em ' + y : 'Como é o ' + L.nm(sel[0]) + ' em casa em ' + y + '?', 'Só jogos em que o clube foi mandante, com público e renda divulgados. A variação compara com ' + (p || 'o ano anterior') + ' até a mesma rodada' + (Rp ? ' (R' + Rp + ')' : '') + '. Resultado = renda − despesa, como no borderô; não é o lucro do clube.');
    var AG = sel.map(function (s) { return L.agg(by[s]); });
    if (!two) {
      var A0 = AG[0], Pp = p ? L.agg(L.pubGames(p, Rp).filter(function (g) { return g.h === sel[0]; })) : null, Cc = p ? L.agg(L.pubGames(y, Rp).filter(function (g) { return g.h === sel[0]; })) : null, dl = function (k, m) { return Pp && Pp.j && Cc.j ? X.delta(Cc[k], Pp[k], m) : null; }, vp = p ? ' vs ' + p + ' (até a R' + Rp + ')' : '';
      var dj = by[sel[0]].filter(function (g) { return g.desp; }), AD = L.agg(dj), gr = [{ t: 'Público', c: [['Público total', F.compact(A0.pub), dl('pub'), vp], ['Média por jogo', F.int(A0.pm), dl('pm'), vp], ['Ocupação média', F.pct(A0.oc), dl('oc', 'pp'), vp]] }, { t: 'Renda', c: [['Renda total', F.brlc(A0.renda), dl('renda'), vp], ['Renda média por jogo', F.brlc(A0.rm), dl('rm'), vp], ['Ticket médio', F.brl(A0.tk), dl('tk'), vp]] }];
      if (AD.j) gr.push({ t: 'Resultado · ' + AD.j + ' jogos', c: [['Despesa total', F.brlc(AD.desp)], ['Lucro total', F.brlc(AD.lucro)], ['Lucro médio', F.brlc(AD.lucro / AD.j)]] });
      X.cardGroups(s1, gr);
    } else {
      var rows = [['Jogos em casa', function (q) { return F.int(q.j); }, 'j'], ['Público total', function (q) { return F.compact(q.pub); }, 'pub'], ['Público médio', function (q) { return F.int(q.pm); }, 'pm'], ['Ocupação média', function (q) { return F.pct(q.oc); }, 'oc'], ['Renda total', function (q) { return F.brlc(q.renda); }, 'renda'], ['Renda média', function (q) { return F.brlc(q.rm); }, 'rm'], ['Ticket médio', function (q) { return F.brl(q.tk); }, 'tk']].map(function (r) { return { n: r[0], a: r[1](AG[0]), b: r[1](AG[1]), va: AG[0][r[2]], vb: AG[1][r[2]] }; });
      s1.appendChild(X.sortTable([{ h: 'Indicador', n: false, v: null, w: '200px', f: function (r) { return r.n; } }, { h: L.nm(sel[0]), n: 1, f: function (r) { return { t: r.a, b: r.va > r.vb }; } }, { h: L.nm(sel[1]), n: 1, f: function (r) { return { t: r.b, b: r.vb > r.va }; } }, { h: 'Diferença', n: 1, f: function (r) { var d = X.pct(r.va, r.vb); return d == null ? '—' : { t: F.spct(d) + ' ' + L.nm(sel[0]).split(' ')[0], c: d >= 0 ? '#15805a' : '#D2484F' }; } }], rows, { sort: -1 }));
    }

    /* 2. GATE */
    var G = L.ibf(y), s2 = X.sec(body, 'Quanto ' + (two ? 'cada um' : 'o ' + L.nm(sel[0])) + ' eleva a bilheteria quando visita?', 'Índice GATE: 100 é o clube médio da temporada. Acima de 100, o clube eleva a bilheteria do anfitrião. O selo diz se dá para afirmar isso (intervalo de 90% todo acima ou abaixo de 100).', true), g2 = mk('div', two ? 'g2' : 'full');
    s2.appendChild(g2);
    sel.forEach(function (s) { var r = G.filter(function (x) { return x.s === s; })[0], b = mk('div', 'bx2'); b.appendChild(mk('h3', null, L.nm(s) + ' · GATE')); if (!r) { b.appendChild(mk('p', 'cmp-note', 'Sem GATE calculado nesta temporada.')); g2.appendChild(b); return; }
      var big = mk('div', 'gbig'); big.appendChild(mk('b', null, F.d1(r.ibf))); var sp = mk('span', 'gsel', SELO[r.conf][0]); sp.style.color = SELO[r.conf][1]; big.appendChild(sp); var fx = mk('span', 'gfx', r.faixa); fx.style.background = FAIXA[r.faixa]; big.appendChild(fx); b.appendChild(big);
      b.appendChild(mk('p', 'cmp-note', 'Posição ' + r.rk + 'º de ' + G.length + ' · intervalo de 90%: ' + F.d1(r.lo) + ' a ' + F.d1(r.hi) + ' · ' + r.jg + ' jogos fora'));
      L.barList(b, [['ocup', 'Ocupação'], ['ticket', 'Ticket'], ['renda', 'Renda'], ['pub', 'Público']].map(function (k) { return { n: k[1], v: r.ef[k[0]] }; }), function (v) { return F.spct(v); }, { div: true, noRank: true }); g2.appendChild(b); });

    /* 3. rodada a rodada */
    var s3 = X.sec(body, 'Jogo a jogo em casa', 'Cada ponto é um jogo do clube como mandante, na ordem das rodadas. A linha tracejada é a média da temporada.');
    [['Público presente', function (g) { return g.pub; }, F.compact], ['Ocupação', function (g) { return g.pub / g.cap * 100; }, F.pct], ['Renda', function (g) { return g.renda; }, F.brlc], ['Ticket médio', function (g) { return g.tk; }, F.brl]].forEach(function (m) {
      var row = mk('div', two ? 'g2 full' : 'full'); s3.appendChild(row);
      sel.forEach(function (s, i) { var gs = by[s].slice().sort(function (u, v) { return u.rod - v.rod; }), b = mk('div', 'bx2'); b.appendChild(mk('h3', null, m[0] + (two ? ' · ' + L.nm(s) : ''))); var ph = mk('div', 'plot'); b.appendChild(ph); row.appendChild(b); var vals = gs.map(m[1]);
        lines(ph, gs.map(function (g) { return String(g.rod); }), vals, { avg: L.mean(vals), avgLabel: '', color: i ? COL.green2 : COL.blue, fmt: m[2], every: 2, labels: gs.length <= 14, h: 210, aria: m[0] }); });
    });

    /* 4. regularidade */
    var s4 = X.sec(body, 'O público é regular ou depende de jogos especiais?', 'Mediana e desvio-padrão do público nos jogos em casa. Quanto menor o desvio em relação à mediana, mais regular. Também a % de jogos com 80% ou mais de ocupação e com menos de 30%.', true);
    var RG = [['Mediana do público', function (g) { return F.int(X.quant(g.map(function (x) { return x.pub; }), .5)); }], ['Desvio-padrão', function (g) { return F.int(sd(g.map(function (x) { return x.pub; }))); }], ['Menor público', function (g) { return F.int(Math.min.apply(null, g.map(function (x) { return x.pub; }))); }], ['Maior público', function (g) { return F.int(Math.max.apply(null, g.map(function (x) { return x.pub; }))); }], ['Jogos com 80% ou mais de ocupação', function (g) { return F.pct(g.filter(function (x) { return x.pub / x.cap >= .8; }).length / g.length * 100); }], ['Jogos com menos de 30% de ocupação', function (g) { return F.pct(g.filter(function (x) { return x.pub / x.cap < .3; }).length / g.length * 100); }]];
    s4.appendChild(X.sortTable([{ h: 'Indicador', n: false, w: '280px', f: function (r) { return r[0]; } }].concat(sel.map(function (s, i) { return { h: L.nm(s), n: 1, f: function (r) { return r[1](by[s]); } }; })), RG, { sort: -1 }));

    /* 5. maiores jogos */
    var s5 = X.sec(body, 'Quais foram os maiores jogos em casa?', 'Clique no título de uma coluna para ordenar.');
    sel.forEach(function (s) { var d = mk('div', 'full'); if (two) d.appendChild(mk('h3', 'subh', L.nm(s))); d.appendChild(X.sortTable([
      { h: 'Rod.', a: 'c', v: function (g) { return g.rod; }, w: '56px' }, { h: 'Visitante', n: false, v: function (g) { return g.a; }, f: function (g) { return X.clubC(g.a); }, w: '110px' }, { h: 'Placar', a: 'c', v: function (g) { return g.gh - g.ga; }, f: function (g) { return g.gh + ' × ' + g.ga; } }, { h: 'Estádio', n: false, v: function (g) { return g.e; } },
      { h: 'Público', n: 1, v: function (g) { return g.pub; }, f: function (g) { return F.int(g.pub); } }, { h: 'Ocupação', n: 1, v: function (g) { return g.pub / g.cap; }, f: function (g) { return F.pct(g.pub / g.cap * 100); } }, { h: 'Renda', n: 1, v: function (g) { return g.renda; }, f: function (g) { return F.brlfull(g.renda); } }, { h: 'Ticket', n: 1, v: function (g) { return g.tk; }, f: function (g) { return F.brl(g.tk); } }
    ], by[s], { sort: 4, dir: -1, limit: 5 })); s5.appendChild(d); });

    /* 6. público x classificação */
    var C = L.clubs(y, R), s6 = X.sec(body, 'Os times que ganham mais atraem mais público?', 'Cada ponto é um clube: pontos na tabela até a rodada ' + R + ' e público médio em casa. Mostra uma relação, não prova que uma coisa causa a outra: torcida grande também ajuda o time.', true), ph6 = mk('div', 'plot'); s6.appendChild(ph6);
    L.onResize(ph6, function () { L.scatter(ph6, C.filter(function (c) { return c.pts != null; }).map(function (c) { var hl = sel.indexOf(c.s) >= 0; return { x: c.pts, y: c.pm, k: c.s, label: c.n, tip: c.pts + ' pontos · público médio ' + F.int(c.pm), sub: F.pct(c.oc) + ' de ocupação', color: hl ? COL.green : '#9AA0BC', r: hl ? 9 : 6 }; }), { xl: 'Pontos na tabela', yl: 'Público médio em casa', fx: function (v) { return Math.round(v); }, fy: function (v) { return F.compact(v); }, alpha: .9 }); });

    /* 7. ano a ano */
    if (L.avail.length > 1) {
      var rc = X.cmpR(), s7 = X.sec(body, two ? 'Ano a ano' : 'Como o ' + L.nm(sel[0]) + ' mudou de uma temporada para outra?', 'Todas as temporadas até a mesma rodada (R' + rc + '). Valores em reais da época, sem correção pela inflação.');
      sel.forEach(function (s) {
        var d = mk('div', 'full'); if (two) d.appendChild(mk('h3', 'subh', L.nm(s)));
        var yrs = Y.anos.filter(function (b) { return L.has(b); }).map(function (b) { var q = L.agg(L.pubGames(b, rc).filter(function (g) { return g.h === s; })), r = L.ibf(b).filter(function (x) { return x.s === s; })[0]; return { y: b, q: q.j ? q : null, g: r ? r.ibf : null }; }).filter(function (r) { return r.q; });
        function vr(k) { return function (r) { var i = yrs.indexOf(r); return i > 0 ? X.pct(r.q[k], yrs[i - 1].q[k]) : null; }; }
        function vc(k) { return function (r) { var v = vr(k)(r); return v == null ? '—' : { t: F.spct(v), c: v >= 0 ? '#15805a' : '#D2484F' }; }; }
        d.appendChild(X.sortTable([{ h: 'Temporada', n: false, v: function (r) { return String(r.y); } }, { h: 'Jogos', n: 1, v: function (r) { return r.q.j; } }, { h: 'Público médio', n: 1, v: function (r) { return r.q.pm; }, f: function (r) { return F.int(r.q.pm); } }, { h: 'Var.', n: 1, v: vr('pm'), f: vc('pm') }, { h: 'Ocupação', n: 1, v: function (r) { return r.q.oc; }, f: function (r) { return F.pct(r.q.oc); } }, { h: 'Renda média', n: 1, v: function (r) { return r.q.rm; }, f: function (r) { return F.brlc(r.q.rm); } }, { h: 'Var.', n: 1, v: vr('rm'), f: vc('rm') }, { h: 'Ticket', n: 1, v: function (r) { return r.q.tk; }, f: function (r) { return F.brl(r.q.tk); } }, { h: 'GATE (temporada)', n: 1, v: function (r) { return r.g; }, f: function (r) { return gv(r.g, F.d1); } }], yrs, { sort: 0, dir: 1 }));
        s7.appendChild(d);
        var g3 = mk('div', 'g2'), labs = Y.anos.map(String); s7.appendChild(g3);
        [['Ocupação média', 'oc', F.pct], ['Público médio por jogo', 'pm', F.compact]].forEach(function (m) { var b = mk('div', 'bx2'); b.appendChild(mk('h3', null, m[0] + (two ? ' · ' + L.nm(s) : ''))); var ph = mk('div', 'plot'); b.appendChild(ph); g3.appendChild(b); bars(ph, labs, Y.anos.map(function (yy) { var r = yrs.filter(function (z) { return z.y === yy; })[0]; return r ? r.q[m[1]] : null; }), { fmt: m[2], h: 200, color: COL.blue, hi: labs.indexOf(String(y)), aria: m[0] }); });
      });
    }
  };

  /* ===================== ÍNDICE GATE ===================== */
  PG.P.gate = function () {
    var y = L.year(), a = X.app(); X.upd(y);
    var yrs = L.avail.filter(function (b) { return L.ibf(b).length; }), base = mk('div'), acum = !!state.acum && yrs.length > 1;
    var G = acum ? L.ibfa(y) : L.ibf(y); if (!G.length) return empty(a);
    var s1 = X.sec(a, 'Quem mais eleva a bilheteria do anfitrião?', 'Índice GATE (Gate Attraction Effect): compara a bilheteria de cada jogo do clube como visitante com o normal do estádio do mandante. 100 é o clube médio da temporada. A barra clara é o intervalo de 90%: se ele não cruza o 100, o efeito é confirmado. Faixas: Elite 120 ou mais, Alto 105 a 119, Médio 95 a 104, Baixo abaixo de 95. Detalhes em Sobre.');
    if (yrs.length > 1) X.selectOne(s1, 'gt-base', [['t', 'Só a temporada ' + y], ['a', 'Acumulado até ' + y]], acum ? 'a' : 't', function (v) { state.acum = v === 'a'; PG.P.gate(); }, 'Base');
    var mn = Math.min(80, Math.min.apply(null, G.map(function (r) { return r.lo; }))) - 2, mx = Math.max.apply(null, G.map(function (r) { return r.hi; })) + 2, pos = function (v) { return (v - mn) / (mx - mn) * 100; };
    var box = mk('div', 'gt'); G.forEach(function (r) {
      var row = mk('div', 'gt-r'), rk = mk('span', 'gt-k', String(r.rk)), nm = mk('span', 'gt-n'); nm.appendChild(L.dot(r.s)); nm.appendChild(document.createTextNode(L.nm(r.s))); var tr = mk('div', 'gt-t'), b0 = mk('i', 'gt-base'), bar = mk('i', 'gt-bar'), wk = mk('i', 'gt-wk');
      b0.style.left = pos(100) + '%'; bar.style.left = pos(Math.min(100, r.ibf)) + '%'; bar.style.width = Math.abs(pos(r.ibf) - pos(100)) + '%'; bar.style.background = r.ibf >= 100 ? FAIXA[r.faixa] : COL.red; wk.style.left = pos(r.lo) + '%'; wk.style.width = (pos(r.hi) - pos(r.lo)) + '%';
      tr.appendChild(wk); tr.appendChild(bar); tr.appendChild(b0); var v = mk('b', 'gt-v', F.d1(r.ibf)), sl = mk('span', 'gt-s', SELO[r.conf][0].replace('Efeito confirmado · ', '✓ ').replace('Efeito indefinido', 'indefinido')); sl.style.color = SELO[r.conf][1]; sl.title = SELO[r.conf][0] + ' · intervalo ' + F.d1(r.lo) + ' a ' + F.d1(r.hi) + ' · ' + r.jg + ' jogos fora';
      [rk, nm, tr, v, sl].forEach(function (e) { row.appendChild(e); }); box.appendChild(row); });
    s1.appendChild(box); X.chips(s1, [acum ? 'Acumulado de ' + yrs.filter(function (b) { return +b <= +y; }).join(' + ') : (L.isPartial(y) ? 'Temporada em andamento: provisório (até a R' + L.lastFull(y) + ')' : 'Temporada completa'), 'Jogos fora por clube: ' + Math.min.apply(null, G.map(function (r) { return r.jg; })) + ' a ' + Math.max.apply(null, G.map(function (r) { return r.jg; }))]);

    var s2 = X.sec(a, 'O que cada clube move: ocupação, ticket, renda ou público?', 'Quanto o jogo do clube como visitante fica acima ou abaixo do normal do mandante em cada indicador, em média. "Consistência" é a % de jogos em que o indicador ficou acima do normal. Clique no título para ordenar.', true);
    function ec(k) { return { h: { ocup: 'Ocupação', ticket: 'Ticket', renda: 'Renda', pub: 'Público' }[k], n: 1, v: function (r) { return r.ef[k]; }, f: function (r) { return { t: F.spct(r.ef[k]), c: r.ef[k] >= 0 ? '#15805a' : '#D2484F', bg: L.div(r.ef[k] / 60) }; } }; }
    s2.appendChild(X.sortTable([{ h: 'Clube', n: false, v: function (r) { return L.nm(r.s); }, f: function (r) { return X.clubC(r.s, true); }, w: '170px' }, { h: 'GATE', n: 1, v: function (r) { return r.ibf; }, f: function (r) { return F.d1(r.ibf); } }, ec('ocup'), ec('ticket'), ec('renda'), ec('pub'),
      { h: 'Consistência (ocupação)', n: 1, v: function (r) { return r.co.ocup; }, f: function (r) { return r.co.ocup + '%'; } }], G, { sort: 1, dir: -1 }));

    var s3 = X.sec(a, 'Quem leva volume e quem leva preço?', 'Cada ponto é um clube. À direita, enche mais o estádio do anfitrião; acima, faz o anfitrião cobrar mais caro. As linhas tracejadas marcam o normal (zero).');
    var ph3 = mk('div', 'plot'); s3.appendChild(ph3);
    L.onResize(ph3, function () { L.scatter(ph3, G.map(function (r) { return { x: r.ef.ocup, y: r.ef.ticket, k: r.s, label: L.nm(r.s), tip: 'GATE ' + F.d1(r.ibf) + ' · ' + r.faixa, sub: 'ocupação ' + F.spct(r.ef.ocup) + ' · ticket ' + F.spct(r.ef.ticket), color: FAIXA[r.faixa], r: 7 }; }), { xl: 'Efeito na ocupação (%)', yl: 'Efeito no ticket (%)', fx: function (v) { return Math.round(v) + '%'; }, fy: function (v) { return Math.round(v) + '%'; }, zx: 0, zy: 0, zero: true }); });
    L.legend(s3, [['Elite', FAIXA.Elite], ['Alto', FAIXA.Alto], ['Médio', FAIXA['Médio']], ['Baixo', FAIXA.Baixo]]);

    if (yrs.length) {
      var s4 = X.sec(a, 'E ao longo das temporadas?', 'GATE de cada temporada (cada uma comparada com a média da própria edição) e o acumulado das temporadas até ' + y + '. Valores relativos: não mostram crescimento absoluto de público.', true), by = {};
      yrs.forEach(function (b) { L.ibf(b).forEach(function (r) { (by[r.s] = by[r.s] || {})[b] = r; }); }); var ac = {}; L.ibfa(y).forEach(function (r) { ac[r.s] = r; });
      var cols = [{ h: 'Clube', n: false, v: function (r) { return L.nm(r.s); }, f: function (r) { return X.clubC(r.s, true); }, w: '170px' }];
      yrs.forEach(function (b) { cols.push({ h: String(b) + (L.isPartial(b) ? '*' : ''), n: 1, v: function (r) { return r.d[b] ? r.d[b].ibf : null; }, f: function (r) { return r.d[b] ? { t: F.d1(r.d[b].ibf), bg: L.div((r.d[b].ibf - 100) / 60) } : '—'; } }); });
      cols.push({ h: 'Acumulado', n: 1, v: function (r) { return ac[r.s] ? ac[r.s].ibf : null; }, f: function (r) { return ac[r.s] ? { t: F.d1(ac[r.s].ibf), b: 1, bg: L.div((ac[r.s].ibf - 100) / 60) } : '—'; } });
      s4.appendChild(X.sortTable(cols, Object.keys(by).map(function (s) { return { s: s, d: by[s] }; }), { sort: cols.length - 1, dir: -1 })); X.chips(s4, ['* temporada em andamento']);
    }
    var s5 = X.sec(a, 'Como o GATE é calculado?', null);
    var f = mk('div', 'formula'); f.appendChild(mk('div', 'ft', 'GATE')); f.appendChild(mk('div', 'fe', '100 = clube médio da temporada')); f.appendChild(mk('p', null, 'Cada jogo do clube como visitante é comparado com a média do mandante nos outros jogos em casa. Olhamos ocupação (35%), ticket (35%), renda (15%) e público (15%). A nota do clube é a média dessas comparações, em escala em que 100 é o clube médio.')); s5.appendChild(f);
    var lk = mk('p', 'cmp-note'); var al = mk('a', null, 'Ver o passo a passo completo no Sobre'); al.href = 'sobre.html#metodologia'; lk.appendChild(al); s5.appendChild(lk);
  };

  /* ===================== DINHEIRO ===================== */
  PG.P.money = function () {
    var y = L.year(), a = X.app(), R = X.scopeR(y), all = L.pubGames(y); X.upd(y); if (!all.length) return empty(a);
    var C = L.clubs(y, R);
    var s1 = X.sec(a, 'Quanto cada ponto rende de bilheteria?', 'Renda de bilheteria dos jogos em casa dividida pelos pontos conquistados no campeonato até a rodada ' + R + '. Não é o custo do ponto para o clube: mostra quanto o torcedor pagou, em média, por cada ponto. Valores da época.');
    var ph = mk('div', 'plot'); s1.appendChild(ph);
    L.onResize(ph, function () { L.scatter(ph, C.filter(function (c) { return c.pts; }).map(function (c) { return { x: c.pts, y: c.renda, k: c.s, label: c.n, tip: F.brlc(c.rpp) + ' por ponto', sub: c.pts + ' pontos · ' + F.brlc(c.renda) + ' de renda', color: COL.blue, r: 7 }; }), { xl: 'Pontos conquistados', yl: 'Renda de bilheteria', fx: function (v) { return Math.round(v); }, fy: function (v) { return F.brlc(v); } }); });
    s1.appendChild(X.sortTable([{ h: 'Clube', n: false, v: function (r) { return r.n; }, f: function (r) { return X.clubC(r.s, true); }, w: '170px' }, { h: 'Pontos', n: 1, v: function (r) { return r.pts; } }, { h: 'Renda em casa', n: 1, v: function (r) { return r.renda; }, f: function (r) { return F.brlc(r.renda); } }, { h: 'Renda por ponto', n: 1, v: function (r) { return r.rpp; }, f: function (r) { return gv(r.rpp, F.brlc); } }, { h: 'Ticket médio', n: 1, v: function (r) { return r.tk; }, f: function (r) { return F.brl(r.tk); } }], C, { sort: 3, dir: -1, limit: 10 }));

    var gd = all.filter(function (g) { return g.desp; }), s2 = X.sec(a, 'Da renda ao resultado: quanto sobra?', 'Resultado = renda − despesa de cada jogo, como no borderô divulgado pela CBF. Não é o lucro nem o resultado financeiro do clube.', true);
    if (!gd.length) s2.appendChild(mk('div', 'empty2', 'Esta temporada ainda não tem despesas de jogo na base.'));
    else {
      var AD = L.agg(gd), rd = 0; gd.forEach(function (g) { if (g.rod > rd) rd = g.rod; }); X.chips(s2, [gd.length + ' jogos' + (rd < 38 ? ' · até a R' + rd : ''), 'Margem: ' + F.pct(AD.mg), 'Custo por torcedor: ' + F.brl(AD.cpp)]); X.waterfall(s2, AD.renda, AD.desp);
      var byC = L.groupBy(gd, function (g) { return g.h; }), CR = Object.keys(byC).map(function (s) { var q = L.agg(byC[s]); q.s = s; return q; }), t = mk('div', 'full'); t.style.marginTop = '24px';
      t.appendChild(X.sortTable([{ h: 'Clube', n: false, v: function (r) { return L.nm(r.s); }, f: function (r) { return X.clubC(r.s, true); }, w: '170px' }, { h: 'Jogos', n: 1, v: function (r) { return r.j; } }, { h: 'Renda', n: 1, v: function (r) { return r.renda; }, f: function (r) { return F.brlc(r.renda); } }, { h: 'Despesa', n: 1, v: function (r) { return r.desp; }, f: function (r) { return F.brlc(r.desp); } }, { h: 'Resultado', n: 1, v: function (r) { return r.lucro; }, f: function (r) { return { t: F.brlc(r.lucro), c: r.lucro >= 0 ? '#15805a' : '#D2484F' }; } }, { h: 'Margem', n: 1, v: function (r) { return r.mg; }, f: function (r) { return F.pct(r.mg); } }, { h: 'Resultado por jogo', n: 1, v: function (r) { return r.lucro / r.j; }, f: function (r) { return F.brlc(r.lucro / r.j); } }, { h: 'Custo por torcedor', n: 1, v: function (r) { return r.cpp; }, f: function (r) { return F.brl(r.cpp); } }], CR, { sort: 4, dir: -1, limit: 10 })); s2.appendChild(t);
    }

    var s3 = X.sec(a, 'Quanto custa ir ao estádio?', 'Ticket médio = renda ÷ público presente, jogos em casa de cada clube. Inclui gratuidades e cortesias, por isso é menor que o preço do ingresso.');
    L.barList(s3, X.sortBy(C, function (c) { return c.tk; }).map(function (c) { return { n: c.n, club: c.s, v: c.tk }; }), F.brl, {});

    if (L.avail.length > 1) {
      var rc = X.cmpR(), s4 = X.sec(a, 'E em comparação com as outras temporadas?', 'Renda de bilheteria por ponto, até a rodada ' + rc + ' de cada temporada. Valores da época, sem correção pela inflação.', true), yrs = Y.anos.filter(function (b) { return L.has(b); }), by = {};
      yrs.forEach(function (b) { L.clubs(b, rc).forEach(function (c) { (by[c.s] = by[c.s] || {})[b] = c; }); });
      var cols = [{ h: 'Clube', n: false, v: function (r) { return L.nm(r.s); }, f: function (r) { return X.clubC(r.s, true); }, w: '170px' }];
      yrs.forEach(function (b) { cols.push({ h: 'Renda por ponto ' + b, n: 1, v: function (r) { return r.d[b] && r.d[b].rpp ? r.d[b].rpp : null; }, f: function (r) { return r.d[b] && r.d[b].rpp ? F.brlc(r.d[b].rpp) : '—'; } }); });
      if (yrs.length > 1) { var l = yrs[yrs.length - 1], p = yrs[yrs.length - 2]; cols.push({ h: 'Var. ' + l + ' × ' + p, n: 1, v: function (r) { return r.d[l] && r.d[p] && r.d[l].rpp && r.d[p].rpp ? X.pct(r.d[l].rpp, r.d[p].rpp) : null; }, f: function (r) { var v = r.d[l] && r.d[p] && r.d[l].rpp && r.d[p].rpp ? X.pct(r.d[l].rpp, r.d[p].rpp) : null; return v == null ? '—' : { t: F.spct(v), c: v >= 0 ? '#15805a' : '#D2484F' }; } }); }
      s4.appendChild(X.sortTable(cols, Object.keys(by).map(function (s) { return { s: s, d: by[s] }; }), { sort: 1, dir: -1, limit: 10 }));
    }
  };
})();
