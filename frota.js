/* Painel da frota: junta os arquivos de fechamento que os motoristas mandam.
   Tudo é feito neste aparelho. Nenhum dado sai daqui (a página nem tem permissão para falar com a internet). */
(function(){
  'use strict';
  var FECH = {};   /* chave motorista|placa|mês: reabrir o mesmo mês troca, não soma duas vezes */
  function $(s){ return document.querySelector(s); }
  function brl(v){ return (v < 0 ? '− ' : '') + 'R$ ' + Math.abs(v).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function num(t){ var n = parseFloat(String(t || '').replace(/^'/, '').replace(/\./g, '').replace(',', '.')); return isFinite(n) ? n : 0; }
  function el(nome, txt, cls){ var e = document.createElement(nome); if (txt != null) e.textContent = txt; if (cls) e.className = cls; return e; }
  /* CSV com ponto e vírgula e aspas */
  function lerCsv(t){
    var linhas = [], lin = [], c = '', asp = false, i, ch; t = t.replace(/^\ufeff/, '');
    for (i = 0; i < t.length; i++){ ch = t[i];
      if (asp){ if (ch === '"'){ if (t[i + 1] === '"'){ c += '"'; i++; } else asp = false; } else c += ch; }
      else if (ch === '"') asp = true;
      else if (ch === ';'){ lin.push(c); c = ''; }
      else if (ch === '\n'){ lin.push(c.replace(/\r$/, '')); linhas.push(lin); lin = []; c = ''; }
      else c += ch; }
    lin.push(c.replace(/\r$/, '')); if (lin.length > 1 || lin[0]) linhas.push(lin);
    return linhas;
  }
  function tira(t){ return String(t || '').replace(/^'(?=[=+\-@\t\r])/, '').slice(0, 80); }
  function fechamento(texto){
    var l = lerCsv(texto), c = l[0] || [];
    if (c[0] !== 'Boleia fechamento' || !/^\d{4}$/.test(c[5]) || !/^(0[1-9]|1[0-2])$/.test(c[6])) return null;
    var f = { nome:tira(c[2]), placa:tira(c[3]).toUpperCase(), modelo:tira(c[4]), mes:c[5] + '-' + c[6], fretes:0, gastos:0, diesel:0, semNota:0, viagens:0, km:0 }, kms = [];
    l.slice(2).forEach(function(r){
      var v = Math.abs(num(r[3]));
      if (r[1] === 'frete'){ f.fretes += v; f.viagens++; }
      else if (r[1] === 'gasto'){ f.gastos += v; if (r[2] === 'diesel') f.diesel += v; if (r[7] !== 'sim') f.semNota += v; if (num(r[9]) > 0) kms.push(num(r[9])); }
    });
    if (kms.length > 1) f.km = Math.max.apply(null, kms) - Math.min.apply(null, kms);
    f.titulo = [f.nome, f.placa].filter(Boolean).join(', ') || 'Sem nome';
    return f;
  }
  function meses(){ var m = {}; Object.keys(FECH).forEach(function(k){ m[FECH[k].mes] = 1; }); return Object.keys(m).sort().reverse(); }
  function nomeMes(m){ return m.slice(5) + '/' + m.slice(0, 4); }
  function lista(){ var q = $('#fr-mes').value; return Object.keys(FECH).map(function(k){ return FECH[k]; }).filter(function(f){ return q === 'todos' || f.mes === q; }).sort(function(a, b){ return (b.fretes - b.gastos) - (a.fretes - a.gastos); }); }
  function mostrar(){
    var sel = $('#fr-mes'), antes = sel.value, ms = meses();
    sel.textContent = ''; ms.forEach(function(m){ var o = el('option', nomeMes(m)); o.value = m; sel.appendChild(o); });
    var t = el('option', 'Todos os meses'); t.value = 'todos'; sel.appendChild(t);
    sel.value = antes && (antes === 'todos' || ms.indexOf(antes) >= 0) ? antes : (ms[0] || 'todos');
    desenhar();
  }
  function desenhar(){
    var l = lista(), s = { f:0, g:0, sn:0 }, corpo = $('#fr-lista'); corpo.textContent = '';
    l.forEach(function(f){
      s.f += f.fretes; s.g += f.gastos; s.sn += f.semNota; var sobra = f.fretes - f.gastos;
      var li = el('li', null, 'fr-item'); li.appendChild(el('h3', f.titulo)); li.appendChild(el('p', (f.modelo ? f.modelo + ' · ' : '') + nomeMes(f.mes) + ' · ' + f.viagens + (f.viagens === 1 ? ' frete' : ' fretes'), 'fr-sub'));
      var d = el('dl'); [['Sobrou', brl(sobra), sobra < 0 ? 'ruim' : 'bom'], ['Fretes', brl(f.fretes)], ['Gastos', brl(f.gastos)], ['Diesel', brl(f.diesel)], ['Gastos por km', f.km > 0 ? brl(f.gastos / f.km) : 'falta anotar o KM'], ['Sem nota', brl(f.semNota)]].forEach(function(p){
        var x = el('div'); x.appendChild(el('dt', p[0])); x.appendChild(el('dd', p[1], p[2])); d.appendChild(x); });
      li.appendChild(d); corpo.appendChild(li);
    });
    $('#fr-total').textContent = brl(s.f - s.g); $('#fr-fretes').textContent = brl(s.f); $('#fr-gastos').textContent = brl(s.g); $('#fr-semnota').textContent = brl(s.sn);
    $('#fr-resultado').hidden = !Object.keys(FECH).length;
  }
  function abrir(arquivos, fim){
    var fs = Array.prototype.slice.call(arquivos || []), ruins = [], bons = 0;
    Promise.all(fs.map(function(a){
      if (a.size > 5e6){ ruins.push(a.name); return null; }
      return new Promise(function(ok){ var r = new FileReader(); r.onload = function(){ ok(String(r.result)); }; r.onerror = function(){ ok(''); }; r.readAsText(a, 'utf-8'); }).then(function(t){
        var f = fechamento(t); if (!f){ ruins.push(a.name); return; }
        FECH[f.nome + '|' + f.placa + '|' + f.mes] = f; bons++;
      });
    })).then(function(){
      $('#fr-aviso').textContent = (bons ? bons + (bons === 1 ? ' fechamento aberto.' : ' fechamentos abertos.') : '') + (ruins.length ? ' Não é um fechamento do Boleia: ' + ruins.join(', ') + '.' : '');
      mostrar();
    });
  }
  function planilha(){
    var l = [['Motorista', 'Placa', 'Modelo', 'Mês', 'Fretes', 'Gastos', 'Sobrou', 'Diesel', 'KM rodados', 'Gastos sem nota']];
    function n(v){ return v.toFixed(2).replace('.', ','); }
    lista().forEach(function(f){ l.push([f.nome, f.placa, f.modelo, nomeMes(f.mes), n(f.fretes), n(f.gastos), n(f.fretes - f.gastos), n(f.diesel), String(f.km), n(f.semNota)]); });
    var csv = '\ufeff' + l.map(function(r){ return r.map(function(c, i){ if (i < 3 && /^[=+\-@\t\r]/.test(c)) c = "'" + c; return /[";\r\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(';'); }).join('\r\n');
    var a = el('a'), u = URL.createObjectURL(new Blob([csv], { type:'text/csv' })); a.href = u; a.download = 'frota-boleia.csv'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(u); }, 5000);
  }
  $('#fr-escolher').addEventListener('click', function(){ $('#fr-arq').click(); });
  $('#fr-arq').addEventListener('change', function(){ abrir(this.files); this.value = ''; });
  $('#fr-mes').addEventListener('change', desenhar);
  $('#fr-planilha').addEventListener('click', planilha);
  $('#fr-imprimir').addEventListener('click', function(){ window.print(); });
})();
