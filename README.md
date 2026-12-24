# DnD Concept — sistema para Foundry VTT

Sistema de RPG em **português (Brasil)** para o [Foundry VTT](https://foundryvtt.com) 14, baseado nos livros do **D&D Concept**. Traz fichas de personagem e de NPC, ataques e dano, magias, talentos, inventário com peso, descanso, relógio e calendário do mundo, e um **catálogo completo** de classes, raças, talentos, habilidades, magias, equipamentos e itens mágicos. Nenhuma IA é usada durante o jogo.

## Como instalar

1. No Foundry, abra **Sistemas** → **Instalar Sistema**.
2. No campo **URL do Manifesto**, cole:

   ```
   https://github.com/Luke-RPG/dnd-concept-foundry/releases/latest/download/system.json
   ```
3. Clique em **Instalar**. Pronto: o sistema «DnD Concept» aparece na lista.

Requer o Foundry VTT **14.371** ou mais novo (versão em que foi testado).

## Primeiros passos

1. Crie um mundo escolhendo o sistema **DnD Concept**.
2. Entre como Mestre. Num mundo novo o sistema pergunta se deve **importar o catálogo**; responda «Sim». (Depois, o botão «Importar catálogo» na aba **Itens** faz o mesmo; só entra o que ainda não existe.)
3. Crie personagens pelo botão **Criar personagem (assistente)** na aba Atores.

Se preferir, os mesmos itens estão nos compêndios **Catálogo DnD Concept** e **Invocações DnD Concept**.

## Conteúdo e direitos

- A licença **MIT** (arquivo `LICENSE`) vale apenas para o **código** deste repositório.
- Os textos de regras e descrições do catálogo vêm dos livros do D&D Concept e pertencem aos seus titulares. Este é um projeto de fãs, sem vínculo oficial.
- As imagens dos ícones foram **geradas por IA** (veja `assets/icones/CREDITOS.md`).

## Para quem quer mexer no código

```
npm ci
npm run check    # tipos, testes e conferência do pacote
npm run build    # gera dist/
```

- O pacote de lançamento é montado por `node scripts/release/montar-zip.mjs` e publicado pelo fluxo `.github/workflows/lancamento.yml` ao enviar uma etiqueta `vX.Y.Z`.
- Documentação do projeto: pasta `docs/` (decisões em `docs/DECISIONS.md`, compêndios em `docs/COMPENDIOS.md`).
- Relatar problemas: [Issues](https://github.com/Luke-RPG/dnd-concept-foundry/issues).
