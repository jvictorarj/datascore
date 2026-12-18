/* Data Score — Início: síntese do site em quatro seções (renda, ticket, ocupação, público). */
(function () {
  'use strict';
  var L = window.L, PG = window.PG, X = PG && PG.X, DSC = window.DSC; if (!L || !PG || !X) return;
  var F = L.F, mk = L.mk, COL = L.COL;
  var DIA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

  function gameList(parent, games, val, fmt) {
    var ol = mk('ol', 'top3l');
    games.forEach(function (x) {
      var li = mk('li'), row = mk('button', 'top3r'); row.type = 'button'; row.setAttribute('aria-expanded', 'false');
      var n = mk('span', 'cn'); n.appendChild(L.dot(x.h)); n.appendChild(document.createTextNode(L.nm(x.h) + ' ' + (x.gh != null ? x.gh : '') + ' × ' + (x.ga != null ? x.ga : '') + ' ' + L.nm(x.a)));
      row.appendChild(n); row.appendChild(mk('b', null, fmt(x))); row.appendChild(mk('small', null, x.e + ' · rodada ' + x.rod)); li.appendChild(row);
      var det = mk('div', 'top3d'); det.hidden = true;
      var items = [['Placar', x.gh + ' × ' + x.ga], ['Público presente', F.int(x.pub)], ['Ocupação', F.pct(x.pub / x.cap * 100)], ['Renda bruta', F.brlfull(x.renda)], ['Ticket médio', F.brl(x.tk)]];
      if (x.desp) { items.push(['Despesa', F.brlfull(x.desp)]); items.push(['Lucro', F.brlfull(x.renda - x.desp)]); }
      items.forEach(function (it) { var d = mk('div'); d.appendChild(mk('span', null, it[0])); d.appendChild(mk('b', null, it[1])); det.appendChild(d); });
      li.appendChild(det);
      row.addEventListener('click', function () { var o = det.hidden; det.hidden = !o; row.setAttribute('aria-expanded', String(o)); li.classList.toggle('open', o); });
      ol.appendChild(li);
    }); parent.appendChild(ol);
  }

  PG.P.home = function () {
    var y = L.year(), a = X.app(), all = L.pubGames(y); X.upd(y);
    if (!all.length) { a.appendChild(mk('div', 'empty2', 'Esta temporada ainda não tem dados na base.')); return; }
    var R = X.scopeR(y), p = X.prevYear(y), Rp = p ? Math.min(R, X.scopeR(p)) : null, q = L.agg(all);
    var cur = p ? L.agg(L.pubGames(y, Rp)) : null, pr = p ? L.agg(L.pubGames(p, Rp)) : null, vp = p ? ' vs ' + p + ' (até a R' + Rp + ')' : '';
    var s0 = X.sec(a, 'Quanto o torcedor brasileiro leva ao estádio?', 'Todos os jogos da Série A com público e renda divulgados. A variação compara com ' + (p || 'a temporada anterior') + ' até a mesma rodada. Renda em valores da época.');
    X.cardGroups(s0, [{ t: 'Série A ' + y, c: [['Público presente', F.compact(q.pub), p ? X.delta(cur.pub, pr.pub) : null, vp], ['Ocupação média', F.pct(q.oc), p ? X.delta(cur.oc, pr.oc, 'pp') : null, vp], ['Renda de bilheteria', F.brlc(q.renda), p ? X.delta(cur.renda, pr.renda) : null, vp], ['Ticket médio', F.brl(q.tk), p ? X.delta(cur.tk, pr.tk) : null, vp]] }]);
    X.progress(s0, y);

    var rs = []; for (var r = 1; r <= R; r++) rs.push(L.agg(all.filter(function (g) { return g.rod === r; })));
    var lab = rs.map(function (_, i) { return String(i + 1); }), tips = X.rodTips(y, R);
    var byC = L.groupBy(all, function (g) { return g.h; }), byR = L.groupBy(all, function (g) { return L.REG[g.uf]; }), byU = L.groupBy(all, function (g) { return g.uf; }), byD = L.groupBy(all, function (g) { return g.dow; }), byH = L.groupBy(all, X.slot);
    function best(groups, key, min, name) { var bk = null, bv = -Infinity; Object.keys(groups).forEach(function (k) { var gs = groups[k]; if (gs.length < min) return; var v = L.agg(gs)[key]; if (v > bv) { bv = v; bk = k; } }); return bk == null ? null : { k: bk, v: bv, n: name ? name(bk) : bk }; }

    var M = [
      { t: 'Qual foi a renda de bilheteria?', info: 'Renda bruta de cada rodada (10 jogos), em reais da época. A linha tracejada é a média das rodadas. Em verde e vermelho, a maior e a menor rodada.', key: 'rm', chart: function (g) { return g.renda; }, rod: function (z) { return z.renda; }, fmt: F.brlc, col: COL.blue, top: 'Maiores rendas', tv: function (x) { return x.renda; }, tf: function (x) { return F.brlc(x.renda); }, lead: 'média de renda por jogo' },
      { t: 'Quanto custou ir ao estádio?', info: 'Ticket médio = renda ÷ público presente, por rodada. Inclui gratuidades e cortesias.', key: 'tk', rod: function (z) { return z.tk; }, fmt: F.brl, col: COL.green2, top: 'Maiores tickets', tv: function (x) { return x.tk; }, tf: function (x) { return F.brl(x.tk); }, lead: 'ticket médio' },
      { t: 'Quão cheios estiveram os estádios?', info: 'Ocupação média das rodadas: público presente ÷ capacidade do estádio.', key: 'oc', rod: function (z) { return z.oc; }, fmt: F.pct, col: COL.blue, top: 'Maiores ocupações', tv: function (x) { return x.pub / x.cap; }, tf: function (x) { return F.pct(x.pub / x.cap * 100); }, lead: 'ocupação média' },
      { t: 'Quantas pessoas foram aos jogos?', info: 'Público presente total de cada rodada. A linha tracejada é a média das rodadas.', key: 'pm', rod: function (z) { return z.pub; }, fmt: F.compact, col: COL.green2, top: 'Maiores públicos', tv: function (x) { return x.pub; }, tf: function (x) { return F.int(x.pub); }, lead: 'público médio por jogo' }
    ];
    M.forEach(function (m, mi) {
      var s = X.sec(a, m.t, m.info, mi % 2 === 0), vals = rs.map(function (z) { return z.j ? m.rod(z) : null; }), vv = vals.filter(function (v) { return v != null; }), avg = vv.reduce(function (u, v) { return u + v; }, 0) / (vv.length || 1);
      var ph = mk('div', 'plot'); s.appendChild(ph); L.onResize(ph, function () { DSC.lineChart(ph, lab, vals, { avg: avg, avgLabel: '', color: m.col, fmt: m.fmt, every: 2, labels: false, ext: true, tips: tips, tipLabel: 'Rodada ', h: 250, aria: m.t }); });
      var g2 = mk('div', 'g2 home2'); g2.style.marginTop = '14px'; s.appendChild(g2);
      var b1 = mk('div', 'bx2'); b1.appendChild(mk('h3', null, m.top)); var srt = all.slice().sort(function (u, v) { return m.tv(v) - m.tv(u); }).slice(0, 3); gameList(b1, srt, m.tv, m.tf); g2.appendChild(b1);
      var b2 = mk('div', 'bx2'); b2.appendChild(mk('h3', null, 'Quem lidera (' + m.lead + ')'));
      var L1 = [['Clube', best(byC, m.key, 3, function (k) { return L.nm(k); }), 'club'], ['Região', best(byR, m.key, 10), 0], ['Estado', best(byU, m.key, 5, function (k) { return L.UFN[k] || k; }), 0], ['Dia da semana', best(byD, m.key, 8, function (k) { return DIA[k]; }), 0], ['Horário', best(byH, m.key, 8), 0]], ul = mk('ul', 'lidl');
      L1.forEach(function (it) { if (!it[1]) return; var li = mk('li'); li.appendChild(mk('span', null, it[0])); var b = mk('b'); if (it[2]) b.appendChild(L.dot(it[1].k)); b.appendChild(document.createTextNode(it[1].n.charAt(0).toUpperCase() + it[1].n.slice(1))); li.appendChild(b); li.appendChild(mk('em', null, m.fmt(it[1].v))); ul.appendChild(li); });
      b2.appendChild(ul); g2.appendChild(b2);
    });

    var s3 = X.sec(a, 'Por onde explorar?', null), cards = mk('div', 'g2 cards-isca'); s3.appendChild(cards);
    var C = L.clubs(y, R), topC = C.slice().sort(function (u, v) { return v.pm - u.pm; })[0], G = L.ibf(y), gt = G.length ? G.slice().sort(function (u, v) { return u.rk - v.rk; })[0] : null;
    var uf = Object.keys(byU).map(function (u) { var z = L.agg(byU[u]); z.u = u; return z; }).sort(function (u, v) { return v.pub - u.pub; })[0];
    var byE = L.groupBy(all, function (g) { return g.e; }), es = Object.keys(byE).map(function (n) { var z = L.agg(byE[n]); z.n = n; return z; }).filter(function (z) { return z.j >= 3; }).sort(function (u, v) { return v.oc - u.oc; })[0];
    [['Campeonato', 'campeonato.html', 'Rodada a rodada, quando cada casa encheu e como o dia e o horário mexem com o público.', 'Maior ticket: ' + F.brl(Math.max.apply(null, all.map(function (x) { return x.tk; })))],
     ['Regiões e estados', 'estados.html', 'Mapas, fluxo do dinheiro e quem lota mais.', (L.UFN[uf.u] || uf.u) + ' tem ' + F.pct(uf.pub / q.pub * 100) + ' do público'],
     ['Estádios', 'estadios.html', 'Capacidade, ocupação e regularidade de cada casa.', es ? es.n + ' é o mais cheio (' + F.pct(es.oc) + ')' : ''],
     ['Clubes', 'clubes.html', 'Um clube por vez, ano a ano e comparado com outro.', L.nm(topC.s) + ' lidera: ' + F.int(topC.pm) + ' por jogo'],
     ['Índice GATE', 'gate.html', 'Quem eleva a bilheteria do adversário quando visita.', gt ? L.nm(gt.s) + ' tem GATE ' + F.d1(gt.ibf) : ''],
     ['Dinheiro', 'financeiro.html', 'Renda por ponto, despesa e resultado do borderô.', 'Renda total: ' + F.brlc(q.renda)]].forEach(function (c) {
      var d = mk('a', 'bx2 isca'); d.href = c[1]; d.appendChild(mk('h3', null, c[0])); d.appendChild(mk('p', null, c[2])); if (c[3]) d.appendChild(mk('b', null, c[3])); cards.appendChild(d); });
  };
})();
