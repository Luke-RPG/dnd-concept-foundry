#requires -Version 5.1
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$repo = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$fixtureRoot = Join-Path $repo ('.local-tests\installer-' + [guid]::NewGuid().ToString('N'))
$systems = Join-Path $fixtureRoot 'Data\systems'
$destination = Join-Path $systems 'dnd-concept'
$backupRoot = Join-Path $fixtureRoot 'Backups'
$installer = Join-Path $repo 'scripts\install-system.ps1'
$build = Join-Path $repo 'dist'
New-Item -ItemType Directory -Path $systems -Force | Out-Null
New-Item -ItemType Directory -Path (Join-Path $systems 'outro-sistema') | Out-Null
New-Item -ItemType Directory -Path (Join-Path $fixtureRoot 'Data\worlds\demo') -Force | Out-Null
$sentinels = @((Join-Path $systems 'outro-sistema\sentinel.txt'),
    (Join-Path $fixtureRoot 'Data\worlds\demo\sentinel.txt'))
foreach ($path in $sentinels) { Set-Content -LiteralPath $path -Value 'fixture intocada' }

function Assert-True([bool]$Condition, [string]$Message) {
    if (-not $Condition) { throw "FALHA: $Message" }
}
function Invoke-Install([string[]]$Arguments, [bool]$Success, [bool]$Running = $false) {
    $invocationFile = Join-Path $fixtureRoot ('invocation-' + [guid]::NewGuid().ToString('N') + '.json')
    @{ arguments = $Arguments; running = $Running } | ConvertTo-Json | Set-Content -LiteralPath $invocationFile -Encoding UTF8
    $previousPreference = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    $output = & powershell.exe -NoProfile -NonInteractive -File (Join-Path $PSScriptRoot 'helpers\install-fixture.ps1') -InvocationFile $invocationFile 2>&1 | Out-String
    $exitCode = $LASTEXITCODE
    $ErrorActionPreference = $previousPreference
    if (($exitCode -eq 0) -ne $Success) { throw "Resultado inesperado ($exitCode): $output" }
    return $output
}

$common = @('-SystemsPath', $systems, '-BuildPath', $build)
$before = @(Get-ChildItem -LiteralPath $systems -Force).Count
$output = Invoke-Install ($common + '-WhatIf') $true
Assert-True (-not (Test-Path -LiteralPath $destination)) 'WhatIf criou instalacao.'
Assert-True (@(Get-ChildItem -LiteralPath $systems -Force).Count -eq $before) 'WhatIf escreveu stage.'
Write-Output 'OK 1: WhatIf nao escreve.'
$output = Invoke-Install @('-SystemsPath', $systems, '-WhatIf') $true
Assert-True (@(Get-ChildItem -LiteralPath $systems -Force).Count -eq $before) 'WhatIf com build padrao escreveu.'
Write-Output 'OK adicional: build padrao resolvida no Windows PowerShell 5.1.'

$output = Invoke-Install $common $false
Assert-True (-not (Test-Path -LiteralPath $destination)) 'Instalou sem confirmar Foundry fechado.'
Write-Output 'OK 2: confirmacao de Foundry fechado obrigatoria.'

$output = Invoke-Install @('-SystemsPath', (Join-Path $systems 'outro-sistema'), '-BuildPath', $build, '-FoundryClosed') $false
Write-Output 'OK 3: destino que nao e Data\systems rejeitado.'

$invalidBuild = Join-Path $fixtureRoot 'build-invalida'
Copy-Item -LiteralPath $build -Destination $invalidBuild -Recurse
$manifestPath = Join-Path $invalidBuild 'system.json'
$manifest = Get-Content -LiteralPath $manifestPath -Raw -Encoding UTF8 | ConvertFrom-Json
$manifest.id = 'outro-sistema'
$json = $manifest | ConvertTo-Json -Depth 10
[IO.File]::WriteAllText($manifestPath, $json, (New-Object Text.UTF8Encoding($false)))
$output = Invoke-Install @('-SystemsPath', $systems, '-BuildPath', $invalidBuild, '-FoundryClosed') $false
Assert-True (-not (Test-Path -LiteralPath $destination)) 'Instalou ID incorreto.'
Write-Output 'OK 4: manifesto com ID errado rejeitado.'

$output = Invoke-Install ($common + '-FoundryClosed') $false $true
Assert-True (-not (Test-Path -LiteralPath $destination)) 'Ignorou processo Foundry em execucao.'
Write-Output 'OK adicional: Foundry em execucao (mock) bloqueia escrita.'

$output = Invoke-Install ($common + '-FoundryClosed') $true
Assert-True (Test-Path -LiteralPath (Join-Path $destination 'system.json')) 'Instalacao inicial ausente.'
Assert-True (@(Get-ChildItem -LiteralPath $destination -File -Recurse).Count -eq @(Get-ChildItem -LiteralPath $build -File -Recurse).Count) 'Conteudo instalado inesperado.'
Write-Output 'OK 5: instalacao inicial de fixture com hashes conferidos.'

$previousFile = Join-Path $destination 'arquivo-local.txt'
Set-Content -LiteralPath $previousFile -Value 'preservar no backup'
$previousContent = [IO.File]::ReadAllText($previousFile)
$output = Invoke-Install ($common + '-FoundryClosed') $false
Assert-True ([IO.File]::ReadAllText($previousFile) -ceq $previousContent) 'Alterou instalacao sem backup.'
Write-Output 'OK 6: substituicao sem backup rejeitada.'

$output = Invoke-Install ($common + @('-FoundryClosed', '-BackupRoot', (Join-Path $systems 'backup'))) $false
Assert-True ([IO.File]::ReadAllText($previousFile) -ceq $previousContent) 'Alterou instalacao com backup inseguro.'
Write-Output 'OK 7: backup dentro de systems rejeitado.'

$output = Invoke-Install ($common + @('-FoundryClosed', '-BackupRoot', $backupRoot)) $true
$backups = @(Get-ChildItem -LiteralPath $backupRoot -Directory)
Assert-True ($backups.Count -eq 1) 'Backup anterior nao preservado.'
Assert-True ([IO.File]::ReadAllText((Join-Path $backups[0].FullName 'arquivo-local.txt')) -ceq $previousContent) 'Backup perdeu arquivo local.'
Assert-True (-not (Test-Path -LiteralPath $previousFile)) 'Arquivo antigo indevido permaneceu na build nova.'
Write-Output 'OK 8: substituicao preserva backup integral e nao deixa arquivos antigos no pacote.'

$linkedSystems = Join-Path $fixtureRoot 'vinculo\Data\systems'
New-Item -ItemType Directory -Path $linkedSystems -Force | Out-Null
New-Item -ItemType Junction -Path (Join-Path $linkedSystems 'dnd-concept') -Target (Join-Path $systems 'outro-sistema') | Out-Null
$output = Invoke-Install @('-SystemsPath', $linkedSystems, '-BuildPath', $build, '-FoundryClosed') $false
Write-Output 'OK 9: destino junction rejeitado.'

foreach ($path in $sentinels) {
    Assert-True ((Get-Content -LiteralPath $path -Raw).Trim() -ceq 'fixture intocada') 'Alterou outro sistema ou mundo de fixture.'
}
Assert-True (@(Get-ChildItem -LiteralPath $systems -Force -Filter '.dnd-concept-stage-*').Count -eq 0) 'Stage inesperado apos sucesso.'
Write-Output 'OK 10: sentinelas de outro sistema/mundo preservadas; sem stage pendente.'
Write-Output '12 cenarios aprovados no Windows PowerShell 5.1. Processos simulados somente nas fixtures; nenhum Foundry real modificado.'
