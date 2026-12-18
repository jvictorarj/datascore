/* Data Score — página Campeonato: a história de uma temporada, do geral para o detalhe; a comparação entre anos fica no fim. */
(function () {
  'use strict';
  var L = window.L, PG = window.PG, X = PG && PG.X, DSC = window.DSC; if (!L || !PG || !X) return;
  var F = L.F, mk = L.mk, COL = L.COL, Y = L.Y;
  function bars(host, labels, vals, o) { L.onResize(host, function () { DSC.barChart(host, labels, vals, o); }); }
  function lines(host, labels, vals, o) { L.onResize(host, function () { DSC.lineChart(host, labels, vals, o); }); }
  function dsum(a) { var d = 0, n = 0; a.forEach(function (g) { if (g.desp) { d += g.desp; n++; } }); return { d: d, n: n }; }
  function lastD(gs) { var r = 0; gs.forEach(function (g) { if (g.desp && g.rod > r) r = g.rod; }); return r; }

  PG.P.camp = function () {
    var y = L.year(), a = X.app(); X.upd(y);
    var R = X.scopeR(y), all = L.pubGames(y), p = X.prevYear(y), Rp = p ? Math.min(R, X.scopeR(p)) : null;
    if (!all.length) { a.appendChild(mk('div', 'empty2', 'Esta temporada ainda não tem dados na base.')); return; }

    /* 1. números da temporada */
    var s1 = X.sec(a, 'Como foi a temporada ' + y + '?', 'Soma e médias dos jogos com público e renda divulgados. A variação compara com ' + (p || 'o ano anterior') + ' até a mesma rodada' + (Rp ? ' (R' + Rp + ')' : '') + '. Ticket médio = renda ÷ público presente.');
    X.progress(s1, y);
    var A = L.agg(all), Ap = p ? L.agg(L.pubGames(p, Rp)) : null, Ac = p ? L.agg(L.pubGames(y, Rp)) : null, vp = p ? ' vs ' + p + ' (até a R' + Rp + ')' : '';
    function dl(k, mode) { return Ac && Ap ? X.delta(Ac[k], Ap[k], mode) : null; }
    var dd = dsum(all), Rd = lastD(all), dAll = all.filter(function (g) { return g.desp; }), AD = L.agg(dAll), res = [];
    var pd = p ? L.pubGames(p, Math.min(Rd, X.scopeR(p))).filter(function (g) { return g.desp; }) : [], cd = L.pubGames(y, Rd).filter(function (g) { return g.desp; });
    var RD = pd.length && cd.length ? [L.agg(cd), L.agg(pd)] : null;
    function dr(k) { return RD ? X.delta(RD[0][k], RD[1][k]) : null; }
    var groups = [
      { t: 'Público', c: [['Público total', F.compact(A.pub), dl('pub'), vp], ['Média por jogo', F.int(A.pm), dl('pm'), vp], ['Ocupação média', F.pct(A.oc), dl('oc', 'pp'), vp]] },
      { t: 'Renda', c: [['Renda total', F.brlc(A.renda), dl('renda'), vp], ['Renda média por jogo', F.brlc(A.rm), dl('rm'), vp], ['Ticket médio', F.brl(A.tk), dl('tk'), vp]] }
    ];
    if (AD.j) groups.push({ t: 'Resultado' + (Rd < R || R < 38 ? ' · até a R' + Rd : ''), c: [['Despesa total', F.brlc(AD.desp), dr('desp')], ['Despesa média', F.brlc(AD.desp / AD.j), dr('desp') && null], ['Lucro total', F.brlc(AD.lucro), dr('lucro')], ['Lucro médio', F.brlc(AD.lucro / AD.j)]] });
    X.cardGroups(s1, groups);

    /* 2. rodada a rodada */
    var s2 = X.sec(a, 'Como a temporada evoluiu rodada a rodada?', 'Cada ponto é uma rodada (10 jogos). A linha tracejada é a média da temporada. Como toda rodada tem 10 jogos, o público médio por jogo é o total da rodada dividido por 10.', true);
    var rs = []; for (var r = 1; r <= R; r++) rs.push(L.agg(all.filter(function (g) { return g.rod === r; })));
    var lab = rs.map(function (_, i) { return String(i + 1); });
    [['Público presente por rodada', function (q) { return q.pub; }, F.compact, COL.green2, function (g) { return g.pub; }, F.int], ['Renda por rodada', function (q) { return q.renda; }, F.brlc, COL.blue, function (g) { return g.renda; }, F.brlfull], ['Ocupação média por rodada', function (q) { return q.oc; }, F.pct, COL.green2, function (g) { return g.pub / g.cap * 100; }, F.pct], ['Ticket médio por rodada', function (q) { return q.tk; }, F.brl, COL.blue, function (g) { return g.tk; }, F.brl]].forEach(function (c) {
      var b = mk('div', 'bx2 full'); b.appendChild(mk('h3', null, c[0])); var ph = mk('div', 'plot'); b.appendChild(ph); var det = mk('div', 'rdet'); det.hidden = true; b.appendChild(det); s2.appendChild(b);
      var vals = rs.map(function (q) { return q.j ? c[1](q) : null; }), vv = vals.filter(function (v) { return v != null; }), avg = vv.reduce(function (x, z) { return x + z; }, 0) / (vv.length || 1), tips = X.rodTips(y, lab.length), openR = null;
      function showR(i) {
        if (openR === i) { det.hidden = true; openR = null; return; } openR = i; det.hidden = false; det.textContent = '';
        var gs = all.filter(function (g) { return g.rod === i + 1; }).sort(function (u, v) { return u.date < v.date ? -1 : u.date > v.date ? 1 : (u.hora || '') < (v.hora || '') ? -1 : 1; });
        var hd = mk('div', 'rdet-h'); hd.appendChild(mk('b', null, 'Rodada ' + (i + 1) + ' · ' + c[0].split(' por')[0].toLowerCase() + (tips[i] ? ' · ' + tips[i] : ''))); var x = mk('button', 'rdet-x', 'fechar'); x.type = 'button'; x.addEventListener('click', function () { det.hidden = true; openR = null; }); hd.appendChild(x); det.appendChild(hd);
        var ul = mk('ul', 'rdet-l'); gs.forEach(function (g) { var li = mk('li'), n = mk('span', 'cn'); n.appendChild(L.dot(g.h)); n.appendChild(document.createTextNode(L.nm(g.h) + ' × ' + L.nm(g.a))); li.appendChild(mk('em', null, X.dateBr(g.date).slice(0, 5))); li.appendChild(n); li.appendChild(mk('b', null, c[5](c[4](g)))); ul.appendChild(li); }); det.appendChild(ul);
      }
      lines(ph, lab, vals, { avg: avg, avgLabel: '', color: c[3], fmt: c[2], every: 2, labels: false, ext: true, tips: tips, tipLabel: 'Rodada ', onPoint: showR, h: 230, aria: c[0] });
      b.appendChild(mk('p', 'cmp-note', 'Clique em uma rodada para ver os jogos.'));
    });
    var t1 = rs.slice(0, 19).filter(function (q) { return q.j; }), t2 = rs.slice(19).filter(function (q) { return q.j; });
    if (t1.length && t2.length) { var m1 = t1.reduce(function (x, q) { return x + q.pub; }, 0) / t1.length, m2 = t2.reduce(function (x, q) { return x + q.pub; }, 0) / t2.length; X.chips(s2, ['Público médio por rodada: 1º turno ' + F.compact(m1) + ' · 2º turno ' + F.compact(m2) + (R < 38 ? ' (até a R' + R + ')' : '')]); }

    /* 3. clubes */
    var s3 = X.sec(a, 'Quais clubes mais levam gente e dinheiro ao estádio?', 'Só jogos em que o clube foi mandante. Clique no título de uma coluna para ordenar. Despesa e lucro entram só nos jogos em que foram divulgados.');
    var by = L.groupBy(all, function (g) { return g.h; }), CL = Object.keys(by).map(function (s) { var q = L.agg(by[s]), dq = L.agg(by[s].filter(function (g) { return g.desp; })); q.s = s; q.dj = dq.j; q.dd = dq.desp; q.dl = dq.lucro; return q; });
    s3.appendChild(X.sortTable([
      { h: 'Clube', v: function (r) { return L.nm(r.s); }, f: function (r) { return X.clubC(r.s, true); }, n: false, w: '170px' },
      { h: 'Jogos', n: 1, v: function (r) { return r.j; } },
      { h: 'Público total', n: 1, v: function (r) { return r.pub; }, f: function (r) { return F.int(r.pub); } },
      { h: 'Público médio', n: 1, v: function (r) { return r.pm; }, f: function (r) { return F.int(r.pm); } },
      { h: 'Ocupação', n: 1, v: function (r) { return r.oc; }, f: function (r) { return F.pct(r.oc); } },
      { h: 'Renda total', n: 1, v: function (r) { return r.renda; }, f: function (r) { return F.brlc(r.renda); } },
      { h: 'Ticket médio', n: 1, v: function (r) { return r.tk; }, f: function (r) { return F.brl(r.tk); } },
      { h: 'Despesa', n: 1, v: function (r) { return r.dj ? r.dd : null; }, f: function (r) { return r.dj ? F.brlc(r.dd) : '—'; } },
      { h: 'Lucro', n: 1, v: function (r) { return r.dj ? r.dl : null; }, f: function (r) { return r.dj ? F.brlc(r.dl) : '—'; } }
    ], CL, { sort: 2, dir: -1 }));

    /* 4. mapa de calor */
    var s4 = X.sec(a, 'Quando cada casa encheu?', 'Ocupação (público ÷ capacidade do estádio) de cada jogo em casa, rodada a rodada. F = jogo fora de casa; cinza claro = jogo ainda não disputado. Clubes ordenados pela ocupação média.', true);
    var order = CL.slice().sort(function (u, v) { return v.oc - u.oc; }), rowsL = order.map(function (c) { return { n: L.nm(c.s), club: c.s }; }), cell = {};
    all.forEach(function (g) { cell[g.h + '|' + g.rod] = g; });
    var away = {}; L.games(y).forEach(function (g) { if (g.rod <= R) away[g.a + '|' + g.rod] = 1; });
    var cols = []; for (var q = 1; q <= R; q++) cols.push(q);
    X.heat(s4, rowsL, cols, function (i, j) { var g = cell[order[i].s + '|' + cols[j]]; return g ? g.pub / g.cap * 100 : null; }, { fmt: function (v) { return F.pct(v); }, cl: 'rodada ', every: 5, mark: function (i, j) { return away[order[i].s + '|' + cols[j]] ? 'F' : ''; }, markTitle: 'Jogo fora de casa', markLeg: 'F = jogo fora de casa', sub: function (i, j) { var g = cell[order[i].s + '|' + cols[j]]; return g.h + ' x ' + g.a + ' · ' + F.int(g.pub) + ' pessoas'; } });

    /* 5. ranking de jogos */
    var s5 = X.sec(a, 'Quais foram os maiores jogos?', 'Clique no título de uma coluna para ordenar o ranking. Despesa e lucro aparecem só onde foram divulgados.');
    s5.appendChild(X.sortTable([
      { h: '#', a: 'c', w: '44px', f: function (r, i) { return i + 1; } },
      { h: 'Rod.', a: 'c', v: function (g) { return g.rod; }, w: '56px' },
      { h: 'Mandante', n: false, v: function (g) { return g.h; }, f: function (g) { return X.clubC(g.h); }, w: '96px' },
      { h: 'Placar', a: 'c', v: function (g) { return g.gh - g.ga; }, f: function (g) { return g.gh + ' × ' + g.ga; }, w: '70px' },
      { h: 'Visitante', n: false, v: function (g) { return g.a; }, f: function (g) { return X.clubC(g.a); }, w: '96px' },
      { h: 'Estádio', n: false, v: function (g) { return g.e; }, w: '150px' },
      { h: 'Público', n: 1, v: function (g) { return g.pub; }, f: function (g) { return F.int(g.pub); } },
      { h: 'Renda', n: 1, v: function (g) { return g.renda; }, f: function (g) { return F.brlfull(g.renda); } },
      { h: 'Ocupação', n: 1, v: function (g) { return g.pub / g.cap; }, f: function (g) { return F.pct(g.pub / g.cap * 100); } },
      { h: 'Ticket', n: 1, v: function (g) { return g.tk; }, f: function (g) { return F.brl(g.tk); } },
      { h: 'Despesa', n: 1, v: function (g) { return g.desp || null; }, f: function (g) { return g.desp ? F.brlfull(g.desp) : '—'; } },
      { h: 'Lucro', n: 1, v: function (g) { return g.desp ? g.renda - g.desp : null; }, f: function (g) { return g.desp ? F.brlfull(g.renda - g.desp) : '—'; } }
    ], all, { sort: 6, dir: -1, limit: 15 }));

    /* 6. quando se joga */
    var s6 = X.sec(a, 'Em que dia e horário o torcedor mais vai ao estádio?', 'Públicos médios por grupo. Quando um grupo tem menos de 8 jogos, aparece como "amostra pequena" e não deve ser usado para concluir nada.', true);
    var g2 = mk('div', 'g2'); s6.appendChild(g2);
    function block(title, groups, order) {
      var b = mk('div', 'bx2'); b.appendChild(mk('h3', null, title)); var ph = mk('div', 'plot'); b.appendChild(ph); g2.appendChild(b);
      var keys = order.filter(function (k) { return groups[k]; }), ag = keys.map(function (k) { return L.agg(groups[k]); }), labs = keys.map(function (k) { return typeof k === 'number' ? X.weekday(k) : k; });
      bars(ph, labs, ag.map(function (q) { return q.pm; }), { fmt: F.compact, h: 220, color: COL.blue, hiColor: COL.green, hi: ag.indexOf(ag.slice().sort(function (u, v) { return v.pm - u.pm; })[0]), aria: title });
      b.appendChild(X.sortTable([{ h: title.indexOf('dia') >= 0 ? 'Dia' : 'Horário', n: false, v: function (r) { return r.k; } }, { h: 'Jogos', n: 1, v: function (r) { return r.q.j; }, f: function (r) { return r.q.j + (r.q.j < 8 ? ' *' : ''); } }, { h: 'Ocupação', n: 1, v: function (r) { return r.q.oc; }, f: function (r) { return F.pct(r.q.oc); } }, { h: 'Ticket', n: 1, v: function (r) { return r.q.tk; }, f: function (r) { return F.brl(r.q.tk); } }, { h: 'Renda média', n: 1, v: function (r) { return r.q.rm; }, f: function (r) { return F.brlc(r.q.rm); } }].map(function (c) { c.v = c.v; return c; }), keys.map(function (k, i) { return { k: labs[i], q: ag[i] }; }), { sort: -1, compact: true }));
      if (ag.some(function (q) { return q.j < 8; })) b.appendChild(mk('p', 'cmp-note', '* amostra pequena (menos de 8 jogos): não use para concluir nada.'));
    }
    block('Por dia da semana', L.groupBy(all, function (g) { return g.dow; }), [1, 2, 3, 4, 5, 6, 0].map(Number).map(function (n) { return String(n); }).map(Number));
    block('Por horário da partida', L.groupBy(all.filter(function (g) { return g.hora; }), X.slot), ['Até 15h59', '16h às 17h59', '18h às 19h59', '20h ou mais']);

    /* 6b. público x classificação */
    var Cc2 = L.clubs(y, R), s6b = X.sec(a, 'Os times que ganham mais atraem mais público?', 'Cada ponto é um clube: pontos na tabela até a rodada ' + R + ' e público médio em casa. Mostra uma relação, não prova que uma coisa causa a outra: torcida grande também ajuda o time.', true), ph6b = mk('div', 'plot'); s6b.appendChild(ph6b);
    L.onResize(ph6b, function () { L.scatter(ph6b, Cc2.filter(function (c) { return c.pts != null; }).map(function (c) { return { x: c.pts, y: c.pm, k: c.s, label: c.n, tip: c.pts + ' pontos · público médio ' + F.int(c.pm), sub: F.pct(c.oc) + ' de ocupação', color: COL.blue, r: 7 }; }), { xl: 'Pontos na tabela', yl: 'Público médio em casa', fx: function (v) { return Math.round(v); }, fy: function (v) { return F.compact(v); }, alpha: .9 }); });

    /* 7. comparação com anos anteriores */
    if (L.avail.length > 1) {
      var rc = X.cmpR(), s7 = X.sec(a, 'E em comparação com as outras temporadas?', 'Todas as temporadas são cortadas na mesma rodada (R' + rc + ') para a comparação ser justa. Valores em reais da época, sem correção pela inflação.', true);
      var labs = Y.anos.map(String), data = Y.anos.map(function (b) { return L.has(b) ? L.agg(L.pubGames(b, rc)) : null; }), hi = labs.indexOf(String(y)), grid = mk('div', 'g2'); s7.appendChild(grid);
      [['Ocupação média', 'oc', F.pct], ['Ticket médio', 'tk', F.brl], ['Renda média por jogo', 'rm', F.brlc], ['Público médio por jogo', 'pm', F.compact]].forEach(function (m) {
        var b = mk('div', 'bx2'); b.appendChild(mk('h3', null, m[0])); var ph = mk('div', 'plot'); b.appendChild(ph); grid.appendChild(b); bars(ph, labs, data.map(function (q) { return q ? q[m[1]] : null; }), { fmt: m[2], hi: hi, h: 210, color: COL.blue, aria: m[0] });
      });
      var rows = Y.anos.map(function (b, i) { return { y: b, d: data[i], p: i > 0 ? data[i - 1] : null }; }).filter(function (r) { return r.d; }), vr = function (k) { return function (r) { return r.p ? X.pct(r.d[k], r.p[k]) : null; }; };
      function vc(k) { return function (r) { var v = vr(k)(r); return v == null ? '—' : { t: F.spct(v), c: v >= 0 ? '#15805a' : '#D2484F' }; }; }
      var tb = mk('div', 'full'); tb.style.marginTop = '20px'; tb.appendChild(X.sortTable([
        { h: 'Temporada', n: false, v: function (r) { return String(r.y); } }, { h: 'Jogos', n: 1, v: function (r) { return r.d.j; } },
        { h: 'Público total', n: 1, v: function (r) { return r.d.pub; }, f: function (r) { return F.compact(r.d.pub); } }, { h: 'Var.', n: 1, v: vr('pub'), f: vc('pub') },
        { h: 'Renda total', n: 1, v: function (r) { return r.d.renda; }, f: function (r) { return F.brlc(r.d.renda); } }, { h: 'Var.', n: 1, v: vr('renda'), f: vc('renda') },
        { h: 'Ocupação', n: 1, v: function (r) { return r.d.oc; }, f: function (r) { return F.pct(r.d.oc); } }, { h: 'Ticket', n: 1, v: function (r) { return r.d.tk; }, f: function (r) { return F.brl(r.d.tk); } }, { h: 'Var.', n: 1, v: vr('tk'), f: vc('tk') }
      ], rows, { sort: 0, dir: 1 })); s7.appendChild(tb);
      X.chips(s7, ['Comparação até a rodada ' + rc]);
    }
  };
})();
