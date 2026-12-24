# Auditoria independente final — F2 Concept Core

**Data:** 17/12/2026  
**Archive:** `dnd-concept-F2-CLOSURE-review-db67bb5.zip`  
**Commit do comentário Git archive:** `db67bb5a594c67974de7818931ed18b703c3824f`  
**SHA-256 verificado:** `004c6790eba439d98b847fa71da463d90e44e4d81202447ca37d974716d66c5a`  
**Versão declarada:** Foundry VTT 14.371 / sistema `dnd-concept` 0.2.0.  
**Escopo:** infraestrutura e piloto experimental controlado do Concept Core. **Não** equivale à disponibilização de uma API de efeitos persistentes genérica, multiator ou transacional distribuída.

## Parecer

**Favorável ao encerramento técnico da F2 com a ressalva visual de zoom real 150%/200% (ADR-035), explicitamente autorizada por Lucas.** O código não foi modificado no pacote de encerramento; não identifiquei defeito impeditivo novo na inspeção e nos testes independentes reproduzidos. A formalização do aceite deve manter o escopo experimental, as limitações de segurança registradas e a pendência F8-02, sem marcar o zoom dispensado como aprovado.

## Métodos e resultados diretamente reproduzidos nesta auditoria

1. ZIP testado sem corrupção e sem entradas de caminho inseguras. Comentário do archive corresponde ao commit acima e SHA-256 foi calculado no arquivo recebido.
2. Comparação com `dnd-concept-F2-acceptance-review-74feafd.zip`: **zero alterações em arquivos de implementação, testes executáveis, manifesto, dependências e build**. Foram adicionados `docs/F2-CLOSURE-REPORT.md` e `docs/tickets/F8-02.md`; 11 arquivos de documentação/evidência já existentes foram alterados. Nada foi removido.
3. TypeScript 5.8.3 independente: `tsc --noEmit --lib ES2022,DOM,DOM.Iterable` e compilação com `--noEmit false --outDir .local-tests/compiled` concluíram sem erro. A versão local difere da TypeScript 7.0.2 exigida pelo projeto.
4. Node 22.16.0: `node --experimental-strip-types --test prototypes/rules.test.mjs tests/*.test.mjs` -> **535 casos: 531 aprovados, zero falhas, quatro ignorados por dependência ambiental/Foundry**. A versão Node deste ambiente difere da 22.22.3 requerida; não confundir essa bateria com a contagem de 573 casos reportada pelo Codex.
5. Python 3.13.5: `python scripts/check-kit.py` -> **23 arquivos essenciais, 18 JSON válidos, 24 regras, 13 vetores de protótipo, 10 casos futuros**. Observação documental: a contagem de 37 JSON do parecer independente anterior não corresponde à contagem de arquivos JSON presentes nos archives inspecionados; neste archive são 18, todos aceitos pelo validador.
6. Links relativos Markdown em todos os 13 arquivos alterados/adicionados: **zero referências locais quebradas**.
7. O pacote registra `system.json` versão **0.2.0** e não contém livros PDF nem materiais privados da pasta local `.local`.

## Evidência documentada, mas não reproduzida em ambiente Foundry nesta auditoria

Segundo relatórios do Codex e a releitura real fornecida pelo responsável:

- 573 testes Node, typecheck/build, 125 testes UI, 12 do inspetor e 12 do instalador na instalação original;
- correção LIVE-ISSUE-01 executada e testada em Foundry real, com desativação/reativação confirmadas e sem falso `needsReview`;
- 10 recibos persistentes, recurso 8/10, efeito +2 ativo, +4 expirado, âncora 7/deadline 17, FOR efetiva 18/mod +4;
- 2 Actors F1 e um Item preservados byte a byte nas cópias de backup/instalação;
- nove casos reais A–I de permissão via conta de teste autenticada, incluindo Owner/Observer/None, revogação, restauração e preservação de piloto;
- porta experimental fechada, API geral `blocked/persistence-not-authorized`, zero janelas, nenhum F3 iniciado.

Não tive acesso direto ao Windows, banco do mundo, logs brutos do Foundry ou às sessões de login. Esses resultados são evidência documental/humana, distinta de reprodução independente.

## Exceção aprovada e pendência futura

**Zoom real da janela 150% e 200%: NÃO VALIDADO — EXCEÇÃO ACEITA PELO RESPONSÁVEL.** A última tentativa descrita no relatório retornou `Browser is not available: edge` antes de abrir o navegador. O erro é da disponibilidade da ferramenta, não é prova de defeito do Foundry. ADR-035 e `docs/tickets/F8-02.md` registram adequadamente o ensaio futuro. A F2 não deve ser reaberta automaticamente por esse item.

## Limitações arquiteturais obrigatórias

- Sem CAS, transação distribuída, exclusão global ou ledger global: `Actor.update`/locks de cliente não são suficientes para concorrência real entre clientes independentes.
- As flags de Actor não são armazenamento secreto; um Owner nativo permanece capaz de editar documentos. A projeção não retira dados previamente distribuídos.
- Token sintético, flag clonada, outros mundos, corrupção e corrida real não foram exercitados perigosamente na instalação; os negativos permanecem em fixtures/escopo limitado.
- A permissão restaurada segundo a decisão do responsável é **default=None, GM Owner, Player2 Owner**. A presença de outro Owner faz a porta piloto rejeitar nova autorização de GM, por projeto. A porta continua fechada.
- Nenhum novo trabalho de F3 deve iniciar antes de autorização própria e transferência/continuidade de contexto para Claude, conforme decisão de projeto.

## Recomendação de aceitação

**Encerrar F2 no escopo técnico-experimental explicitamente autorizado, com ressalva ADR-035, sem promover o piloto a motor transacional ou generalizar garantias de segurança.** Os requisitos de continuidade passam a ser: preservar commit/ZIP e backups locais, manter F8-02 no backlog, e preparar transferência documentada para Claude antes de F3. Esta auditoria externa é um relatório separado: não afirma ter alterado o repositório Windows nem ter executado os testes nativos.
