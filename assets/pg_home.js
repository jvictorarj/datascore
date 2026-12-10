/* Data Score — Início: síntese do site. */
(function () {
  'use strict';
  var L = window.L, PG = window.PG, X = PG && PG.X; if (!L || !PG || !X) return;
  var F = L.F, mk = L.mk;
  function link(p, href, txt) { var a = mk('a', null, txt); a.href = href; p.appendChild(a); return a; }
  PG.P.home = function () {
    var y = L.year(), a = X.app(), all = L.pubGames(y); X.upd(y);
    if (!all.length) { a.appendChild(mk('div', 'empty2', 'Esta temporada ainda não tem dados na base.')); return; }
    var R = X.scopeR(y), p = X.prevYear(y), Rp = p ? Math.min(R, X.scopeR(p)) : null, q = L.agg(all);
    var cur = p ? L.agg(L.pubGames(y, Rp)) : null, pr = p ? L.agg(L.pubGames(p, Rp)) : null, vp = p ? ' vs ' + p + ' (até a R' + Rp + ')' : '';
    var s1 = X.sec(a, 'Quanto o torcedor brasileiro leva ao estádio?', 'Todos os jogos da Série A com público e renda divulgados. A variação compara com ' + (p || 'a temporada anterior') + ' até a mesma rodada. Renda em valores da época.');
    X.cardGroups(s1, [{ t: 'Série A ' + y, c: [['Público presente', F.compact(q.pub), p ? X.delta(cur.pub, pr.pub) : null, vp], ['Ocupação média', F.pct(q.oc), p ? X.delta(cur.oc, pr.oc, 'pp') : null, vp], ['Renda de bilheteria', F.brlc(q.renda), p ? X.delta(cur.renda, pr.renda) : null, vp], ['Ticket médio', F.brl(q.tk), p ? X.delta(cur.tk, pr.tk) : null, vp]] }]);
    X.progress(s1, y);

    var s2 = X.sec(a, 'Quais foram os maiores jogos?', 'Os três maiores da temporada em cada indicador.', true), g = mk('div', 'tops3'); s2.appendChild(g);
    [['Maiores públicos', function (x) { return x.pub; }, function (x) { return F.int(x.pub); }], ['Maiores rendas', function (x) { return x.renda; }, function (x) { return F.brlc(x.renda); }], ['Maiores ocupações', function (x) { return x.pub / x.cap; }, function (x) { return F.pct(x.pub / x.cap * 100); }]].forEach(function (t) {
      var b = mk('div', 'bx2'); b.appendChild(mk('h3', null, t[0])); var ol = mk('ol', 'top3l');
      all.slice().sort(function (u, v) { return t[1](v) - t[1](u); }).slice(0, 3).forEach(function (x) { var li = mk('li'), n = mk('span', 'cn'); n.appendChild(L.dot(x.h)); n.appendChild(document.createTextNode(L.nm(x.h) + ' × ' + L.nm(x.a))); li.appendChild(n); li.appendChild(mk('b', null, t[2](x))); li.appendChild(mk('small', null, x.e + ' · R' + x.rod)); ol.appendChild(li); });
      b.appendChild(ol); g.appendChild(b); });

    var s3 = X.sec(a, 'Por onde explorar?', null), cards = mk('div', 'g2 cards-isca'); s3.appendChild(cards);
    var C = L.clubs(y, R), topC = C.slice().sort(function (u, v) { return v.pm - u.pm; })[0], G = L.ibf(y), gt = G.length ? G.slice().sort(function (u, v) { return u.rk - v.rk; })[0] : null;
    var byU = L.groupBy(all, function (x) { return x.uf; }), uf = Object.keys(byU).map(function (u) { var z = L.agg(byU[u]); z.u = u; return z; }).sort(function (u, v) { return v.pub - u.pub; })[0];
    var byE = L.groupBy(all, function (x) { return x.e; }), es = Object.keys(byE).map(function (n) { var z = L.agg(byE[n]); z.n = n; return z; }).filter(function (z) { return z.j >= 3; }).sort(function (u, v) { return v.oc - u.oc; })[0];
    [['Campeonato', 'campeonato.html', 'Rodada a rodada, quando cada casa encheu e como o dia e o horário mexem com o público.', 'Maior ticket: ' + F.brl(Math.max.apply(null, all.map(function (x) { return x.tk; })))],
     ['Regiões e estados', 'estados.html', 'Mapas, fluxo do dinheiro e quem lota mais.', (L.UFN[uf.u] || uf.u) + ' tem ' + F.pct(uf.pub / q.pub * 100) + ' do público'],
     ['Estádios', 'estadios.html', 'Capacidade, ocupação e regularidade de cada casa.', es ? es.n + ' é o mais cheio (' + F.pct(es.oc) + ')' : ''],
     ['Clubes', 'clubes.html', 'Um clube por vez, ano a ano e comparado com outro.', L.nm(topC.s) + ' lidera: ' + F.int(topC.pm) + ' por jogo'],
     ['Índice GATE', 'gate.html', 'Quem eleva a bilheteria do adversário quando visita.', gt ? L.nm(gt.s) + ' tem GATE ' + F.d1(gt.ibf) : ''],
     ['Dinheiro', 'financeiro.html', 'Renda por ponto, despesa e resultado do borderô.', 'Renda total: ' + F.brlc(q.renda)]].forEach(function (c) {
      var d = mk('a', 'bx2 isca'); d.href = c[1]; d.appendChild(mk('h3', null, c[0])); d.appendChild(mk('p', null, c[2])); if (c[3]) d.appendChild(mk('b', null, c[3])); cards.appendChild(d); });
  };
})();
