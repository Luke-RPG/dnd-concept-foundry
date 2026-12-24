#requires -Version 5.1
<#
.SYNOPSIS
Instala somente dnd-concept. Use -WhatIf para inspecionar sem escrever.
.DESCRIPTION
Exige destino local Data\systems, Foundry fechado e backup na substituicao.
Nao exclui arquivos. Links/junctions sao rejeitados. Nao instala em modo watch.
#>
[CmdletBinding(SupportsShouldProcess = $true)]
param(
    [Parameter(Mandatory = $true)][string]$SystemsPath,
    [string]$BuildPath,
    [string]$BackupRoot,
    [switch]$FoundryClosed
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
if (-not $BuildPath) { $BuildPath = Join-Path $PSScriptRoot '..\dist' }

function Get-SafeFullPath([string]$Path) {
    $full = [IO.Path]::GetFullPath($Path).TrimEnd('\')
    if ($full -notmatch '^[A-Za-z]:\\') { throw 'Use um caminho absoluto em disco local.' }
    $cursor = $full
    while ($cursor) {
        if (Test-Path -LiteralPath $cursor) {
            $item = Get-Item -LiteralPath $cursor -Force
            if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) {
                throw "Links e junctions nao permitidos: $cursor"
            }
        }
        $parent = [IO.Path]::GetDirectoryName($cursor)
        if ($parent -eq $cursor) { break }
        $cursor = $parent
    }
    return $full
}

function Test-IsWithin([string]$Child, [string]$Parent) {
    return $Child.Equals($Parent, [StringComparison]::OrdinalIgnoreCase) -or
        $Child.StartsWith($Parent + '\', [StringComparison]::OrdinalIgnoreCase)
}

function Get-Inventory([string]$Root) {
    $entries = New-Object 'System.Collections.Generic.List[string]'
    function Read-Directory([string]$Directory) {
        foreach ($item in Get-ChildItem -LiteralPath $Directory -Force) {
            if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) {
                throw "Link/junction dentro do diretorio: $($item.FullName)"
            }
            $relative = $item.FullName.Substring($Root.Length + 1)
            if ($item.PSIsContainer) {
                $entries.Add("D:$relative")
                Read-Directory $item.FullName
            } else {
                # Leitura pura: Get-FileHash da PS 5.1 pode herdar WhatIf internamente.
                $stream = [IO.File]::OpenRead($item.FullName)
                $sha256 = [Security.Cryptography.SHA256]::Create()
                try { $hash = [BitConverter]::ToString($sha256.ComputeHash($stream)).Replace('-', '') }
                finally { $stream.Dispose(); $sha256.Dispose() }
                $entries.Add("F:$relative=$hash")
            }
        }
    }
    Read-Directory $Root
    return (($entries | Sort-Object) -join "`n")
}

$systems = Get-SafeFullPath $SystemsPath
if (-not (Test-Path -LiteralPath $systems -PathType Container) -or
    (Split-Path -Leaf $systems) -ine 'systems' -or
    (Split-Path -Leaf (Split-Path -Parent $systems)) -ine 'Data') {
    throw 'Destino invalido. Informe a pasta existente Data\systems do Foundry.'
}
$destination = Get-SafeFullPath (Join-Path $systems 'dnd-concept')
if ((Split-Path -Parent $destination) -ine $systems -or
    (Split-Path -Leaf $destination) -cne 'dnd-concept') { throw 'Destino fora do sistema permitido.' }
$build = Get-SafeFullPath $BuildPath
if ((Test-IsWithin $build $systems) -or (Test-IsWithin $systems $build)) {
    throw 'Build e instalacao devem estar em arvores separadas.'
}
$validator = Join-Path $PSScriptRoot 'validate-dist.mjs'
& node $validator $build
if ($LASTEXITCODE -ne 0) { throw 'Build invalida. Execute npm run build e corrija o erro.' }
$sourceInventory = Get-Inventory $build
$existing = Test-Path -LiteralPath $destination
$backup = $null
if ($existing) {
    if (-not (Test-Path -LiteralPath $destination -PathType Container)) { throw 'Destino nao e diretorio.' }
    $installed = Get-Content -LiteralPath (Join-Path $destination 'system.json') -Raw -Encoding UTF8 | ConvertFrom-Json
    if ($installed.id -cne 'dnd-concept') { throw 'Manifesto da instalacao existente tem ID diferente.' }
    if (-not $BackupRoot) { throw 'Instalacao existente: informe -BackupRoot antes de substituir.' }
    $backupRootFull = Get-SafeFullPath $BackupRoot
    if ((Test-IsWithin $backupRootFull $systems) -or (Test-IsWithin $systems $backupRootFull) -or
        (Test-IsWithin $backupRootFull $build) -or (Test-IsWithin $build $backupRootFull) -or
        [IO.Path]::GetPathRoot($backupRootFull) -ine [IO.Path]::GetPathRoot($systems)) {
        throw 'Backup deve ficar no mesmo disco, fora das arvores systems e build.'
    }
    $backup = Get-SafeFullPath (Join-Path $backupRootFull ('dnd-concept-' +
        (Get-Date -Format 'yyyyMMdd-HHmmss') + '-' + [guid]::NewGuid().ToString('N')))
    if (-not (Test-IsWithin $backup $backupRootFull) -or (Test-Path -LiteralPath $backup)) {
        throw 'Caminho de backup inseguro ou ja existente.'
    }
    $previousInventory = Get-Inventory $destination
}

if (-not $PSCmdlet.ShouldProcess($destination, "Instalar build validada; backup anterior: $backup")) { return }
if (-not $FoundryClosed) { throw 'Feche o Foundry e confirme com -FoundryClosed; nenhum arquivo instalado.' }
$running = @(Get-CimInstance Win32_Process | Where-Object {
    ($_.Name -like '*Foundry*') -or
    (($_.Name -in @('node.exe', 'electron.exe')) -and ($_.CommandLine -match '(?i)foundry'))
})
if ($running.Count -gt 0) { throw 'Foundry em execucao. Feche-o antes de instalar.' }

# Todos os alvos de movimentacao ficam dentro das raizes verificadas acima.
$stage = Get-SafeFullPath (Join-Path $systems ('.dnd-concept-stage-' + [guid]::NewGuid().ToString('N')))
if (-not (Test-IsWithin $stage $systems) -or (Test-Path -LiteralPath $stage)) { throw 'Stage inseguro.' }
$movedPrevious = $false
try {
    New-Item -ItemType Directory -Path $stage | Out-Null
    foreach ($name in @('system.json', 'lang', 'scripts', 'styles', 'templates', 'assets', 'packs')) {
        $origem = Join-Path $build $name
        if ((($name -eq 'assets') -or ($name -eq 'packs')) -and -not (Test-Path -LiteralPath $origem)) { continue }   # 0.68.0: ícones são opcionais no pacote; 0.89.0: compêndios também
        Copy-Item -LiteralPath $origem -Destination $stage -Recurse
    }
    if ((Get-Inventory $stage) -cne $sourceInventory) { throw 'Copia difere da build; instalacao cancelada.' }
    if ($existing) {
        if ((Get-Inventory $destination) -cne $previousInventory) { throw 'Instalacao mudou durante a operacao.' }
        New-Item -ItemType Directory -Path $backupRootFull -Force | Out-Null
        # Rename atomico no mesmo disco: Directory.Move falha se o destino ja existir.
        [IO.Directory]::Move($destination, $backup)
        $movedPrevious = $true
        if ((Get-Inventory $backup) -cne $previousInventory) { throw 'Backup difere da instalacao anterior.' }
    }
    [IO.Directory]::Move($stage, $destination)
    if ((Get-Inventory $destination) -cne $sourceInventory) { throw 'Verificacao final falhou.' }
    Write-Output 'OK: dnd-concept instalado; hashes SHA256 conferidos. Outros sistemas e mundos intocados pelo script.'
    if ($backup) { Write-Output "Backup integral preservado: $backup" }
} catch {
    # Nao apagar uma instalacao parcial. Restaurar automaticamente somente se o destino estiver livre.
    if ($movedPrevious -and -not (Test-Path -LiteralPath $destination)) {
        [IO.Directory]::Move($backup, $destination)
        Write-Warning 'Instalacao anterior restaurada.'
    }
    Write-Warning "Operacao interrompida. Stage (se existir): $stage. Backup (se existir): $backup"
    throw
}
