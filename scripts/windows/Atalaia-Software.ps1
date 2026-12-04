<#
.SYNOPSIS
  Atalaia Endpoint · kit de scripts reais · Software de terceiros no Windows (winget).
  Atalaia Endpoint · real script kit · Third-party software on Windows (winget).

.DESCRIPTION
  PT: Atualiza, instala ou remove um pacote pelo ID do winget. SEM -Apply o script só SIMULA:
      mostra a versão instalada, o que faria e o comando exato, sem alterar nada.
      Com -Apply, grava antes um manifesto de rollback em C:\ProgramData\Atalaia\Backup
      e um log em C:\ProgramData\Atalaia\Logs.
  EN: Updates, installs or removes a package by winget ID. WITHOUT -Apply it only SIMULATES.
      With -Apply it first writes a rollback manifest and a log.

  Requisitos / Requirements: Windows 10 1809+ / Windows 11 / Server 2025 com App Installer (winget).
  Windows PowerShell 5.1 ou PowerShell 7. Executar como administrador ou SYSTEM.
  Política AllSigned: assine o script antes (Set-AuthenticodeSignature) — não use Bypass.

.EXAMPLE
  .\Atalaia-Software.ps1 -Action Update -Id Google.Chrome            # simula / simulate
  .\Atalaia-Software.ps1 -Action Update -Id Google.Chrome -Apply     # executa / run
  .\Atalaia-Software.ps1 -Rollback C:\ProgramData\Atalaia\Backup\20261204-101500-Google.Chrome.json -Apply

.NOTES
  Códigos de saída / Exit codes: 0 ok · 1 falha · 2 parâmetro inválido · 3 winget ausente · 4 nada a fazer
  Projeto: Atalaia Endpoint (open source, MIT) · KaLeK
#>
[CmdletBinding(DefaultParameterSetName = 'Run')]
param(
  [Parameter(ParameterSetName = 'Run', Mandatory = $true)]
  [ValidateSet('Update', 'Install', 'Remove')]
  [string]$Action,

  [Parameter(ParameterSetName = 'Run', Mandatory = $true)]
  [ValidatePattern('^[A-Za-z0-9][A-Za-z0-9.\-_+]{1,120}$')]
  [string]$Id,

  [Parameter(ParameterSetName = 'Run')]
  [string]$Version,

  [Parameter(ParameterSetName = 'Rollback', Mandatory = $true)]
  [string]$Rollback,

  [switch]$Apply,
  [string]$BaseDir = "$env:ProgramData\Atalaia"
)

$ErrorActionPreference = 'Stop'
$Stamp   = Get-Date -Format 'yyyyMMdd-HHmmss'
$LogDir  = Join-Path $BaseDir 'Logs'
$BakDir  = Join-Path $BaseDir 'Backup'
$LogFile = Join-Path $LogDir "software-$Stamp.log"
$Mode    = if ($Apply) { 'APPLY' } else { 'SIMULACAO' }

function Write-Log([string]$Msg, [string]$Level = 'INFO') {
  $line = '{0} [{1}] [{2}] {3}' -f (Get-Date -Format 's'), $Level, $Mode, $Msg
  Write-Host $line
  if ($Apply) { Add-Content -Path $LogFile -Value $line -Encoding UTF8 }
}

function Get-WingetPath {
  # No contexto SYSTEM o winget não está no PATH: localiza o executável do App Installer.
  $cmd = Get-Command winget.exe -ErrorAction SilentlyContinue
  if ($cmd) { return $cmd.Source }
  $cand = Get-ChildItem -Path "$env:ProgramFiles\WindowsApps\Microsoft.DesktopAppInstaller_*_x64__8wekyb3d8bbwe\winget.exe" -ErrorAction SilentlyContinue |
          Sort-Object { $_.Directory.Name } -Descending | Select-Object -First 1
  if ($cand) { return $cand.FullName }
  return $null
}

function Get-InstalledVersion([string]$Winget, [string]$PkgId) {
  # Preferência: módulo oficial Microsoft.WinGet.Client. Alternativa: texto do "winget list".
  if (Get-Module -ListAvailable -Name Microsoft.WinGet.Client) {
    try {
      Import-Module Microsoft.WinGet.Client -ErrorAction Stop
      $p = Get-WinGetPackage -Id $PkgId -MatchOption Equals -ErrorAction Stop | Select-Object -First 1
      if ($p) { return [string]$p.InstalledVersion }
      return $null
    } catch { }
  }
  $out = & $Winget list --id $PkgId -e --accept-source-agreements --disable-interactivity 2>$null
  foreach ($l in $out) {
    $clean = ($l -replace '[^\x20-\x7E\u00C0-\u00FF]', '').Trim()
    if ($clean -match [regex]::Escape($PkgId)) {
      $cols = $clean -split '\s{2,}'
      $i = [array]::IndexOf($cols, $PkgId)
      if ($i -ge 0 -and $cols.Count -gt $i + 1) { return $cols[$i + 1] }
    }
  }
  return $null
}

function Invoke-Winget([string]$Winget, [string[]]$WgArgs) {
  Write-Log ("Comando: winget " + ($WgArgs -join ' '))
  if (-not $Apply) { Write-Log 'Simulação: nada foi alterado. Use -Apply para executar.' 'WHATIF'; return 0 }
  & $Winget @WgArgs
  $code = $LASTEXITCODE
  Write-Log "winget retornou $code"
  return $code
}

# ---------- Preparação ----------
if ($Apply) { New-Item -ItemType Directory -Force -Path $LogDir, $BakDir | Out-Null }
$winget = Get-WingetPath
if (-not $winget) { Write-Log 'winget não encontrado neste equipamento (instale o App Installer).' 'ERROR'; exit 3 }
$common = @('--accept-source-agreements', '--accept-package-agreements', '--disable-interactivity', '--silent')
Write-Log "Equipamento: $env:COMPUTERNAME · Usuário: $([Security.Principal.WindowsIdentity]::GetCurrent().Name)"

# ---------- Rollback ----------
if ($PSCmdlet.ParameterSetName -eq 'Rollback') {
  if (-not (Test-Path $Rollback)) { Write-Log "Manifesto não encontrado: $Rollback" 'ERROR'; exit 2 }
  $m = Get-Content $Rollback -Raw | ConvertFrom-Json
  Write-Log "Rollback de '$($m.action)' em $($m.id) · versão anterior: $($m.before)"
  switch ($m.action) {
    'Update'  { if (-not $m.before) { Write-Log 'Sem versão anterior registrada; rollback impossível.' 'ERROR'; exit 1 }
                $a = @('install', '--id', $m.id, '-e', '--version', $m.before, '--force') + $common }
    'Install' { $a = @('uninstall', '--id', $m.id, '-e') + ($common | Where-Object { $_ -ne '--accept-package-agreements' }) }
    'Remove'  { $a = @('install', '--id', $m.id, '-e') + $common
                if ($m.before) { $a += @('--version', $m.before) } }
  }
  $rc = Invoke-Winget $winget $a
  if ($rc -ne 0) { Write-Log 'Rollback falhou. A versão anterior pode não existir mais no repositório winget.' 'ERROR'; exit 1 }
  exit 0
}

# ---------- Execução ----------
$before = Get-InstalledVersion $winget $Id
Write-Log ("Pacote: $Id · instalado: " + $(if ($before) { $before } else { 'não' }))

switch ($Action) {
  'Update'  { if (-not $before) { Write-Log 'Pacote não instalado; nada a atualizar.' 'WARN'; exit 4 }
              $a = @('upgrade', '--id', $Id, '-e') + $common
              if ($Version) { $a += @('--version', $Version) } }
  'Install' { if ($before) { Write-Log 'Pacote já instalado; nada a fazer.' 'WARN'; exit 4 }
              $a = @('install', '--id', $Id, '-e', '--scope', 'machine') + $common
              if ($Version) { $a += @('--version', $Version) } }
  'Remove'  { if (-not $before) { Write-Log 'Pacote não instalado; nada a remover.' 'WARN'; exit 4 }
              $a = @('uninstall', '--id', $Id, '-e', '--silent', '--accept-source-agreements', '--disable-interactivity') }
}

if ($Apply) {
  $manifest = Join-Path $BakDir ("$Stamp-$Id.json")
  [ordered]@{ tool = 'Atalaia-Software'; host = $env:COMPUTERNAME; action = $Action; id = $Id; before = $before; time = (Get-Date -Format 's') } |
    ConvertTo-Json | Set-Content -Path $manifest -Encoding UTF8
  Write-Log "Manifesto de rollback: $manifest"
}

$rc = Invoke-Winget $winget $a
# 0x8A15002B (-1978335189) = nenhuma atualização aplicável: já está na versão mais recente do repositório.
if ($rc -eq -1978335189) { Write-Log 'winget: nenhuma atualização aplicável (já na última versão disponível).' 'WARN'; exit 4 }
if ($rc -ne 0) { Write-Log "Falha ($rc). Consulte o log do winget em %LOCALAPPDATA%\Packages\Microsoft.DesktopAppInstaller_8wekyb3d8bbwe\LocalState\DiagOutputDir" 'ERROR'; exit 1 }

if ($Apply) {
  $after = Get-InstalledVersion $winget $Id
  Write-Log ("Validação: versão agora = " + $(if ($after) { $after } else { 'não instalado' }))
  if ($Action -eq 'Remove' -and $after)     { Write-Log 'Pacote ainda aparece instalado.' 'ERROR'; exit 1 }
  if ($Action -ne 'Remove' -and -not $after) { Write-Log 'Pacote não aparece após a ação.' 'ERROR'; exit 1 }
}
exit 0
