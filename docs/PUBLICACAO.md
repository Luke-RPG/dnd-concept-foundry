# Publicação no GitHub (0.90.0, 24/12/2026)

- Repositório público: `https://github.com/Luke-RPG/dnd-concept-foundry` (o nome `dnd-concept` já era outro repositório da conta).
- **Manifesto para instalar no Foundry:** `https://github.com/Luke-RPG/dnd-concept-foundry/releases/latest/download/system.json`
- Decisões do responsável pelo projeto (24/12/2026): incluir o catálogo completo nos compêndios (inclui texto dos livros; o risco de direitos autorais é dele, e a confirmação com os titulares, Q-008, segue aberta); licença MIT só para o código; repositório público com histórico novo (sem protótipos, `m*.png`, instruções internas e e-mail privado).
- Imagens geradas por IA (Flux): a conferência da licença ainda **não** foi feita (`assets/icones/CREDITOS.md`).

## Como sair uma versão nova
1. No repositório de trabalho: mudar o código, `npm run check`, subir a versão (`package.json`, `system.json` **inclusive a URL `download`**, CHANGELOG, STATUS, `package-lock.json` linhas 3 e 9) e `npm run build`.
2. Copiar o que mudou para a cópia de publicação (pasta `dnd-concept-publicacao`, ao lado do repositório de trabalho): mesmo conteúdo, menos `prototypes/visual`, `m*.png`, `.claude`, `AGENTS.md` e `COMECE-AQUI.md`, e **com** `packs/` (o `.gitignore` de lá libera `.ldb` e `.log`).
3. Na cópia: `git commit`, `git push origin main`, `git tag -a vX.Y.Z -m ...`, `git push origin vX.Y.Z`. O fluxo `.github/workflows/lancamento.yml` roda os testes, monta `dnd-concept-X.Y.Z.zip` (`scripts/release/montar-zip.mjs`) e cria o lançamento com o zip e o `system.json`.
4. Conferir: baixar o manifesto e ver a versão nova.

## O que foi provado (24/12/2026)
- O fluxo de lançamento rodou no GitHub (v0.90.0): zip de 118 MB e manifesto no ar.
- Instalação pelo endereço do manifesto no Foundry 14.371 (aba Sistemas, Instalar Sistema): «instalado com sucesso», 7.886 arquivos, versão 0.90.0, compêndios com 4.280 itens e 46 invocações.
- Não testado: instalação em outro computador ou Foundry limpo, uso como Jogador (não Mestre), Foundry em Linux ou Mac.
- O teste do instalador local (`test:installer`, PowerShell) não roda no GitHub; o fluxo usa `npm test`, `typecheck` e `build`.

## 1.1.0 (27/12/2026)
- Publicada a pedido de Lucas: commit `ee135e0` e tag `v1.1.0` em `main`; o fluxo de lançamento passou (testes, zip de 124 MB e `system.json` com a versão 1.1.0 no ar).
- A cópia de publicação (`dnd-concept-publicacao`) tinha sumido: foi clonada de novo do GitHub e os arquivos alterados foram copiados (sem `prototypes/visual`, `m*.png`, `.claude`, `AGENTS.md`, `COMECE-AQUI.md`). Nessa cópia o Git usa o e-mail noreply do GitHub, nunca o e-mail privado.
- Não testado: instalação pelo manifesto em outro computador.
