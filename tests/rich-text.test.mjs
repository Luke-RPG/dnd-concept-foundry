import assert from 'node:assert/strict';import {test} from 'node:test';
import {renderRichText,itemLink,keyLink,resolveKeyLinks} from '../.local-tests/compiled/engine/content/rich-text.js';
test('ADR-054 HTML digitado é escapado; nada de script vira marca',()=>{
  const h=renderRichText('<script>alert(1)</script> & "x"');assert.ok(!h.includes('<script'));assert.match(h,/&lt;script&gt;/);assert.match(h,/&amp;/);});
test('ADR-054 parágrafos, título, lista, negrito e quebra simples',()=>{
  const h=renderRichText('## Poderes\n\nTexto **forte**\nsegunda linha\n\n- um\n- dois');
  assert.equal(h,'<h3>Poderes</h3><p>Texto <strong>forte</strong><br>segunda linha</p><ul><li>um</li><li>dois</li></ul>');});
test('ADR-054 tabela com cabeçalho; linha separadora é ignorada',()=>{
  const h=renderRichText('| Nível | BBA |\n|---|---|\n| 1 | +1 |\n| 2 | +1 |');
  assert.equal(h,'<table><thead><tr><th>Nível</th><th>BBA</th></tr></thead><tbody><tr><td>1</td><td>+1</td></tr><tr><td>2</td><td>+1</td></tr></tbody></table>');});
test('ADR-054 link só vale com id de 16 caracteres; rótulo é escapado',()=>{
  const id='abcdEFGH12345678';const ok=renderRichText(itemLink(id,'Poder Celeste'));assert.match(ok,/@UUID\[Item\.abcdEFGH12345678\]\{Poder Celeste\}/);
  const bad=renderRichText('@UUID[Item.curto]{x} @UUID[Item.'+id+']{<b>}');assert.ok(!bad.includes('<b>'));assert.match(bad,/&lt;b&gt;/);
  assert.match(renderRichText('@UUID[Compendium.a.b.Item.'+id+']{C}'),/@UUID\[Compendium\.a\.b\.Item\./);});
test('ADR-054 itemLink limpa caracteres que quebram o link',()=>{assert.equal(itemLink('abcdEFGH12345678','A{b}[c]'),'@UUID[Item.abcdEFGH12345678]{A b  c}');});

test('ADR-054 link por chave vira link do mundo; chave sem ficha vira só o nome',()=>{
  const t='Veja '+keyLink('raca.celeste.poder-celeste','Poder Celeste')+' e @ficha[raca.x.nada]{Nada}.';
  assert.equal(resolveKeyLinks(t,k=>k==='raca.celeste.poder-celeste'?'ABCDEFGH12345678':undefined),'Veja @UUID[Item.ABCDEFGH12345678]{Poder Celeste} e Nada.');});
