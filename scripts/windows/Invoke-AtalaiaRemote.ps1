<#
.SYNOPSIS
  Atalaia Endpoint · Distribui um script do kit para uma lista de máquinas Windows (WinRM ou PsExec).
  Atalaia Endpoint · Pushes a kit script to a list of Windows machines (WinRM or PsExec).

.DESCRIPTION
  PT: Lê o arquivo de alvos gerado pelo painel (um nome por linha, # = comentário), testa a conexão,
      executa o script em cada máquina e grava o resultado em CSV. Sem -Apply, o script remoto
      também roda em simulação: dá para ensaiar o lote inteiro sem alterar nada.
      -Method WinRM  usa Invoke-Command (porta 5985/5986, Kerberos no domínio).
      -Method PsExec copia o script para ADMIN$\Temp e executa como SYSTEM (exige PsExec no PATH).
      Para Atalaia-Patch.ps1 use PsExec: a API do Windows Update recusa sessões WinRM remotas.
  EN: Reads the target file, tests connectivity, runs the script on each host and writes a CSV.

.EXAMPLE
  .\Invoke-AtalaiaRemote.ps1 -HostsFile .\alvos-win-J12.txt -Script .\Atalaia-Software.ps1 -ScriptArgs @{Action='Update';Id='Google.Chrome'}
  .\Invoke-AtalaiaRemote.ps1 -HostsFile .\alvos-win-J12.txt -Script .\Atalaia-Patch.ps1 -ScriptArgs @{KB='5072033';NoReboot=$true} -Method PsExec -Apply
#>
[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)][string]$HostsFile,
  [Parameter(Mandatory = $true)][string]$Script,
  [hashtable]$ScriptArgs = @{},
  [ValidateSet('WinRM', 'PsExec')][string]$Method = 'WinRM',
  [ValidateRange(1, 64)][int]$ThrottleLimit = 16,
  [switch]$Apply,
  [string]$ReportDir = '.'
)

$ErrorActionPreference = 'Stop'
if (-not (Test-Path $HostsFile)) { throw "Arquivo de alvos não encontrado: $HostsFile" }
if (-not (Test-Path $Script))    { throw "Script não encontrado: $Script" }
$hosts = Get-Content $HostsFile | ForEach-Object { $_.Trim() } | Where-Object { $_ -and -not $_.StartsWith('#') } | Select-Object -Unique
$name  = Split-Path $Script -Leaf
$args2 = @{} + $ScriptArgs
if ($Apply) { $args2['Apply'] = $true }
$report = Join-Path $ReportDir ("atalaia-remote-{0}.csv" -f (Get-Date -Format 'yyyyMMdd-HHmmss'))

if ($name -eq 'Atalaia-Patch.ps1' -and $Method -eq 'WinRM') {
  Write-Warning 'Atalaia-Patch.ps1 via WinRM falha no download (limitação da API do Windows Update). Use -Method PsExec.'
}
Write-Host ("Alvos: {0} · Script: {1} · Método: {2} · Modo: {3}" -f $hosts.Count, $name, $Method, $(if ($Apply) { 'APPLY' } else { 'SIMULACAO' }))

$results = New-Object System.Collections.Generic.List[object]

# Argumentos no formato de linha de comando (-Nome valor / -Switch). Listas viram "a,b" e o script do kit separa.
$argList = @()
foreach ($kv in $args2.GetEnumerator()) {
  if ($kv.Value -is [bool] -or $kv.Value -is [switch]) { if ($kv.Value) { $argList += "-$($kv.Key)" } }
  else { $argList += "-$($kv.Key)"; $argList += (@($kv.Value) -join ',') }
}
$body = [IO.File]::ReadAllBytes((Resolve-Path $Script).Path)   # bytes exatos: preserva a assinatura Authenticode

if ($Method -eq 'WinRM') {
  # Grava o script (com a assinatura, se houver) no TEMP remoto e roda num processo filho para ler o código de saída.
  $sb = {
    param($Body, $Name, $ArgList)
    $path = Join-Path $env:TEMP $Name
    [IO.File]::WriteAllBytes($path, [byte[]]$Body)
    try { & powershell.exe -NoProfile -File $path @ArgList 2>&1 | ForEach-Object { "$_" }; "ATALAIA_EXIT=$LASTEXITCODE" }
    finally { Remove-Item $path -Force -ErrorAction SilentlyContinue }
  }
  $alive = @()
  foreach ($h in $hosts) {
    try { Test-WSMan -ComputerName $h -ErrorAction Stop | Out-Null; $alive += $h }
    catch { $results.Add([pscustomobject]@{ Host = $h; Status = 'SEM_CONEXAO'; ExitCode = ''; Detail = $_.Exception.Message }) }
  }
  if ($alive) {
    Invoke-Command -ComputerName $alive -ScriptBlock $sb -ArgumentList $body, $name, $argList -ThrottleLimit $ThrottleLimit -ErrorAction SilentlyContinue -ErrorVariable errs |
      ForEach-Object {
        if ("$_" -match '^ATALAIA_EXIT=(-?\d+)$') {
          $code = [int]$Matches[1]
          $results.Add([pscustomobject]@{ Host = $_.PSComputerName; Status = $(if ($code -in 0, 4, 3010) { 'OK' } else { 'FALHA' }); ExitCode = $code; Detail = '' })
        } else { Write-Host ("[{0}] {1}" -f $_.PSComputerName, $_) }
      }
    foreach ($e in $errs) { $results.Add([pscustomobject]@{ Host = $e.TargetObject; Status = 'ERRO'; ExitCode = ''; Detail = $e.Exception.Message }) }
  }
} else {
  $psexec = Get-Command psexec.exe, PsExec64.exe -ErrorAction SilentlyContinue | Select-Object -First 1
  if (-not $psexec) { throw 'PsExec não encontrado no PATH (Sysinternals).' }
  foreach ($h in $hosts) {
    try {
      Copy-Item -Path $Script -Destination "\\$h\ADMIN$\Temp\$name" -Force
      # Sem -ExecutionPolicy Bypass: em ambiente AllSigned o script precisa estar assinado.
      & $psexec.Source "\\$h" -accepteula -nobanner -s powershell.exe -NoProfile -File "C:\Windows\Temp\$name" @argList 2>&1 | ForEach-Object { Write-Host "[$h] $_" }
      $code = $LASTEXITCODE
      $results.Add([pscustomobject]@{ Host = $h; Status = $(if ($code -in 0, 4, 3010) { 'OK' } else { 'FALHA' }); ExitCode = $code; Detail = '' })
    } catch { $results.Add([pscustomobject]@{ Host = $h; Status = 'ERRO'; ExitCode = ''; Detail = $_.Exception.Message }) }
    finally { Remove-Item "\\$h\ADMIN$\Temp\$name" -Force -ErrorAction SilentlyContinue }
  }
}

$results | Export-Csv -Path $report -NoTypeInformation -Encoding UTF8
$results | Group-Object Status | ForEach-Object { Write-Host ("{0}: {1}" -f $_.Name, $_.Count) }
Write-Host "Relatório: $report"
