import test from "node:test";
import assert from "node:assert/strict";
import { classPanel, racePanel, deityPanel, splitRaceIntro, plainText } from "../.local-tests/compiled/engine/content/browse-panel.js";

const CLASSE = `## Visão geral

O Paladino é o guerreiro sagrado: armadura pesada, juramento firme e fé que se torna poder.

No grupo, é o tanque perfeito.

## Como jogar

Fique na linha de frente.

## Resumo da classe

| Item | Valor |
|---|---|
| Pontos de perícia por nível | 4 + mod. de Inteligência |
| Armas e armaduras | Todas as armas simples e marciais. |
| Conjuração | magias divinas; atributo de conjuração: Carisma |

## Progressão por nível

| Nível | BBA | Habilidades |
|---|---|---|
| 1º | +1 | @ficha[classe.paladino.brado]{Brado de Guerra 1/dia}, @ficha[classe.paladino.cura]{Cura Pelas Mãos} |
| 2º | +1 | @ficha[classe.paladino.aparar]{Aparar} |
| 3º | +1 | @ficha[classe.paladino.aura]{Aura de Proteção} |
| 4º | +2 | — |`;
const RACA = `ALTOS ELFOS FRUTOS DA MAGIA, FRUTO DA ARROGÂNCIA Diferente de seus primos, o alto elfo desenvolveu a magia.

Esse isolamento moldou sua personalidade.

## Características raciais

| Característica | Valor |
|---|---|
| Atributos | +2 em Inteligência/ -2 em Constituição |
| Dado de vida | d8 |
| Idade | Maturidade aos 100 anos. |
| Tamanho | Médio — Entre 1,90m e 2,10m. |
| Deslocamento | Os Altos elfos possuem deslocamento base de 9m. |
| Idiomas | grull, eldarin. |

## Habilidades raciais
- @ficha[raca.alto-elfo.visao]{Visão na Penumbra} — Enxergam bem na penumbra.
- @ficha[raca.alto-elfo.sangue]{Sangue Mágico} — Contam como 1 nível a mais.`;
const DIV = `| Característica | Valor |
|---|---|
| Posto | Divindade maior |
| Tendência | L/B |

“A espada pode conquistar um reino.” Iona é a proteção.

Entre os povos mortais, seu nome é coragem.`;

test("PNL-01 classe: visão geral, como jogar, primeiros níveis e informações", () => {
  const p = classPanel("Paladino", CLASSE);
  assert.deepEqual(p.sections.map(s => s.title), ["Visão geral", "Como jogar", "Primeiros níveis"]);
  assert.equal(p.subtitle, "O guerreiro sagrado");
  assert.deepEqual(p.sections[2].cards, [{ title: "1º nível", text: "Brado de Guerra 1/dia · Cura Pelas Mãos" }, { title: "2º e 3º níveis", text: "Aparar · Aura de Proteção" }]);
  assert.equal(p.facts.find(f => f.label === "Perícias").value, "4 + Inteligência");
  assert.match(p.facts.find(f => f.label === "Conjuração").value, /^magias divinas · Carisma/);
});
test("PNL-02 raça: título em maiúsculas vira subtítulo; informações e habilidades", () => {
  const p = racePanel("Alto Elfo", RACA);
  assert.equal(p.subtitle, "Frutos da magia, fruto da arrogância");
  assert.ok(p.sections[0].paragraphs[0].startsWith("Diferente de seus primos"));
  assert.deepEqual(p.facts.map(f => f.label), ["Atributos", "Dado de vida", "Tamanho", "Deslocamento"]);
  assert.equal(p.facts[0].value, "+2 Int · -2 Con"); assert.equal(p.facts[2].value, "Médio"); assert.equal(p.facts[3].value, "9 m");
  assert.deepEqual(p.sections.map(s => s.title), ["Sobre o povo", "Habilidades raciais", "Em jogo"]);
  assert.deepEqual(p.sections[1].cards[0], { title: "Visão na Penumbra", text: "Enxergam bem na penumbra." });
});
test("PNL-03 raça: nome no plural em maiúsculas não vira subtítulo", () => {
  assert.equal(splitRaceIntro("Anão", "ANÕES LONGA MEMÓRIA, LONGO RANCOR Anões vivem muito.").subtitle, "Longa memória, longo rancor");
  assert.deepEqual(splitRaceIntro("Humano", "Humanos são comuns."), { subtitle: "", text: "Humanos são comuns." });
});
test("PNL-04 divindade: título e subtítulo pelo nome, posto e tendência pela tabela, citação do livro", () => {
  const p = deityPanel("Iona, Escudo da Humanidade", DIV);
  assert.equal(p.title, "Iona"); assert.equal(p.subtitle, "Escudo da Humanidade");
  assert.deepEqual(p.facts, [{ label: "Posto", value: "Divindade maior" }, { label: "Tendência", value: "L/B" }]);
  assert.ok(p.quote.startsWith("“A espada")); assert.equal(p.sections[0].paragraphs.length, 1);
  assert.equal(deityPanel("Divindade Sem Título", DIV).subtitle, "");
});
test("PNL-05 texto sem as seções esperadas não quebra nem inventa conteúdo", () => {
  for (const p of [classPanel("X", ""), racePanel("X", ""), deityPanel("X", "")]) { assert.deepEqual(p.sections, []); assert.deepEqual(p.facts, []); }
  assert.equal(plainText("@UUID[Item.abcdefghijklmnop]{Aparar} e **forte**"), "Aparar e forte");
});

import { panelTheme, PANEL_THEMES } from "../.local-tests/compiled/engine/content/panel-theme.js";
test("PNL-06 subtítulo escrito para o que o livro não traz pronto; o do livro tem prioridade", () => {
  assert.equal(classPanel("Bruxo", "## Visão geral\n\nO Bruxo fez um pacto. Em troca de poder.").subtitle, "Poder vindo de um pacto");
  assert.equal(classPanel("Senhor da Guerra", "").subtitle, "Comanda o campo de batalha");
  assert.equal(classPanel("Paladino", CLASSE).subtitle, "O guerreiro sagrado");
  assert.equal(deityPanel("A Grande Espiral", DIV).subtitle, "A essência dos quatro elementos");
  assert.equal(deityPanel("Iona, Escudo da Humanidade", DIV).subtitle, "Escudo da Humanidade");
});
test("PNL-07 tema visual por grupo: acentos e vírgulas não atrapalham; o que não está na lista usa o tema padrão", () => {
  assert.equal(panelTheme("race", "Anão"), "montanha"); assert.equal(panelTheme("race", "Autômato"), "engrenagem"); assert.equal(panelTheme("race", "Alto Elfo"), "floresta");
  assert.equal(panelTheme("class", "Mago"), "arcano"); assert.equal(panelTheme("class", "Lâmina Maldita"), "arcano"); assert.equal(panelTheme("class", "Senhor da Guerra"), "guerra");
  assert.equal(panelTheme("deity", "Hextor, O Tirano"), "sombrio"); assert.equal(panelTheme("deity", "A Grande Espiral"), "cosmico"); assert.equal(panelTheme("deity", "Iona, Escudo da Humanidade"), "celestial");
  assert.equal(panelTheme("race", "Raça Nova"), "floresta"); assert.equal(panelTheme("class", "Nova"), "guerra"); assert.equal(panelTheme("deity", "Nova, a Deusa"), "celestial");
  for (const k of Object.keys(PANEL_THEMES)) assert.ok(PANEL_THEMES[k].includes(panelTheme(k, "inexistente")));
});
