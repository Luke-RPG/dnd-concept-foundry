import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { iconeDoItem, slugIcone, chaveProntaDe } from '../.local-tests/compiled/engine/items/icon-rule.js';

const mapa = JSON.parse(readFileSync(new URL('../assets/icones/mapa.json', import.meta.url), 'utf8'));
const item = (name, gear, img = 'icons/svg/item-bag.svg') => ({ name, img, system: { category: 'equipment', gear } });

test('moldura por tipo: simples couro, marcial metal, exótica e mágica ouro', () => {
  assert.equal(iconeDoItem(item('Adaga', { kind: 'weapon', weaponClass: 'simple' }), mapa).moldura, 'couro');
  assert.equal(iconeDoItem(item('Espada Longa', { kind: 'weapon', weaponClass: 'martial' }), mapa).moldura, 'metal');
  assert.equal(iconeDoItem(item('Katana', { kind: 'weapon', weaponClass: 'exotic' }), mapa).moldura, 'ouro');
  const magica = iconeDoItem(item('Espada Longa Feral', { kind: 'weapon', weaponClass: 'martial', rarity: 'rare' }), mapa);
  assert.equal(magica.moldura, 'ouro');
  assert.equal(magica.src, 'systems/dnd-concept/assets/icones/armas/espada-longa.webp');
});

test('respeita imagem escolhida e itens sem regra ou sem ícone', () => {
  assert.equal(iconeDoItem(item('Adaga', { kind: 'weapon', weaponClass: 'simple' }, 'assets/minha.png'), mapa), null);
  assert.equal(iconeDoItem(item('Poção de Cura', { kind: 'consumable' }), mapa), null);
  assert.equal(iconeDoItem(item('Arma Inexistente', { kind: 'weapon', weaponClass: 'simple' }), mapa), null);
  assert.equal(iconeDoItem(item('Adaga', { kind: 'weapon' }), null), null);
});

test('armadura e escudo: metal se tiver metal, senão couro (sem desenho no mapa → null)', () => {
  const t = { armaduras: { 'cota-de-malha': 'cota-de-malha' } };
  assert.equal(iconeDoItem(item('Cota de Malha', { kind: 'armor', metal: true }), t).moldura, 'metal');
  assert.equal(iconeDoItem(item('Cota de Malha', { kind: 'armor', metal: false }), t).moldura, 'couro');
  assert.equal(iconeDoItem(item('Armadura Inexistente', { kind: 'armor', metal: true }), mapa), null);
});

test('variante mágica de armadura e escudo segue o metal do desenho-base', () => {
  const m = (nome, kind, rarity) => iconeDoItem(item(nome, { kind, metal: false, rarity }), mapa);
  assert.equal(m('Escudo da Cura', 'shield', 'uncommon').moldura, 'metal');
  assert.equal(m('Armadura Acolchoada da Coragem', 'armor', 'uncommon').moldura, 'couro');
  assert.equal(m('Peitoral de Aço da Liderança', 'armor', 'veryRare').src, 'systems/dnd-concept/assets/icones/armaduras/peitoral-de-aco.webp');
});

test('mapa.json: todo arquivo citado existe e o slug ignora acentos', () => {
  assert.equal(slugIcone('Maça-Estrela da Eucaristia'), 'maca-estrela-da-eucaristia');
  for (const pasta of ['armaduras', 'escudos']) for (const arq of new Set(Object.values(mapa[pasta]))) assert(existsSync(new URL(`../assets/icones/${pasta}/${arq}.webp`, import.meta.url)), arq);
  for (const arq of new Set(Object.values(mapa.armas))) assert(existsSync(new URL(`../assets/icones/armas/${arq}.webp`, import.meta.url)), arq);
});

test('acessório: moldura pela raridade e numeral de evolução', () => {
  const t = { acessorios: { 'anel-arcano': 'anel-arcano', 'anel-arcano-ii': 'anel-arcano', 'bota-x-2': 'bota-x', 'x-i': 'x' } };
  const a = (nome, rarity) => iconeDoItem(item(nome, { kind: 'accessory', rarity }), t);
  assert.equal(a('Anel Arcano', '').moldura, 'couro');
  assert.equal(a('Anel Arcano', 'uncommon').moldura, 'couro');
  assert.equal(a('Anel Arcano', 'rare').moldura, 'metal');
  assert.equal(a('Anel Arcano', 'veryRare').moldura, 'ouro');
  assert.equal(a('Anel Arcano', 'legendary').moldura, 'ametista');
  assert.equal(a('Anel Arcano', 'rare').numero, undefined);
  assert.equal(a('Anel Arcano (II)', 'rare').numero, 'II');
  assert.equal(a('Bota X +2', 'rare').numero, '+2');
  assert.equal(a('Anel Arcano (II)', 'rare').src, 'systems/dnd-concept/assets/icones/acessorios/anel-arcano.webp');
});

test('mapa de acessórios: todo arquivo existe e todo item de acessório do catálogo tem desenho', () => {
  for (const arq of new Set(Object.values(mapa.acessorios))) assert(existsSync(new URL(`../assets/icones/acessorios/${arq}.webp`, import.meta.url)), arq);
  assert(Object.keys(mapa.acessorios).length >= 572);
});

test('magia: painel de vitral pelo nome, e todo arquivo do mapa existe', () => {
  const t = { magias: { 'bola-de-fogo': 'bola-de-fogo' } };
  const r = iconeDoItem({ name: 'Bola de Fogo', img: 'icons/svg/item-bag.svg', system: { category: 'spell' } }, t);
  assert.equal(r.src, 'systems/dnd-concept/assets/icones/magias/bola-de-fogo.webp');
  assert.equal(r.moldura, 'vitral');
  const d = iconeDoItem({ name: 'Bola de Fogo', img: '', system: { category: 'spell', spellData: { tradition: 'arcane' } } }, t);
  assert.equal(d.tradicao, 'arcane');
  assert.equal(iconeDoItem({ name: 'Magia Sem Desenho', img: '', system: { category: 'spell' } }, t), null);
  for (const arq of new Set(Object.values(mapa.magias))) assert(existsSync(new URL(`../assets/icones/magias/${arq}.webp`, import.meta.url)), arq);
  assert(Object.keys(mapa.magias).length >= 947);
});

test('talento: medalhão na cor do tipo, desenho da família e etiqueta do degrau', () => {
  const t = { talentos: { vitalidade: 'vitalidade', 'vitalidade-maior': 'vitalidade' }, talentosEtiqueta: { 'vitalidade-maior': 'Maior' } };
  const feat = (name, group) => ({ name, img: 'icons/svg/item-bag.svg', system: { category: 'feat', featData: { group } } });
  const base = iconeDoItem(feat('Vitalidade', 'general'), t);
  assert.equal(base.moldura, 'medalhao'); assert.equal(base.grupo, 'general'); assert.equal(base.numero, undefined);
  assert.equal(base.src, 'systems/dnd-concept/assets/icones/talentos/vitalidade.webp');
  const maior = iconeDoItem(feat('Vitalidade Maior', 'general'), t);
  assert.equal(maior.src, base.src); assert.equal(maior.numero, 'Maior');
  assert.equal(iconeDoItem(feat('Talento Inexistente', 'general'), t), null);
});

test('consumíveis, ferramentas e outros: moldura pelo preço em PO e plaquinha de numeral nas poções', () => {
  const eq = (name, kind, price) => iconeDoItem(item(name, { kind, price }), mapa);
  assert.equal(eq('Flecha comum', 'consumable', '1 PC').moldura, 'couro');          // moeda menor = couro
  assert.equal(eq('Fogo Alquímico', 'consumable', '20 PO').moldura, 'couro');
  assert.equal(eq('Kit de Disfarce', 'tool', '50 PO').moldura, 'couro');             // limite: 50 PO ainda é couro
  assert.equal(eq('Poção de Cura II', 'consumable', '60 PO').moldura, 'metal');
  assert.equal(eq('Poção de Erva Volta vida', 'consumable', '1.900 PO').moldura, 'ouro');
  assert.equal(eq('Adamante (armas)', 'other', '15.000 PO').moldura, 'ouro');
  const cura = eq('Poção de Cura III', 'consumable', '180 PO');
  assert.equal(cura.src, 'systems/dnd-concept/assets/icones/consumiveis/pocao-de-cura.webp'); assert.equal(cura.numero, 'III');
  assert.equal(eq('Poção de Cura I', 'consumable', '20 PO').src, cura.src);
  assert.equal(eq('Poção de Mana I', 'consumable', '60 PO').numero, 'I');
  assert.equal(eq('Antídoto', 'consumable', '50 PO').numero, undefined);
  // minério de arma e de armadura (mesmo material) dividem o desenho
  assert.equal(eq('Mithril (armas)', 'other', '4.000 PO').src, eq('Mithril (armaduras e escudos)', 'other', '4.000 PO').src);
});

test('mapa de consumíveis, ferramentas e outros: todo arquivo existe e todo item do catálogo tem desenho', () => {
  for (const pasta of ['consumiveis', 'ferramentas', 'outros']) for (const arq of new Set(Object.values(mapa[pasta]))) assert(existsSync(new URL(`../assets/icones/${pasta}/${arq}.webp`, import.meta.url)), pasta + '/' + arq);
  assert.equal(Object.keys(mapa.consumiveis).length, 120); assert.equal(Object.keys(mapa.ferramentas).length, 9); assert.equal(Object.keys(mapa.outros).length, 78);
});

test('habilidades: classe = hexágono com plaquinha do nível; raça = losango sem plaquinha', () => {
  const hab = (name, extra = {}, img = 'icons/svg/item-bag.svg') => ({ name, img, system: { category: 'feature', ...(extra.system ?? {}) }, ...(extra.flags ? { flags: extra.flags } : {}) });
  // pelo mapa: "Absorver Vida" só existe numa classe, sempre no mesmo nível (6)
  const av = iconeDoItem(hab('Absorver Vida'), mapa);
  assert.equal(av.moldura, 'hexagono'); assert.equal(av.numero, 'Nv 6'); assert.equal(av.src, 'systems/dnd-concept/assets/icones/habilidades/absorver-vida.webp');
  // a concessão gravada no item manda: origem e nível exatos
  assert.equal(iconeDoItem(hab('Absorver Vida', { flags: { 'dnd-concept': { grant: { id: 'classe.mistico.absorver-vida', level: 12 } } } }), mapa).numero, 'Nv 12');
  // habilidade que várias classes dão em níveis diferentes: sem concessão, sem plaquinha (não se chuta o nível)
  const bi = iconeDoItem(hab('Burlar Item'), mapa); assert.equal(bi.moldura, 'hexagono'); assert.equal(bi.numero, undefined);
  // raça: losango, nunca plaquinha (raça sempre concede no nível 1)
  const rc = iconeDoItem(hab('Adaptabilidade Solar'), mapa); assert.equal(rc.moldura, 'losango'); assert.equal(rc.numero, undefined);
  assert.equal(iconeDoItem(hab('Adaptabilidade Solar', { flags: { 'dnd-concept': { grant: { id: 'raca.humano.adaptabilidade-solar', level: 1 } } } }), mapa).numero, undefined);
  // a concessão vence o mapa também no sentido contrário (habilidade "ambas" dada por uma raça)
  assert.equal(iconeDoItem(hab('Resistência Mágica', { flags: { 'dnd-concept': { grant: { id: 'raca.x.resistencia-magica', level: 1 } } } }), mapa).moldura, 'losango');
  assert.equal(iconeDoItem(hab('Resistência Mágica', { flags: { 'dnd-concept': { grant: { id: 'classe.x.resistencia-magica', level: 2 } } } }), mapa).moldura, 'hexagono');
  // imagem escolhida pelo usuário e nome sem desenho são respeitados
  assert.equal(iconeDoItem(hab('Absorver Vida', {}, 'assets/minha.png'), mapa), null);
  assert.equal(iconeDoItem(hab('Habilidade Inexistente'), mapa), null);
});

test('mapa de habilidades: todo arquivo existe, há 607 desenhos e cada um tem origem', () => {
  const arqs = new Set(Object.values(mapa.habilidades));
  for (const arq of arqs) assert(existsSync(new URL(`../assets/icones/habilidades/${arq}.webp`, import.meta.url)), 'habilidades/' + arq);
  assert.equal(Object.keys(mapa.habilidades).length, 608); assert.equal(arqs.size, 607);   // 608 nomes: inclui a grafia corrigida «Especialização» ao lado de «Especializção»
  for (const arq of arqs) assert(['classe', 'raca', 'ambas'].includes(mapa.habilidadesInfo[arq]?.o), arq);
});

test('referências: domínio = arco, benefício de equipe = octógono, habilidade incomum = brasão; outros tipos ficam sem desenho', () => {
  const ref = (name, kind, img = 'icons/svg/item-bag.svg') => ({ name, img, system: { category: 'reference', refData: { kind } } });
  const d = iconeDoItem(ref('Domínio da Cura', 'domain'), mapa);
  assert.equal(d.moldura, 'arco'); assert.equal(d.src, 'systems/dnd-concept/assets/icones/referencias/dominio-da-cura.webp'); assert.equal(d.numero, undefined);
  assert.equal(iconeDoItem(ref('Apontar o Alvo', 'teamBenefit'), mapa).moldura, 'octogono');
  assert.equal(iconeDoItem(ref('Faro', 'ability'), mapa).moldura, 'brasao');
  // tipos sem estilo (divindade, sem tipo) e imagem escolhida pelo usuário
  for (const k of ['deity', '']) assert.equal(iconeDoItem(ref('Domínio da Cura', k), mapa), null);
  assert.equal(iconeDoItem(ref('Domínio da Cura', 'domain', 'assets/minha.png'), mapa), null);
  for (const k of ['constructor', 'toString', '__proto__']) assert.equal(iconeDoItem(ref('Domínio da Cura', k), mapa), null);   // tipo inesperado não vira moldura
  assert.equal(iconeDoItem(ref('Referência Inexistente', 'domain'), mapa), null);
});

test('mapa de referências: 210 desenhos (82 em vitral + 40 de condições (11 do HUD: vitais, coberturas e posturas) + 45 de perigos + 42 de runas + 1 de antecedente; as 19 de tendências e posições sociais ficam em referenciasLivres), todo arquivo existe', () => {
  const arqs = new Set(Object.values(mapa.referencias));
  for (const arq of arqs) assert(existsSync(new URL(`../assets/icones/referencias/${arq}.webp`, import.meta.url)), 'referencias/' + arq);
  for (const arq of new Set(Object.values(mapa.referenciasLivres))) assert(existsSync(new URL(`../assets/icones/referencias/${arq}.webp`, import.meta.url)), 'livre ' + arq); assert.equal(arqs.size, 210); for (const arq of arqs) assert(Object.keys(mapa.referencias).includes(arq), 'nome do desenho ' + arq);
});

test('condições: placa de ferro; séries (Exausto, Medo, Trauma) dividem o desenho e levam o numeral', () => {
  const cond = (name) => ({ name, img: 'icons/svg/item-bag.svg', system: { category: 'reference', refData: { kind: 'condition' } } });
  const c = iconeDoItem(cond('Cego'), mapa); assert.equal(c.moldura, 'placa'); assert.equal(c.src, 'systems/dnd-concept/assets/icones/referencias/cego.webp'); assert.equal(c.numero, undefined);
  const e3 = iconeDoItem(cond('Exausto III'), mapa), e6 = iconeDoItem(cond('Exausto VI'), mapa);
  assert.equal(e3.numero, 'III'); assert.equal(e6.numero, 'VI'); assert.equal(e3.src, e6.src);
  assert.equal(iconeDoItem(cond('Medo II (Abalado – compulsão mental)'), mapa).numero, 'II'); assert.equal(iconeDoItem(cond('Trauma III'), mapa).numero, 'III');
  assert.equal(iconeDoItem(cond('Intemperes Ambientais'), mapa).moldura, 'placa');   // nome sem acento no mundo
});

test('perigos: pergaminho chanfrado; aro pelo tipo (veneno/doença)', () => {
  const per = (name, hazardType) => ({ name, img: 'icons/svg/item-bag.svg', system: { category: 'reference', refData: { kind: 'hazard', hazardType } } });
  const v = iconeDoItem(per('Veneno de Aranha', 'poison'), mapa), d = iconeDoItem(per('Lepra', 'disease'), mapa);
  assert.equal(v.moldura, 'pergaminho'); assert.equal(v.tradicao, 'poison'); assert.equal(d.tradicao, 'disease');
  assert.equal(v.src, 'systems/dnd-concept/assets/icones/referencias/veneno-de-aranha.webp');
});

test('propriedades: runa em pedra redonda; aro pelo alvo (arma/armadura); Impactante leva numeral; Refinação divide o desenho', () => {
  const pro = (name, propertyTarget) => ({ name, img: 'icons/svg/item-bag.svg', system: { category: 'reference', refData: { kind: 'property', propertyTarget } } });
  const f = iconeDoItem(pro('Flamejante', 'weapon'), mapa), r = iconeDoItem(pro('Reflexão', 'armorShield'), mapa);
  assert.equal(f.moldura, 'runa'); assert.equal(f.tradicao, 'weapon'); assert.equal(f.src, 'systems/dnd-concept/assets/icones/referencias/flamejante.webp'); assert.equal(f.numero, undefined);
  assert.equal(r.tradicao, 'armorShield');
  const i1 = iconeDoItem(pro('Impactante Menor', 'weapon'), mapa), i3 = iconeDoItem(pro('Impactante Superior', 'weapon'), mapa);
  assert.equal(i1.numero, 'I'); assert.equal(i3.numero, 'III'); assert.equal(i1.src, i3.src);
  assert.equal(iconeDoItem(pro('Refinação +1 á +5', 'weapon'), mapa).src, iconeDoItem(pro('Refinação +1 á +5', 'armorShield'), mapa).src);
  assert.equal(iconeDoItem(pro('Propriedade Inexistente', 'weapon'), mapa), null);
});

test('antecedentes: uma imagem só (livro aberto) em moldura de couro, qualquer nome', () => {
  const bg = (name) => ({ name, img: 'icons/svg/item-bag.svg', system: { category: 'reference', refData: { kind: 'background' } } });
  const a = iconeDoItem(bg('Acólito'), mapa), b = iconeDoItem(bg('Qualquer Outro'), mapa);
  assert.equal(a.moldura, 'couro'); assert.equal(a.src, b.src); assert.equal(a.src, 'systems/dnd-concept/assets/icones/referencias/antecedente.webp');
  assert.equal(iconeDoItem(bg('Acólito'), {}), null);   // sem tabela, sem desenho
});

test('tendências e posições sociais (sem tipo): um desenho para cada item, nome na plaquinha, sigla nas listas', () => {
  const sem = (name) => ({ name, img: 'icons/svg/item-bag.svg', system: { category: 'reference', refData: { kind: '' } } });
  const t = iconeDoItem(sem('Caótico e Bom (CB) — Rebelde'), mapa), n = iconeDoItem(sem('Neutro (N) — Indeciso'), mapa);
  assert.equal(t.moldura, 'couro'); assert.equal(t.numero, 'Rebelde'); assert.equal(t.curto, 'CB'); assert.equal(n.curto, 'N'); assert.equal(t.src, 'systems/dnd-concept/assets/icones/referencias/caotico-e-bom-cb-rebelde.webp'); assert.notEqual(t.src, n.src);   // um desenho para cada item
  const p = iconeDoItem(sem('Artista/Prestador de Serviço'), mapa), m = iconeDoItem(sem('Monarca'), mapa);
  assert.equal(p.numero, 'Artista'); assert.equal(m.numero, 'Monarca'); assert.equal(m.src, 'systems/dnd-concept/assets/icones/referencias/monarca.webp'); assert.notEqual(p.src, m.src);
  assert.equal(iconeDoItem(sem('Domínio da Cura'), mapa), null);   // nome de outro tipo não pega desenho sem tipo
  assert.equal(iconeDoItem(sem('constructor'), mapa), null);
  assert.equal(iconeDoItem({ name: 'Monarca', system: { category: 'reference' } }, mapa)?.numero, 'Monarca');   // sem refData também
});

test('antecedente e posição social de criação (categorias próprias) usam o mesmo livro e a mesma plaquinha das referências', () => {
  const bg = { name: 'Artesão', img: 'icons/svg/item-bag.svg', system: { category: 'background' } }, soc = { name: 'Monarca', img: 'icons/svg/item-bag.svg', system: { category: 'social' } };
  const b = iconeDoItem(bg, mapa), s = iconeDoItem(soc, mapa);
  assert.equal(b.moldura, 'couro'); assert.equal(b.src, 'systems/dnd-concept/assets/icones/referencias/antecedente.webp');
  assert.equal(s.numero, 'Monarca'); assert.equal(s.src, 'systems/dnd-concept/assets/icones/referencias/monarca.webp');
  assert.equal(iconeDoItem({ name: 'Desconhecido', system: { category: 'social' } }, mapa), null);
});

test('idiomas (corda) e subtipos (esmalte): uma imagem só para todos, arquivos existem; imagem escolhida pelo usuário é respeitada', () => {
  const idioma = (nome, img) => iconeDoItem({ name: nome, ...(img ? { img } : { img: 'icons/svg/item-bag.svg' }), system: { category: 'language' } }, mapa);
  const subtipo = (nome, img) => iconeDoItem({ name: nome, img: img ?? 'icons/svg/item-bag.svg', system: { category: 'subtype' } }, mapa);
  const a = idioma('Elarin'), b = idioma('Anão comum');
  assert.equal(a.moldura, 'corda'); assert.equal(a.src, b.src); assert.equal(a.src, 'systems/dnd-concept/assets/icones/referencias/idiomas.webp');
  const c = subtipo('Dragão'), d = subtipo('Humanoide (elfo)');
  assert.equal(c.moldura, 'esmalte'); assert.equal(c.src, d.src); assert.equal(c.src, 'systems/dnd-concept/assets/icones/referencias/subtipos.webp');
  for (const arq of Object.values(mapa.referenciasGenericas)) assert(existsSync(new URL(`../assets/icones/referencias/${arq}.webp`, import.meta.url)), 'genérico ' + arq);
  assert.equal(idioma('Elarin', 'minha/imagem.webp'), null); assert.equal(subtipo('Dragão', 'minha/imagem.webp'), null);
  assert.equal(iconeDoItem({ name: 'Elarin', img: 'icons/svg/item-bag.svg', system: { category: 'language' } }, null), null);
});

test('0.75.4: escolha entre parênteses herda o desenho do item-pai (talento, habilidade, magia); golpe desarmado e arma natural têm desenho', () => {
  const hab = (nome) => iconeDoItem({ name: nome, img: 'icons/svg/item-bag.svg', system: { category: 'feature' } }, mapa);
  const pai = hab('Especialização'), filho = hab('Especialização (Abjuração)'), antigo = hab('Especializção (Abjuração)');
  assert(pai && filho && antigo, 'especialização com e sem escolha, e com a grafia antiga'); assert.equal(filho.src, pai.src); assert.equal(antigo.src, pai.src);
  assert.equal(slugIcone('Especialização'), 'especializacao');
  for (const arq of ['especializacao']) assert(existsSync(new URL(`../assets/icones/habilidades/${arq}.webp`, import.meta.url)));
  const golpe = iconeDoItem(item('Golpe Desarmado', { kind: 'weapon', weaponClass: 'simple', group: 'Golpe desarmado' }), mapa);
  assert.equal(golpe.moldura, 'couro'); assert.equal(golpe.src, 'systems/dnd-concept/assets/icones/armas/golpe-desarmado.webp');
  const natural = iconeDoItem(item('Garras (natural)', { kind: 'weapon', weaponClass: 'simple', group: 'Arma natural' }), mapa);
  assert.equal(natural.src, 'systems/dnd-concept/assets/icones/armas/arma-natural.webp');
  for (const f of ['golpe-desarmado', 'arma-natural']) assert(existsSync(new URL(`../assets/icones/armas/${f}.webp`, import.meta.url)));
});

test("imagens prontas (moldura assada): índice e arquivos batem, chave estável", async () => {
  const indice = JSON.parse(readFileSync(new URL("../assets/icones/prontas/_indice.json", import.meta.url), "utf8"));
  const arquivos = readdirSync(new URL("../assets/icones/prontas/", import.meta.url)).filter((f) => f.endsWith(".webp")).map((f) => f.slice(0, -5)).sort();
  assert.deepEqual([...indice].sort(), arquivos);
  assert.equal(new Set(indice).size, indice.length);
  assert.equal(chaveProntaDe({ src: "systems/dnd-concept/assets/icones/armas/adaga.webp", moldura: "couro" }), "armas-adaga__couro");
  assert.equal(chaveProntaDe({ src: "systems/dnd-concept/assets/icones/acessorios/manual-da-forca.webp", moldura: "ouro", numero: "+1" }), "acessorios-manual-da-forca__ouro__np1");
  assert.ok(indice.includes("armas-adaga__couro"));
});
