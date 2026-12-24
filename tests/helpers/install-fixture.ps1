#requires -Version 5.1
param([Parameter(Mandatory = $true)][string]$InvocationFile)
$ErrorActionPreference = 'Stop'
$repo = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..'))
$allowed = (Join-Path $repo '.local-tests') + '\'
$invocation = Get-Content -LiteralPath $InvocationFile -Raw -Encoding UTF8 | ConvertFrom-Json
$arguments = @($invocation.arguments)
# O mock de processos so pode ser usado com todos os destinos dentro das fixtures.
foreach ($flag in @('-SystemsPath', '-BackupRoot')) {
    $index = [Array]::IndexOf($arguments, $flag)
    if ($index -lt 0) { continue }
    $path = [IO.Path]::GetFullPath($arguments[$index + 1])
    if (-not $path.StartsWith($allowed, [StringComparison]::OrdinalIgnoreCase)) { throw 'Mock fora das fixtures proibido.' }
}
if ([Array]::IndexOf($arguments, '-SystemsPath') -lt 0) { throw 'SystemsPath de fixture obrigatorio.' }
function Get-CimInstance {
    param([string]$ClassName)
    if ($invocation.running) {
        [pscustomobject]@{ Name = 'Foundry Virtual Tabletop.exe'; CommandLine = 'fixture'; ProcessId = 123 }
    }
}
$named = @{}
for ($i = 0; $i -lt $arguments.Count; $i++) {
    $flag = $arguments[$i]
    if ($flag -in @('-WhatIf', '-FoundryClosed')) { $named[$flag.Substring(1)] = $true }
    elseif ($flag -in @('-SystemsPath', '-BuildPath', '-BackupRoot')) {
        $i++
        $named[$flag.Substring(1)] = $arguments[$i]
    } else { throw 'Parametro de fixture desconhecido.' }
}
& (Join-Path $repo 'scripts\install-system.ps1') @named
if (-not $?) { exit 1 }
