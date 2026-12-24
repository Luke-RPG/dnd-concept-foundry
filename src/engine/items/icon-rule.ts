/** 0.75.0 (visual) — idiomas = uma imagem só em aro de corda trançada; subtipos = uma imagem só em aro de esmalte azul com pérolas. 0.74.1 (visual) — tendências e posições sociais (referências sem tipo): um desenho para cada grupo, com o nome numa plaquinha dourada (siglas nas listas pequenas). 0.74.0 (visual) — propriedades mágicas = runa em pedra redonda irregular (aro cobre = arma, aço = armadura/escudo; Impactante I–III com numeral); antecedentes = um livro aberto só, em moldura de couro. 0.73.1 (visual) — revisão: tipo de referência inesperado (ex.: "constructor") não vira moldura. 0.73.0 (visual) — condições (placa de ferro vermelha, numeral nas séries) e perigos (pergaminho chanfrado: aro verde = veneno, roxo = doença). 0.72.0 (visual) — referências em vitral: domínio = arco gótico (dourado), benefício de equipe = octógono (turquesa), habilidade incomum = brasão (laranja). 0.71.0 (visual) — habilidades de classe (hexágono dourado + plaquinha do nível) e de raça (losango ametista, sem plaquinha). 0.68.1 (visual) — regra pura de ícone e moldura de itens (sem Foundry). Decisão de Lucas, 22/12/2026. */
export type Moldura = "couro" | "metal" | "ouro" | "ametista" | "vitral" | "medalhao" | "hexagono" | "losango" | "arco" | "octogono" | "brasao" | "placa" | "pergaminho" | "runa" | "corda" | "esmalte";
export interface IconeResolvido { src: string; moldura: Moldura; numero?: string; curto?: string; tradicao?: string; grupo?: string }
export interface ItemIcone { name?: string; img?: string; flags?: { "dnd-concept"?: { grant?: { id?: string; level?: number } } }; system?: { refData?: { abilitySource?: string; level?: number | null; kind?: string; hazardType?: string; propertyTarget?: string }; category?: string; spellData?: { tradition?: string }; featData?: { group?: string }; gear?: { kind?: string; weaponClass?: string; metal?: boolean; rarity?: string; price?: string; group?: string } } }
export type TabelaIcones = Record<string, Record<string, string | boolean | { o?: string; n?: number }>>;

/** Numeral de evolução na plaquinha: (II) → II, (tipo III) → III, (3° círculo) → 3, +2 → +2. */
export function numeroDoNome(nome: string): string {
  let m: RegExpMatchArray | null;
  if ((m = nome.match(/\((?:tipo )?(I|II|III|IV|V|VI|VII|VIII|IX|X)\)$/))) return m[1]!;
  if ((m = nome.match(/\((\d+)° círculo\)$/))) return m[1]!;
  if ((m = nome.match(/\+(\d+)$/))) return `+${m[1]}`;
  return "";
}
/** Numeral romano no fim do nome (Poção de Cura II → II). Só para consumíveis, onde a família evolutiva usa o mesmo desenho. */
export const numeroFinal = (nome: string): string => nome.match(/\s(I|II|III|IV|V)$/)?.[1] ?? "";
/** Preço em PO ("1.500 PO" → 1500); moeda menor (PP, PC) ou texto livre = 0. */
export function precoEmPO(preco: string | undefined): number {
  const m = (preco ?? "").trim().match(/^(\d[\d.]*)\s*PO$/i);
  return m ? Number(m[1]!.replace(/\./g, "")) : 0;
}
/** Consumíveis, ferramentas e outros não têm raridade no catálogo: a moldura segue o preço (até 50 PO couro, 51–999 metal, 1000 ou mais ouro). */
export const molduraPorPreco = (preco: string | undefined): Moldura => { const po = precoEmPO(preco); return po >= 1000 ? "ouro" : po > 50 ? "metal" : "couro"; };
const FORMA_REFERENCIA: Record<string, Moldura> = { domain: "arco", teamBenefit: "octogono", ability: "brasao", condition: "placa", hazard: "pergaminho", property: "runa" };
const RARIDADE: Record<string, Moldura> = { uncommon: "couro", rare: "metal", veryRare: "ouro", legendary: "ametista" };

export const BASE_ICONES = "systems/dnd-concept/assets/icones/";
export const slugIcone = (n: string): string => n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** Slug com desenho: se o nome inteiro não tem, tenta sem o complemento entre parênteses no fim (escolha ou variante): «Especialização (Abjuração)» herda o desenho de «Especialização». */
export function slugComDesenho(secao: Record<string, unknown> | undefined, nome: string): string {
  const s = slugIcone(nome);
  if (secao && typeof secao[s] === "string") return s;
  const base = slugIcone(nome.replace(/\s*\([^)]*\)\s*$/, ""));
  return secao && base && typeof secao[base] === "string" ? base : s;
}

/** Nome do arquivo da imagem já com a moldura assada (assets/icones/prontas/<chave>.webp): desenho + moldura + grupo + tradição + numeral. A mesma função monta a lista (scripts/icones/montar-combinacoes.mjs) e escolhe o arquivo na exibição. */
export function chaveProntaDe(r: { src: string; moldura: string; grupo?: string; tradicao?: string; numero?: string; curto?: string }): string {
  const t = (x: string): string => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\+/g, "p").replace(/\u2212/g, "m").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const base = r.src.replace(/^.*assets\/icones\//, "").replace(/\.webp$/, "").replace(/\//g, "-");
  return [base, r.moldura, r.grupo?.toLowerCase(), r.tradicao?.toLowerCase(), r.numero ? "n" + t(r.numero) : "", (r.curto ?? r.numero?.match(/^Nv (\d+)$/)?.[1]) ? "c" + t(r.curto ?? r.numero!.match(/^Nv (\d+)$/)![1]!) : ""].filter(Boolean).join("__");
}

/**
 * Arma simples = couro; marcial = metal; exótica ou mágica (com raridade) = ouro.
 * Acessório: pela raridade — incomum couro, rara metal, muito rara ouro, lendária ametista (comum = couro); com numeral de evolução quando houver.
 * Magia: painel de vitral quadrado (já pintado no desenho, cor por tradição: arcana azul, divina dourada, silvestre verde, sombria roxa).
 * Talento: medalhão com a cor do tipo (featData.group); a família (Vitalidade, Vitalidade Maior...) compartilha o desenho e a etiqueta do degrau vem do mapa ("talentosEtiqueta").
 * Armadura e escudo = metal se tiverem metal, senão couro (variante mágica: segue o item-base, pois o catálogo não marca metal nelas).
 * Consumível, ferramenta e outros: moldura pelo preço em PO (couro até 50, metal 51–999, ouro 1000+); Poção de Cura/Estamina/Mana I..V usa o mesmo desenho com plaquinha do numeral.
 * Habilidade (feature): classe = hexágono dourado com plaquinha "Nv N" (nível em que a classe concede); raça = losango ametista sem plaquinha (raça sempre concede no nível 1).
 *   A origem e o nível vêm da concessão gravada no item (flags.dnd-concept.grant); sem ela, do mapa ("habilidadesInfo"), e o nível só se for o mesmo em todas as classes.
 * Referência: domínio → arco gótico, benefício de equipe → octógono, habilidade incomum → brasão (desenho de vitral; cor do aro pelo tipo, no CSS); condição → placa de ferro vermelha (numeral nas séries); perigo → pergaminho chanfrado (veneno verde, doença roxa).
 * Só troca o ícone padrão do Foundry; imagem escolhida pelo usuário é respeitada.
 */
/** Antecedente: uma imagem só (livro aberto) em moldura de couro, para qualquer nome. */
function iconeDeAntecedente(tabela?: TabelaIcones | null): IconeResolvido | null { const g = tabela?.referenciasGenericas?.background; return typeof g === "string" ? { src: `${BASE_ICONES}referencias/${g}.webp`, moldura: "couro" } : null; }
/** Idioma (corda) e subtipo (esmalte): uma imagem só para todos os itens da categoria (referenciasGenericas.language / .subtype). */
function iconeGenerico(tabela: TabelaIcones | null | undefined, chave: string, moldura: Moldura): IconeResolvido | null { const g = tabela?.referenciasGenericas?.[chave]; return typeof g === "string" ? { src: `${BASE_ICONES}referencias/${g}.webp`, moldura } : null; }
/** Tendência e posição social: desenho do grupo + nome numa plaquinha dourada (sigla nas listas pequenas); nome desconhecido, sem desenho. */
function iconeSemTipo(nome: string, tabela?: TabelaIcones | null): IconeResolvido | null {
  const s = slugIcone(nome), livre = tabela?.referenciasLivres?.[s], rotulo = tabela?.referenciasEtiqueta?.[s], curto = tabela?.referenciasEtiquetaCurta?.[s];
  return typeof livre === "string" && typeof rotulo === "string" ? { src: `${BASE_ICONES}referencias/${livre}.webp`, moldura: "couro", numero: rotulo, ...(typeof curto === "string" ? { curto } : {}) } : null;
}
export function iconeDoItem(item: ItemIcone, tabela: TabelaIcones | null): IconeResolvido | null {
  const img = item.img ?? "";
  if (img && !img.startsWith("icons/svg/")) return null;
  if (item.system?.category === "spell" && item.name) {   // magia: o desenho já é um painel de vitral (cor de fundo pela tradição); a moldura de código também segue a tradição
    const arq = tabela?.magias?.[slugComDesenho(tabela?.magias, item.name)];
    const trad = item.system?.spellData?.tradition;
    return typeof arq === "string" ? { src: `${BASE_ICONES}magias/${arq}.webp`, moldura: "vitral", ...(trad ? { tradicao: trad } : {}) } : null;
  }
  if (item.system?.category === "feat" && item.name) {   // talento: desenho da família + medalhão na cor do tipo
    const slug = slugComDesenho(tabela?.talentos, item.name), arq = tabela?.talentos?.[slug];
    if (typeof arq !== "string") return null;
    const grupo = item.system?.featData?.group, rotulo = tabela?.talentosEtiqueta?.[slug];
    return { src: `${BASE_ICONES}talentos/${arq}.webp`, moldura: "medalhao", ...(grupo ? { grupo } : {}), ...(typeof rotulo === "string" && rotulo ? { numero: rotulo } : {}) };
  }
  if (item.system?.category === "feature" && item.name) return iconeDeHabilidade(item, tabela);
  if ((item.system?.category === "race" || item.system?.category === "class") && item.name) {   // raça e classe: retrato do livro; moldura provisória (ADR-038: visual final depois da ficha)
    const raca = item.system.category === "race", arq = (raca ? tabela?.racas : tabela?.classes)?.[slugIcone(item.name)];
    return typeof arq === "string" ? { src: `${BASE_ICONES}${raca ? "racas" : "classes"}/${arq}.webp`, moldura: raca ? "couro" : "metal" } : null;
  }
  if (item.system?.category === "background" && item.name) return iconeDeAntecedente(tabela);   // antecedente de criação (categoria própria): o mesmo livro único
  if (item.system?.category === "language" && item.name) return iconeGenerico(tabela, "language", "corda");   // idioma: a mesma imagem para todos
  if (item.system?.category === "subtype" && item.name) return iconeGenerico(tabela, "subtype", "esmalte");   // subtipo: a mesma imagem para todos
  if (item.system?.category === "social" && item.name) return iconeSemTipo(item.name, tabela);   // posição social de criação: o desenho e o nome da referência de mesmo nome
  if (item.system?.category === "reference" && item.name) {   // referência: domínio, benefício de equipe, habilidade incomum, condição e perigo têm desenho (as outras ficam com o ícone padrão)
    const ref = item.system?.refData;
    if (ref?.kind === "deity") { const arq = tabela?.divindades?.[slugIcone(item.name)]; return typeof arq === "string" ? { src: `${BASE_ICONES}divindades/${arq}.webp`, moldura: "ouro" } : null; }   // divindade: retrato do livro
    if (ref?.kind === "background") return iconeDeAntecedente(tabela);   // antecedente (referência): uma imagem só para todos
    if (!ref?.kind) return iconeSemTipo(item.name, tabela);   // sem tipo: tendências e posições sociais — um desenho por grupo e o nome na plaquinha
    const forma = Object.hasOwn(FORMA_REFERENCIA, ref?.kind ?? "") ? FORMA_REFERENCIA[ref!.kind!] : undefined, slug = slugIcone(item.name), arq = tabela?.referencias?.[slug];
    if (!forma || typeof arq !== "string") return null;
    const rotulo = ref?.kind === "condition" || ref?.kind === "property" ? tabela?.referenciasEtiqueta?.[slug] : undefined;   // série (Exausto I–VI, Medo I–IV, Trauma I–III, Impactante I–III): mesmo desenho, numeral na plaquinha
    const tipoPerigo = ref?.kind === "hazard" ? ref.hazardType : ref?.kind === "property" ? ref.propertyTarget : undefined;   // perigo: poison → aro verde, disease → roxo; propriedade: weapon → aro cobre, armorShield → aro aço
    return { src: `${BASE_ICONES}referencias/${arq}.webp`, moldura: forma, ...(typeof rotulo === "string" && rotulo ? { numero: rotulo } : {}), ...(tipoPerigo ? { tradicao: tipoPerigo } : {}) };
  }
  const gear = item.system?.gear;
  if (!gear || item.system?.category !== "equipment" || !item.name) return null;
  const pasta = gear.kind === "weapon" ? "armas" : gear.kind === "armor" ? "armaduras" : gear.kind === "shield" ? "escudos" : gear.kind === "accessory" ? "acessorios" : gear.kind === "consumable" ? "consumiveis" : gear.kind === "tool" ? "ferramentas" : gear.kind === "other" ? "outros" : null;
  if (!pasta) return null;
  const arquivo = tabela?.[pasta]?.[slugComDesenho(tabela?.[pasta], item.name)] ?? (gear.group === "Arma natural" ? tabela?.armas?.["arma-natural"] : undefined);
  if (typeof arquivo !== "string") return null;
  if (gear.kind === "accessory") {
    const numero = numeroDoNome(item.name);
    return { src: `${BASE_ICONES}${pasta}/${arquivo}.webp`, moldura: RARIDADE[gear.rarity ?? ""] ?? "couro", ...(numero ? { numero } : {}) };
  }
  if (pasta === "consumiveis" || pasta === "ferramentas" || pasta === "outros") {
    const numero = pasta === "consumiveis" ? numeroFinal(item.name) : "";
    return { src: `${BASE_ICONES}${pasta}/${arquivo}.webp`, moldura: RARIDADE[gear.rarity ?? ""] ?? molduraPorPreco(gear.price), ...(numero ? { numero } : {}) };
  }
  const moldura: Moldura = gear.kind === "weapon"
    ? (gear.rarity || gear.weaponClass === "exotic" ? "ouro" : gear.weaponClass === "martial" ? "metal" : "couro")
    : ((gear.rarity ? tabela?.metal?.[arquivo] === true : gear.metal) ? "metal" : "couro");   // variante mágica segue o desenho-base
  return { src: `${BASE_ICONES}${pasta}/${arquivo}.webp`, moldura };
}

/** Habilidade de classe/raça: desenho pelo nome; moldura e nível pela origem da concessão. */
function iconeDeHabilidade(item: ItemIcone, tabela: TabelaIcones | null): IconeResolvido | null {
  const arq = tabela?.habilidades?.[slugComDesenho(tabela?.habilidades, item.name ?? "")];
  if (typeof arq !== "string") return null;
  const info = tabela?.habilidadesInfo?.[arq];
  const mapaInfo = typeof info === "object" && info ? info : {};
  const grant = item.flags?.["dnd-concept"]?.grant, idg = typeof grant?.id === "string" ? grant.id : "";
  const ref = item.system?.refData, fonte = ref?.abilitySource;
  const origem = idg.startsWith("raca.") ? "raca" : idg.startsWith("classe.") ? "classe" : fonte === "race" ? "raca" : fonte === "class" ? "classe" : mapaInfo.o === "raca" ? "raca" : "classe";
  const src = `${BASE_ICONES}habilidades/${arq}.webp`;
  if (origem === "raca") return { src, moldura: "losango" };
  const nivel = typeof grant?.level === "number" ? grant.level : fonte === "class" && typeof ref?.level === "number" ? ref.level : mapaInfo.n;
  return { src, moldura: "hexagono", ...(typeof nivel === "number" && Number.isInteger(nivel) && nivel > 0 ? { numero: `Nv ${nivel}` } : {}) };
}
