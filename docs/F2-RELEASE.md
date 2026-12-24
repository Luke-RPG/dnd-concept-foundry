## Build corrigida0.2.0 — F2-LIVE-FINAL

Código278f2b6 reinstalado após backup atualizado, sem mudar versão/schema nem executar migração.573 Node/UI125/inspetor12/installer12/typecheck/build aprovados. Inventário atual ../tests/F2-LIVE-FINAL-BUILD.json; deploy/ZIP corrigido ../tests/F2-LIVE-FINAL-DEPLOY.json. Os hashes da candidata inicial abaixo são históricos, não os bytes atualmente instalados. Porta fechada; resultados em F2-FINAL-REPORT.md.

# Candidata de laboratório0.2.0

Autorização de Lucas em tickets/F2-RELEASE-LIVE.md. Não é lançamento público ou aceite definitivo. Foundry14.371, sem F3. Preparação sobre def7183; commit específico de release identifica fonte/versão. package.json, manifesto e dois metadados do lockfile atualizados; dependências intactas. Validador de pacote obtém versão do package.json, sem fallback0.1.2 divergente.

Suíte da candidata: **569 Node** (518 anteriores +51), zero falhas/skips/cancelamentos. `npm run check` executou npm test, typecheck, build e installer12. Também npm run test:ui125 e test:core-ui12 aprovados. npm test/typecheck/build/installer foram efetivamente executados por check, sem reutilizar evidência antiga. Python real não disponível; check-kit pendente. Ambiente Node22.22.3/npm10.9.8/TS7.0.2/Vite8.4.3/Windows/Edge/PowerShell5.1.

Build limpa Vite: oito arquivos públicos validados, JS com node --check; sem source maps, dependências, PDFs, backups, dados de mundo ou credenciais. [Inventário de bytes/SHA-256 por arquivo](../tests/F2-RELEASE-BUILD.json). ZIP instalável local .local/dnd-concept-0.2.0-laboratorio.zip; recibo local inclui hash/tamanho e commit correspondente. Git archive final é artefato diferente, somente versionados para revisão.

Porta geral bloqueada. Controlador de laboratório separado e inativo até ação explícita do GM. Abertura por import do módulo instalado e openCorePilotLaboratory(), sem argumentos de autoridade, exige diálogo com ID do mundo e Actor novo ou ID real explícito. Toda operação tem confirmação nativa, revalidação e recibo; fechamento desabilita porta. Fórmulas/esquemas F1 preservados. Não autocoleta em fichas/rolagens existentes.

Próximos gates autorizados: Foundry fechado, backup integral de sistema0.1.2 e laboratório com inventários/hash iguais, instalador validado, hashes instalados iguais à build, abertura somente laboratório e autenticação legítima. Nenhuma escrita concorrente real insegura. Limitações em F2-SECURITY-LIMITATIONS.md; testes reais separados em tests/F2-LIVE-VALIDATION.md.

## Deploy executado

Instalador existente executado com Foundry fechado e BackupRoot autorizado. Candidata0.2.0 instalada, oito hashes iguais à build. Backup adicional da instalação0.1.2 preservado; laboratório104 arquivos comparados ao backup e intactos antes da abertura. ZIP instalável: consultar tamanho exato em tests/F2-DEPLOY-EVIDENCE.json (não é Git archive). Porta inativa e nenhum piloto criado neste checkpoint.
