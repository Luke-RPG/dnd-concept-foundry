# Instalação local — F1-R-FIX, build 0.1.2

**Checkpoint atual:** 0.1.2 instalada após autorização específica e confirmação de
Foundry fechado. Procedimento de F1-R-FIX preservou laboratório e sistema 0.1.1 em
backups verificados; oito arquivos do destino iguais à build, pacote validado e mundo
original idêntico antes/depois. Recibo privado: `.local/installation-f1rfix.json`.
Sem migração, restauração ou investigação de bancos. Nova troca exige nova autorização.

**Histórico F1-R:** 0.1.1 instalada após autorização específica e confirmação de Foundry
fechado. Backups integrais do laboratório e sistema 0.1.0 conferidos; mundo original
intacto. Oito arquivos do destino iguais à build e validados. Sem migração do mundo.
Novas substituições continuam exigindo consentimento e o procedimento abaixo.

Use Foundry **14.371**. Existe uma instalação V12 antiga no computador; confira o
executável e a versão no Setup. A 0.1.1 é uma avaliação da Fase 1, sem migração programada.

## Preparação

Na raiz do checkout, execute:

```powershell
npm run check
```

Esperado: 127 testes Node no ambiente com Foundry configurado, 12 cenários do instalador,
tipos sem erros e build válida. `dist` contém somente:

- `system.json` na raiz;
- `scripts/dnd-concept.js`;
- `styles/dnd-concept.css`;
- `lang/pt-BR.json`;
- `templates/ui/actor.hbs`, `item.hbs`, `roll-dialog.hbs` e `check-chat.hbs`.

Antes de pedir que o assistente escreva fora do checkout, revisar build e destino e
autorizar a instalação. Feche completamente o aplicativo/servidor Foundry e aguarde
o término da operação antes de reabri-lo.

## Backup e simulação

Preserve o sistema anterior e os dados do laboratório `dandd-concept-laboratorio`.
O backup do sistema não substitui o backup do mundo. Com Foundry fechado, copie a pasta
inteira do laboratório para uma pasta nova de backup; confira os arquivos/hashes e não
renomeie, apague ou substitua o mundo de origem.

Na revisão anterior foi usado o procedimento privado `.local/install-f1r.ps1`:
ele valida o manifesto do laboratório, faz cópia integral com SHA256, verifica a origem
intacta e só então chama o instalador existente para preservar o sistema 0.1.0 e instalar
0.1.1. Caminhos pessoais e recibo de instalação ficam fora do Git. Ele exige autorização
e `-FoundryClosed`; `-WhatIf` apenas simula.

O instalador reutilizável pode ser inspecionado separadamente:

```powershell
$conceptSystems = Read-Host 'Caminho completo da pasta Data\systems'
$conceptBackup = Read-Host 'Pasta de backup do sistema, fora de systems e no mesmo disco'
powershell.exe -NoProfile -File .\scripts\install-system.ps1 -SystemsPath $conceptSystems -BackupRoot $conceptBackup -WhatIf
```

Informe os caminhos sem aspas ao responder aos prompts. A linha What if deve indicar
somente `Data\systems\dnd-concept`. Links/junctions, pacote inesperado, ID errado e
substituição sem backup são rejeitados. Não há cópia de livros, dependências ou mundos
para o pacote do sistema.

## Instalar depois do backup autorizado

O procedimento privado desta sessão chama o script abaixo somente após conferir o backup
do laboratório. Em outra instalação, faça essa proteção separadamente primeiro.

```powershell
powershell.exe -NoProfile -File .\scripts\install-system.ps1 -SystemsPath $conceptSystems -BackupRoot $conceptBackup -FoundryClosed
```

O script confere processos reais do Foundry. Prepara a cópia nova, valida SHA256, renomeia
a instalação anterior integralmente para backup no mesmo disco e coloca a build nova
no destino. Não mescla arquivos antigos nem executa exclusão recursiva. Em erro com
destino livre, tenta restaurar a pasta anterior; com destino ocupado, preserva os dados
e informa caminhos para revisão. Não repetir uma operação sobre uma falha sem conferir.

O procedimento F1-R gerou `.local/installation-f1r.json` após execução autorizada,
com caminhos de backup, versão e integridade. O recibo anterior `installation-phase1.json`
é o registro histórico da 0.1.0, com laboratório intacto. Não versionar esses recibos.

## Reiniciar e avaliar

Após a nova instalação, reabra o executável 14.371, confira D&D Concept **0.1.2** no Setup e abra somente o
laboratório existente. Preserve o Actor demo. Siga
[VALIDATION-F1-MANUAL](VALIDATION-F1-MANUAL.md). O Foundry pode atualizar seus próprios
metadados do laboratório ao iniciar; isso é separado da instalação por cópia e dos testes
do assistente. Nenhum script de migração do Concept é executado.

Para reverter o código: feche o Foundry, preserve a versão atual fora de `systems` e
recoloque o backup indicado em `Data\systems\dnd-concept`, revisando os caminhos.
Só restaure dados do mundo se houver necessidade, com consentimento, preservando antes
o estado atual. A instalação não deve alterar o mundo, portanto restauração não é rotina.

F1-01 teve aceite anterior registrado em `tests/F1-01-VALIDATION.md`. A nova versão mantém
aceite manual pendente até confirmação. Sem novas dependências ou publicação.
